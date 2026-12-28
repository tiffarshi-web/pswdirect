// Prebuild script: writes static sitemap files to public/ so /sitemap.xml is
// reachable on the site origin.
//
// Important: the main SEO sitemap is generated from the same route registries
// used by src/App.tsx. Do not fetch the main sitemap from the deployed edge
// function here; that can lag behind the app bundle and cause Google to crawl
// routes that the current React app does not actually generate.
// Chunks the main sitemap into ≤25k-URL parts to stay under repo file size limits
// and well below the 50k-URL/50MB Google sitemap caps.
import { writeFileSync, mkdirSync, readdirSync, unlinkSync, readFileSync } from "fs";
import { resolve } from "path";
import { pathToFileURL } from "url";
import { seoRoutes, homeCareCityRoutes } from "../src/pages/seo/seoRoutes";
import { cityServiceRoutes } from "../src/pages/seo/cityServiceRoutes";
import { additionalCityServiceRoutes } from "../src/pages/seo/additionalCityServiceRoutes";
import { languageRoutes } from "../src/pages/seo/languageRoutes";
import { languageCityRoutes, languageCitySlug } from "../src/pages/seo/languageCityRoutes";
import { languageServiceCityRoutes } from "../src/pages/seo/languageServiceCityRoutes";
import { emergencyCareRoutes } from "../src/pages/seo/emergencyCareRoutes";
import { pswJobCityRoutes } from "../src/pages/seo/pswJobRoutes";
import { questionRoutes } from "../src/pages/seo/questionRoutes";
import { homeCareKeywordRoutes } from "../src/pages/seo/homeCareKeywordRoutes";
import { privateHomeCareCityRoutes } from "../src/pages/seo/privateHomeCareRoutes";
import { APPROVED_HOME_CARE_CITIES, APPROVED_HOME_CARE_CITY_KEYS } from "../src/lib/approvedHomeCareCities";
import { ONTARIO_CUSTOMER_CITIES } from "../src/lib/ontarioCustomerCities";
import { ONTARIO_MUNICIPAL_PLACES } from "../src/lib/ontarioMunicipalPlaces";
import { servicePlanningFAQs } from "../src/lib/homeCarePlanning";
import verifiedInventory from "../src/lib/verifiedHomeCareInventory.json";
import { verifiedLocalCareRoutes, verifiedLanguageTaskRoutes } from "../src/pages/seo/verifiedLocalCareRoutes";
import { pswWorkerCityRoutes } from "../src/pages/seo/pswWorkerCityRoutes";
import { caregiverCityRoutes } from "../src/pages/seo/caregiverCityRoutes";
import { cityNearMeRoutes } from "../src/pages/seo/cityNearMeRoutes";
import { expandedCityServiceRoutes } from "../src/pages/seo/expandedCityServiceRoutes";
import { FAMILY_INTENT_SLUGS } from "../src/pages/seo/familyIntentRoutes";
import { homeCareLanguageRoutes } from "../src/pages/seo/homeCareLanguageRoutes";
import { SEO_CITIES } from "../src/lib/seoCityData";
import { isRedirectedSlug, resolveLegacySeoPath } from "../src/pages/seo/legacyRedirects";
import { isPrivatePath } from "../src/lib/seoIndexability";
import { getCityProfile } from "../src/lib/cityProfiles";
import { SEO_SUPPORTED_SERVICES, SEO_LANGUAGE_CARE_TOPICS, localServiceEligible, provinceSupportsSeo, type SeoProvinceEvidence } from "../src/lib/seoSupportedServices";
import { ONTARIO_HUBS } from "../src/lib/serviceOntarioHubs";
import { loadSeoPublicConfig, type SeoPublicConfig } from "./seoGenerationConfig";

const SUPABASE_FN = "https://pavibobervhqkfzwkotw.supabase.co/functions/v1/generate-sitemap";
const SITE = "https://pswdirect.ca";
const CHUNK_SIZE = 25000;
// Language-and-city indexing uses a stricter evidence radius than general
// coverage. This never changes booking, dispatch, or the live service radius.
const LANGUAGE_CITY_MAX_RADIUS_KM = 50;

type SitemapUrl = { loc: string; priority: string; freq: string };
type CoverageInventoryRecord = { has_coverage: boolean; languages: string[] };
export type InventorySnapshot = {
  provinces?: SeoProvinceEvidence[];
  offeredServiceIds?: string[];
  radiusKm: number;
  complete: boolean;
  failedCities: string[];
  activeCityKeys: Set<string>;
  eligibleLanguageCitySlugs: Set<string>;
};

async function fetchText(url: string): Promise<string> {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Fetch failed ${url}: ${res.status}`);
  return res.text();
}

function splitUrls(xml: string): string[] {
  return xml.match(/<url>[\s\S]*?<\/url>/g) ?? [];
}

function wrapUrlset(urls: string[]): string {
  return [
    `<?xml version="1.0" encoding="UTF-8"?>`,
    `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">`,
    ...urls,
    `</urlset>`,
  ].join("\n");
}

function extractRecordKeys(filePath: string): string[] {
  const src = readFileSync(resolve(filePath), "utf8");
  return [...src.matchAll(/^\s*"([^"]+)":\s*\{/gm)].map((m) => m[1]);
}

// No <lastmod>: this project has no per-page content-modification timestamp,
// and stamping the build date on 75k URLs is a false freshness signal that
// Google discounts (and that made every deploy look like a sitewide edit).
function toUrlNode(p: SitemapUrl): string {
  return `  <url>
    <loc>${p.loc}</loc>
    <changefreq>${p.freq}</changefreq>
    <priority>${p.priority}</priority>
  </url>`;
}

export async function fetchInventorySnapshot(
  config?: SeoPublicConfig,
  fetcher: typeof fetch = fetch,
  cities: typeof SEO_CITIES = SEO_CITIES,
): Promise<InventorySnapshot> {
  const { backendUrl: BACKEND_URL, publishableKey: PUBLISHABLE_KEY } = config ?? await loadSeoPublicConfig();
  let provinces: SeoProvinceEvidence[] = [];
  let offeredServiceIds: string[] = [];
  const headers = { apikey: PUBLISHABLE_KEY ?? "", authorization: `Bearer ${PUBLISHABLE_KEY ?? ""}` };
  try {
    if (!BACKEND_URL || !PUBLISHABLE_KEY) throw new Error();
    const [provinceResponse, servicesResponse] = await Promise.all([
      fetcher(`${BACKEND_URL}/rest/v1/provinces?select=code,is_active,launch_status,bookings_enabled,payments_enabled,recruitment_enabled`, { headers, signal: AbortSignal.timeout(20000) }),
      fetcher(`${BACKEND_URL}/rest/v1/provincial_pricing?select=service_id&province=eq.ON&active=eq.true`, { headers, signal: AbortSignal.timeout(20000) }),
    ]);
    if (!provinceResponse.ok || !servicesResponse.ok) throw new Error("public launch/service read failed");
    const provinceData = await provinceResponse.json();
    const serviceData = await servicesResponse.json();
    if (!Array.isArray(provinceData) || !provinceData.some(r => r?.code === "ON") ||
      provinceData.some(r => !r || typeof r.code !== "string" || typeof r.launch_status !== "string" ||
        [r.is_active, r.bookings_enabled, r.payments_enabled, r.recruitment_enabled].some(flag => typeof flag !== "boolean")) ||
      !Array.isArray(serviceData) || serviceData.some(r => !r || typeof r.service_id !== "string")) throw new Error("malformed launch/service response");
    provinces = provinceData;
    offeredServiceIds = [...new Set<string>(serviceData.filter(r => r && typeof r.service_id === "string").map(r => r.service_id))];
  } catch {
    throw new Error("SEO generation stopped: public launch/service evidence unavailable or malformed; existing artifacts preserved.");
  }

  const indexable = new Set<string>();
  const activeCityKeys = new Set<string>();
  const failedCities: string[] = [];
  const languageByCode = new Map(
    languageCityRoutes
      .filter((r) => !r.isAlias)
      .map((r) => [r.languageCode, r] as const),
  );
  const langSlugByCode = new Map<string, string>();
  for (const route of languageCityRoutes) {
    if (!route.isAlias) langSlugByCode.set(route.languageCode, route.languageSlug.replace("psw-language-", ""));
  }

  let radiusKm = 75;
  try {
    const radiusResponse = await fetcher(`${BACKEND_URL}/rest/v1/rpc/active_service_radius_km`, {
      signal: AbortSignal.timeout(20000),
      method: "POST",
      headers: { apikey: PUBLISHABLE_KEY, authorization: `Bearer ${PUBLISHABLE_KEY}`, "content-type": "application/json" },
      body: "{}",
    });
    if (!radiusResponse.ok) throw new Error(String(radiusResponse.status));
    const configuredRadius = Number(await radiusResponse.json());
    if (!Number.isFinite(configuredRadius) || configuredRadius <= 0) throw new Error("invalid radius");
    radiusKm = configuredRadius;
  } catch {
    throw new Error("SEO generation stopped: active service radius evidence unavailable or invalid; existing artifacts preserved.");
  }

  const checkCity = async (city: (typeof SEO_CITIES)[number]) => {
    try {
      const readCoverage = async (evidenceRadiusKm: number): Promise<CoverageInventoryRecord> => {
        const res = await fetcher(`${BACKEND_URL}/rest/v1/rpc/get_city_coverage_public`, {
          signal: AbortSignal.timeout(20000),
          method: "POST",
          headers: {
            apikey: PUBLISHABLE_KEY,
            authorization: `Bearer ${PUBLISHABLE_KEY}`,
            "content-type": "application/json",
          },
          body: JSON.stringify({ p_lat: city.lat, p_lng: city.lng, p_radius_km: evidenceRadiusKm }),
        });

        if (!res.ok) {
          throw new Error(`Coverage inventory check failed for ${city.key}: ${res.status}`);
        }

        // Aggregate-only coverage evidence: one row, no caregiver identities.
        const rows = (await res.json()) as CoverageInventoryRecord[];
        const row = Array.isArray(rows) ? rows[0] : undefined;
        if (!row || typeof row.has_coverage !== "boolean" || !Array.isArray(row.languages) ||
          row.languages.some(code => typeof code !== "string")) {
          throw new Error("malformed response");
        }
        return row;
      };

      // General city coverage keeps the configured service radius. Language
      // pages get their own aggregate lookup capped at 50 km, so a caregiver
      // 50-75 km away can no longer open a language URL or its task variants.
      const languageRadiusKm = Math.min(radiusKm, LANGUAGE_CITY_MAX_RADIUS_KM);
      const [coverage, narrowerLanguageCoverage] = await Promise.all([
        readCoverage(radiusKm),
        languageRadiusKm === radiusKm ? Promise.resolve(null) : readCoverage(languageRadiusKm),
      ]);
      const languageCoverage = narrowerLanguageCoverage ?? coverage;
      if (coverage.has_coverage) activeCityKeys.add(city.key);

      const availableLanguageCodes = new Set<string>(languageCoverage.has_coverage ? languageCoverage.languages : []);
      availableLanguageCodes.forEach((code) => {
        // A language opens only when the aggregate 50 km evidence explicitly
        // lists its code; general city coverage alone is never sufficient.
        if (!languageByCode.has(code)) return;
        const langSlug = langSlugByCode.get(code);
        if (langSlug) indexable.add(languageCitySlug(langSlug, city.key));
      });
    } catch {
      failedCities.push(city.key);
    }
  };

  const batchSize = 8;
  for (let i = 0; i < cities.length; i += batchSize) {
    await Promise.all(cities.slice(i, i + batchSize).map(checkCity));
  }
  if (failedCities.length > 0) throw new Error(`SEO generation stopped: ${failedCities.length} city inventory lookups failed; existing artifacts preserved.`);

  return {
    provinces, offeredServiceIds,
    radiusKm,
    complete: failedCities.length === 0,
    failedCities,
    activeCityKeys,
    eligibleLanguageCitySlugs: indexable,
  };
}

const foundationalSeoPaths = [
  "/", "/faq", "/about", "/guides", "/guides/how-to-hire-a-personal-support-worker",
  "/guides/cost-of-home-care-ontario", "/guides/hospital-discharge-checklist",
  "/guides/signs-your-parent-needs-home-care", "/guides/psw-vs-nurse-difference",
  "/languages", "/cities", "/coverage", "/home-care-ontario", "/home-care-services",
  "/personal-support-workers-ontario", "/psw-directory", "/psw-near-me", "/home-care-near-me",
  "/psw-cost", "/psw-hourly-rate", "/private-home-care", "/doctor-escort-service",
  "/hospital-discharge-care", "/same-day-home-care",
] as const;

/**
 * Public content pages mounted individually in src/App.tsx (not part of a
 * generated route registry). They must be known public paths, otherwise the
 * route-level robots owner treats them as unknown routes and emits
 * noindex,nofollow on live customer-facing pages.
 */
const mountedPublicSeoPaths = [
  "/home-care", "/personal-support-worker", "/caregiver-services", "/in-home-care",
  "/senior-home-care", "/senior-home-care-near-me", "/senior-care-near-me",
  "/caregiver-near-me", "/elderly-care-near-me", "/personal-support-worker-near-me",
  "/elderly-care-at-home", "/overnight-home-care", "/24-hour-home-care",
  "/post-hospital-care", "/private-caregiver",
  "/in-home-care-ontario", "/in-home-care-services", "/private-home-care-ontario",
  "/private-home-care-near-me", "/private-home-care-services",
  "/ontario-home-care", "/ontario-psw-locations", "/ontario-home-care-services",
  "/home-care-ontario-map",
  "/help-for-elderly-parents-at-home", "/care-for-aging-parents",
  "/help-with-elderly-parent-daily-care", "/support-for-seniors-at-home",
  "/care-for-elderly-after-hospital", "/home-care-after-hospital-discharge",
  "/urgent-caregiver-services", "/psw-after-surgery", "/hospital-discharge-care-ontario",
  "/help-with-bathing-elderly", "/senior-transportation-services",
  "/doctor-appointment-assistance", "/companionship-for-seniors",
  "/meal-preparation-for-seniors",
  "/home-care-cost-ontario", "/caregiver-cost-canada", "/is-home-care-covered-by-insurance",
  "/psw-pay-calculator", "/psw-agency-vs-private-pay", "/psw-work-areas-ontario",
  "/private-psw-jobs", "/overnight-psw-jobs", "/24-hour-psw-jobs", "/psw-part-time-jobs",
  "/islamabad-community-care-ontario", "/islamabad-community-home-care-ontario",
  "/islamabad-community-doctor-escort-ontario",
  "/islamabad-community-hospital-discharge-care-ontario",
  "/islamabad-community-overnight-care-ontario",
] as const;

function allKnownPublicPaths(): string[] {
  const paths = new Set<string>([...foundationalSeoPaths, ...mountedPublicSeoPaths]);
  const add = (slug: string) => paths.add(slug.startsWith("/") ? slug : `/${slug}`);

  [seoRoutes, homeCareCityRoutes, pswWorkerCityRoutes, cityServiceRoutes, additionalCityServiceRoutes,
    languageRoutes, homeCareLanguageRoutes, languageCityRoutes, languageServiceCityRoutes,
    emergencyCareRoutes, pswJobCityRoutes, questionRoutes, homeCareKeywordRoutes,
    privateHomeCareCityRoutes, caregiverCityRoutes, cityNearMeRoutes, expandedCityServiceRoutes]
    .forEach((routes) => routes.forEach((route) => add(route.slug)));
  FAMILY_INTENT_SLUGS.forEach(add);
  APPROVED_HOME_CARE_CITIES.forEach(c => add(c.slug));
  ONTARIO_CUSTOMER_CITIES.forEach(c => add(c.slug));
  ONTARIO_MUNICIPAL_PLACES.forEach(p => add(p.slug));
  APPROVED_HOME_CARE_CITY_KEYS.forEach(key => add(`home-care-${key}`));
  [...verifiedLocalCareRoutes, ...verifiedLanguageTaskRoutes].forEach(route => add(route.slug));
  ["src/pages/seo/LongTailPages.tsx", "src/pages/seo/ConditionPages.tsx", "src/pages/seo/InsurancePages.tsx", "src/pages/seo/TrustPages.tsx"]
    .forEach((file) => extractRecordKeys(file).forEach(add));
  ONTARIO_HUBS.forEach(hub => add(hub.slug));
  return [...paths].sort();
}

function writeEligibilityManifest(snapshot: InventorySnapshot, sitemapPaths: string[]) {
  const localLandingPages = supportedLocalPages(snapshot).filter(page => sitemapPaths.includes(page.path));
  const languageCarePages = supportedLanguageCarePages(snapshot).filter(page => sitemapPaths.includes(page.path));
  const familyCounts: Record<string, number> = { "local-service-city": localLandingPages.length, "language-service-city": languageCarePages.length, "language-city": 0, "recruitment-city": 0, "language": 0, "editorial-core": 0 };
  for (const path of sitemapPaths) {
    if (localLandingPages.some(p => p.path === path) || languageCarePages.some(p => p.path === path)) continue;
    const family = path.includes("-speaking-psw-") ? "language-city" : path.startsWith("/psw-jobs-") ? "recruitment-city" : path.startsWith("/psw-language-") ? "language" : "editorial-core";
    familyCounts[family]++;
  }
  const manifest = {
    version: 2,
    ruleVersion: "ontario-catalog-planning-v6-language-50km",
    customerPlanningCityKeys: ONTARIO_CUSTOMER_CITIES.map(city => city.key).sort(),
    municipalPlanningKeys: ONTARIO_MUNICIPAL_PLACES.map(place => place.key).sort(),
    customerPlanningPolicy: "Reviewed non-clinical catalog planning content; no local inventory or availability claim. Language and transport inventory gates unchanged.",
    provinces: snapshot.provinces ?? [],
    offeredServiceIds: snapshot.offeredServiceIds ?? [],
    localLandingPages, languageCarePages, familyCounts,
    localRosterEvidenceAt: verifiedInventory.verifiedAt,
    verifiedRosterCityKeys: APPROVED_HOME_CARE_CITIES.map(city => city.key).sort(),
    generatedAt: new Date().toISOString(),
    inventoryRadiusKm: snapshot.radiusKm,
    languageInventoryRadiusKm: Math.min(snapshot.radiusKm, LANGUAGE_CITY_MAX_RADIUS_KM),
    inventoryComplete: snapshot.complete,
    failedCities: [...snapshot.failedCities].sort(),
    activeCityKeys: [...snapshot.activeCityKeys].sort(),
    eligibleLanguageCitySlugs: [...snapshot.eligibleLanguageCitySlugs].filter(slug => sitemapPaths.includes(`/${slug}`)).sort(),
    sitemapPaths: [...sitemapPaths].sort(),
    knownPublicPaths: allKnownPublicPaths(),
  };
  mkdirSync(resolve("src/generated"), { recursive: true });
  writeFileSync(resolve("src/generated/seoEligibilityManifest.json"), `${JSON.stringify(manifest, null, 2)}\n`);
}

/**
 * Mounted public paths that must never be advertised in a sitemap:
 *  - REDIRECT_ONLY: the route only forwards to another canonical page.
 *  - THIN_RECRUITMENT: worker-recruitment stubs (~120-210 words of generic copy)
 *    that were in the sitemap but repeat each other and the /join-team flow.
 *    They stay reachable and render noindex,follow (known public, not eligible)
 *    until they get substantive, distinct content.
 */
export const SITEMAP_EXCLUDED_PATHS = new Set<string>([
  // REDIRECT_ONLY
  "/private-home-care-services", "/meal-preparation-for-seniors",
  // Consolidated home-care entry aliases (city pages come from approvedHomeCareCities).
  "/home-care", "/ontario-home-care",
  // THIN_RECRUITMENT
  "/private-psw-jobs", "/overnight-psw-jobs", "/24-hour-psw-jobs", "/psw-part-time-jobs",
  "/psw-pay-calculator", "/psw-agency-vs-private-pay", "/psw-work-areas-ontario",
]);

export function supportedLocalPages(snapshot: InventorySnapshot) {
  const province = snapshot.provinces?.find(p => p.code === "ON");
  const candidates = [...expandedCityServiceRoutes, ...additionalCityServiceRoutes, ...cityServiceRoutes, ...verifiedLocalCareRoutes];
  const seen = new Set<string>();
  return candidates.flatMap(route => {
    const city = SEO_CITIES.find(c => c.label === route.city) ?? APPROVED_HOME_CARE_CITIES.find(c => c.label === route.city);
    const topic = SEO_SUPPORTED_SERVICES[route.service];
    const path = `/${route.slug}`;
    if (!city || !topic || seen.has(path)) return [];
    const profile = getCityProfile(city.label);
    const canonical = route.slug === `${route.service}-${city.key}` && !isRedirectedSlug(route.slug) && !resolveLegacySeoPath(path);
    if (topic.serviceId === "standard" && ONTARIO_CUSTOMER_CITIES.some(c => c.key === city.key)) {
      // Owner-approved catalog planning pages are not coverage evidence. Require
      // distinct reviewed task guidance and FAQs, but no hometown/proximity gate.
      if (!canonical || !ONTARIO_CUSTOMER_CITIES.some(c => c.key === city.key)
        || topic.tasks.length < 3 || !topic.summary || !topic.preparation
        || servicePlanningFAQs(route.service).length < 2
        || !provinceSupportsSeo(province, "care")
        || !snapshot.offeredServiceIds?.includes("standard")) return [];
      seen.add(path);
      return [{ path, cityKey: city.key, city: city.label, service: route.service, label: topic.label }];
    }
    // Roster localities carry reviewed municipal context (approvedHomeCareCities
    // area), which substitutes for a missing city profile. Live nearby inventory
    // is still required for every city, roster or not.
    const rosterCity = APPROVED_HOME_CARE_CITIES.find(c => c.key === city.key);
    if (!localServiceEligible({ province, service: route.service, offeredServiceIds: snapshot.offeredServiceIds ?? [],
      hasLocalContent: Boolean(profile.region && profile.county) || Boolean(rosterCity?.area),
      hasNearbyInventory: snapshot.activeCityKeys.has(city.key) || (!SEO_CITIES.some(c => c.key === city.key) && city.key in verifiedInventory.cities), canonical })) return [];
    seen.add(path);
    return [{ path, cityKey: city.key, city: city.label, service: route.service, label: topic.label }];
  });
}

export function supportedLanguageCarePages(snapshot: InventorySnapshot) {
  const province = snapshot.provinces?.find(p => p.code === "ON");
  const existingPages = languageServiceCityRoutes.flatMap(route => {
    const service = SEO_LANGUAGE_CARE_TOPICS[route.service];
    const topic = SEO_SUPPORTED_SERVICES[service];
    const city = SEO_CITIES.find(c => c.label === route.city);
    if (!topic || !city) return [];
    const languageSlug = route.languageSlug.replace("psw-language-", "");
    const profile = getCityProfile(city.label);
    const rosterCity = APPROVED_HOME_CARE_CITIES.find(c => c.key === city.key);
    const exactEvidence: Record<string, { languages: string[] }> = verifiedInventory.cities;
    const reviewedRosterLanguage = Boolean(rosterCity?.area && exactEvidence[city.key]?.languages.includes(route.languageCode));
    const path = `/${route.slug}`;
    if (!localServiceEligible({ province, service, offeredServiceIds: snapshot.offeredServiceIds ?? [],
      // Reviewed planning registry locations carry the shared non-clinical task
      // guidance; live language coverage below is still required.
      hasLocalContent: Boolean(profile.region && profile.county) || reviewedRosterLanguage
        || ONTARIO_CUSTOMER_CITIES.some(c => c.key === city.key),
      hasNearbyInventory: snapshot.activeCityKeys.has(city.key) && snapshot.eligibleLanguageCitySlugs.has(languageCitySlug(languageSlug, city.key)),
      canonical: route.slug === `${languageSlug}-${route.service}-${city.key}` && !resolveLegacySeoPath(path) && !isRedirectedSlug(route.slug),
    })) return [];
    return [{ path, cityKey: city.key, city: city.label, service, label: topic.label, languageLabel: route.languageLabel,
      languageCityPath: `/${languageCitySlug(languageSlug, city.key)}` }];
  });
  const evidence: Record<string, { languages: string[] }> = verifiedInventory.cities;
  const addedPages = verifiedLanguageTaskRoutes.flatMap(route => {
    const city = APPROVED_HOME_CARE_CITIES.find(c => c.key === route.cityKey);
    const catalogCity = SEO_CITIES.find(c => c.key === route.cityKey);
    const profile = getCityProfile(route.city);
    const path = `/${route.slug}`;
    // Exact hometown language evidence is required for additions. A radius
    // match alone must never open these pages. Catalog locations must ALSO
    // pass the fresh public aggregate lookup; non-catalog localities use the
    // reviewed strict hometown aggregate, without guessed coordinates.
    const localLanguage = evidence[route.cityKey]?.languages.includes(route.languageCode) === true;
    const liveCoverage = !catalogCity || (snapshot.activeCityKeys.has(route.cityKey)
      && snapshot.eligibleLanguageCitySlugs.has(route.languageCityPath.slice(1)));
    if (!city || !localServiceEligible({ province, service: route.service,
      offeredServiceIds: snapshot.offeredServiceIds ?? [],
      hasLocalContent: Boolean(profile.region && profile.county) || Boolean(city.area),
      hasNearbyInventory: localLanguage && liveCoverage,
      canonical: !resolveLegacySeoPath(path) && !isRedirectedSlug(route.slug) })) return [];
    return [{ path, cityKey: city.key, city: city.label, service: route.service,
      label: SEO_SUPPORTED_SERVICES[route.service].label, languageLabel: route.languageLabel,
      languageCityPath: route.languageCityPath }];
  });
  return [...existingPages, ...addedPages];
}

export async function buildMainSitemapUrls(snapshot: InventorySnapshot): Promise<{ nodes: string[]; paths: string[] }> {
  const pages = new Map<string, SitemapUrl>();
  const ontario = snapshot.provinces?.find(p => p.code === "ON");
  const careOpen = provinceSupportsSeo(ontario, "care");
  const add = (pathOrSlug: string, priority = "0.7", freq = "weekly") => {
    const path = pathOrSlug.startsWith("/") ? pathOrSlug : `/${pathOrSlug}`;
    // SEO URL consolidation: never emit a URL that redirects or is noindex.
    const slug = path.replace(/^\//, "");
    if (isRedirectedSlug(slug)) return;
    if (SITEMAP_EXCLUDED_PATHS.has(path)) return;
    if (slug.startsWith("meal-preparation")) return;
    // Private / account / auth / checkout routes are noindex — never in a sitemap.
    if (isPrivatePath(path)) return;
    // Any slug that resolves to a different canonical is an alias: it redirects,
    // so it must never be advertised to Google.
    if (resolveLegacySeoPath(path)) return;
    // No query-string or trailing-slash variants.
    if (path.includes("?") || (path.length > 1 && path.endsWith("/"))) return;
    const loc = `${SITE}${path}`;
    // Preserve the first occurrence so hand-curated static priorities win and
    // duplicate route registry entries do not create duplicate sitemap URLs.
    if (!pages.has(loc)) pages.set(loc, { loc, priority, freq });
  };

  const staticSeoPaths = [
    ["/", "1.0", "daily"], ["/faq", "0.8", "monthly"], ["/about", "0.7", "monthly"],
    ["/guides", "0.7", "monthly"], ["/guides/how-to-hire-a-personal-support-worker", "0.7", "monthly"],
    ["/guides/cost-of-home-care-ontario", "0.7", "monthly"], ["/guides/hospital-discharge-checklist", "0.7", "monthly"],
    ["/guides/signs-your-parent-needs-home-care", "0.7", "monthly"], ["/guides/psw-vs-nurse-difference", "0.7", "monthly"],
    ["/languages", "0.8", "weekly"], ["/cities", "0.8", "weekly"], ["/coverage", "0.8", "weekly"],
    ["/psw-directory", "0.9", "weekly"], ["/psw-near-me", "0.8", "weekly"], ["/home-care-near-me", "0.8", "weekly"],
    ["/home-care-ontario", "0.9", "weekly"], ["/home-care-services", "0.9", "weekly"],
    ["/personal-support-workers-ontario", "0.9", "weekly"], ["/psw-cost", "0.7", "monthly"],
    ["/psw-hourly-rate", "0.8", "monthly"], ["/private-home-care", "1.0", "weekly"],
    ["/doctor-escort-service", "0.9", "weekly"], ["/hospital-discharge-care", "0.9", "weekly"],
    ["/same-day-home-care", "0.9", "weekly"],
  ] as const;

  staticSeoPaths.forEach(([path, priority, freq]) => {
    if (careOpen || path === "/" || path === "/about" || path === "/faq" || path.startsWith("/guides")) add(path, priority, freq);
  });

  // Individually mounted public content pages. add() already skips redirect
  // aliases, private routes and excluded slugs, so only genuine canonical
  // destinations enter the sitemap (and therefore render index,follow).
  if (careOpen) mountedPublicSeoPaths.forEach((path) => add(path, "0.8", "weekly"));
  // City planning pages do not establish available care or change dispatch.
  if (careOpen && snapshot.offeredServiceIds?.includes("standard")) ONTARIO_CUSTOMER_CITIES.forEach(c => add(c.slug, "0.8"));
  // Census-listed Ontario municipalities missing from the catalog: planning pages only.
  if (careOpen && snapshot.offeredServiceIds?.includes("standard")) ONTARIO_MUNICIPAL_PLACES.forEach(p => add(p.slug, "0.7"));
  // Existing, reviewed non-clinical family hubs only; not every generic hub.
  if (careOpen && snapshot.offeredServiceIds?.includes("standard")) {
    ["post-surgery-care-ontario", "dementia-care-ontario", "respite-care-ontario"].forEach(slug => add(slug, "0.9"));
  }
  supportedLocalPages(snapshot).forEach(page => add(page.path, "0.7"));
  supportedLanguageCarePages(snapshot).forEach(page => add(page.path, "0.5"));

  // "Personal support worker in {city}": customer hire-a-PSW intent, only for
  // reviewed planning locations with live aggregate coverage.
  if (careOpen && snapshot.offeredServiceIds?.includes("standard")) pswWorkerCityRoutes
    .filter((r) => ONTARIO_CUSTOMER_CITIES.some(c => `personal-support-worker-${c.key}` === r.slug)
      && snapshot.activeCityKeys.has(r.slug.replace(/^personal-support-worker-/, "")))
    .forEach((r) => add(r.slug, "0.7"));

  // "Home care near me in {city}": canonical home-care variant only, for
  // catalog cities with live aggregate coverage. caregiver-/psw- near-me
  // variants stay out as duplicate intents.
  if (careOpen && snapshot.offeredServiceIds?.includes("standard")) cityNearMeRoutes
    .filter((r) => r.variant === "home-care"
      && snapshot.activeCityKeys.has(r.slug.replace(/^home-care-/, "").replace(/-near-me$/, "")))
    .forEach((r) => add(r.slug, "0.7"));

  // PSW recruitment city pages: indexable only for cities inside the active
  // service area (at least one approved caregiver within the service radius),
  // so we never advertise jobs where the platform has no operating coverage.
  pswJobCityRoutes
    .filter((r) => provinceSupportsSeo(ontario, "recruitment") && snapshot.activeCityKeys.has(r.slug.replace(/^psw-jobs-/, "")))
    .forEach((r) => add(r.slug, "0.6", "weekly"));


  // Only canonical /{lang}-speaking-psw-{city} routes with matching inventory. Legacy short
  // "/{lang}-psw-{city}" aliases and empty/noindex language-city pages are excluded.
  languageCityRoutes
    .filter((r) => careOpen && !r.isAlias && snapshot.eligibleLanguageCitySlugs.has(r.slug))
    .forEach((r) => add(r.slug, "0.5"));
  const eligibleLanguageCodes = new Set(
    languageCityRoutes
      .filter((r) => careOpen && !r.isAlias && snapshot.eligibleLanguageCitySlugs.has(r.slug))
      .map((r) => r.languageCode),
  );
  languageRoutes.filter((route) => eligibleLanguageCodes.has(route.code)).forEach((route) => add(route.slug, "0.7"));
  const values = [...pages.values()];
  return { nodes: values.map((p) => toUrlNode(p)), paths: values.map((p) => new URL(p.loc).pathname) };
}

function cleanupOldChunks() {
  const dir = resolve("public");
  for (const f of readdirSync(dir)) {
    if (/^sitemap-main(-\d+)?\.xml$/.test(f)) {
      try { unlinkSync(resolve(dir, f)); } catch {}
    }
  }
}

export function assertCompleteSnapshot(snapshot: InventorySnapshot) {
  if (!snapshot.complete || snapshot.failedCities.length > 0 ||
    !snapshot.provinces?.some(province => province.code === "ON") || !snapshot.offeredServiceIds ||
    !Number.isFinite(snapshot.radiusKm) || snapshot.radiusKm <= 0) {
    throw new Error("SEO generation stopped: incomplete eligibility evidence; existing artifacts preserved.");
  }
}

export async function main(snapshotLoader: () => Promise<InventorySnapshot> = fetchInventorySnapshot) {
  const snapshot = await snapshotLoader();
  assertCompleteSnapshot(snapshot);
  const { nodes: urls, paths } = await buildMainSitemapUrls(snapshot);
  mkdirSync(resolve("public"), { recursive: true });
  writeEligibilityManifest(snapshot, paths);
  cleanupOldChunks();

  const chunkFiles: string[] = [];
  if (urls.length <= CHUNK_SIZE) {
    writeFileSync(resolve("public/sitemap-main.xml"), wrapUrlset(urls));
    chunkFiles.push("sitemap-main.xml");
  } else {
    for (let i = 0, part = 1; i < urls.length; i += CHUNK_SIZE, part++) {
      const slice = urls.slice(i, i + CHUNK_SIZE);
      const name = `sitemap-main-${part}.xml`;
      writeFileSync(resolve(`public/${name}`), wrapUrlset(slice));
      chunkFiles.push(name);
    }
  }

  // Individual /psw/profile/* pages are thin, noindex,follow pages and are
  // deliberately excluded from every sitemap (Soft 404 remediation).
  try { unlinkSync(resolve("public/sitemap-psws.xml")); } catch {}

  const sitemapEntries = chunkFiles
    .map((f) => `  <sitemap>\n    <loc>${SITE}/${f}</loc>\n  </sitemap>`)
    .join("\n");
  const index = `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitemapEntries}
</sitemapindex>`;
  writeFileSync(resolve("public/sitemap.xml"), index);

  console.log(`✅ sitemap.xml + ${chunkFiles.length} main chunk(s) generated (${urls.length} main URLs)`);
}

// Importing the pure eligibility builder in tests must never fetch or write artifacts.
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  main().catch(error => {
    console.error(error instanceof Error ? error.message : "SEO generation failed; existing artifacts preserved.");
    process.exitCode = 1;
  });
}
