import { SEO_CITIES } from "@/lib/seoCityData";
import { ONTARIO_CUSTOMER_CITIES } from "@/lib/ontarioCustomerCities";
import { languageRoutes } from "./languageRoutes";

/**
 * SEO URL consolidation map.
 *
 * Purpose: eliminate Google Search Console "Soft 404" and
 * "Duplicate, Google chose different canonical than user" exclusions by
 * collapsing every obsolete / duplicate slug onto exactly one canonical URL.
 *
 * Canonical patterns selected (do not reverse):
 *   Home Care        -> /home-care-{city}
 *   Personal Care    -> /personal-care-assistance-{city}   (the internally linked form)
 *   Overnight Care   -> /overnight-home-care               (one Ontario page; nights are by request)
 *   Family searches  -> see CITY_INTENT_ALIASES and ONTARIO_INTENT_ALIASES
 *   Language + City  -> /{language}-speaking-psw-{city}
 *
 * Every key in SEO_REDIRECTS is removed from the route registries used by
 * src/App.tsx and scripts/generate-sitemap.ts, and is served by <SeoRedirect>
 * (noindex,follow + canonical to the target + immediate replace navigation).
 */

const cityKeys = SEO_CITIES.map((c) => c.key);

/** Language URL slugs, e.g. "tamil", "french", "spanish". */
export const LANGUAGE_SLUGS = languageRoutes.map((r) => r.slug.replace("psw-language-", ""));

const redirects = new Map<string, string>();
const addRedirect = (from: string, to: string) => {
  if (from === to) return;
  redirects.set(from, to);
};

for (const city of cityKeys) {
  // --- A. Meal preparation is no longer a separate PSW Direct service ---
  addRedirect(`meal-preparation-${city}`, `home-care-${city}`);
  addRedirect(`meal-preparation-services-${city}`, `home-care-${city}`);

  // --- C. Personal care duplicates -> /personal-care-assistance-{city} ---
  addRedirect(`psw-${city}-personal-care`, `personal-care-assistance-${city}`);
  addRedirect(`personal-care-${city}`, `personal-care-assistance-${city}`);
  addRedirect(`personal-care-services-${city}`, `personal-care-assistance-${city}`);

  // --- Overnight hours are requested, not a staffed local service -> one Ontario page ---
  for (const slug of [`psw-${city}-overnight-care`, `overnight-psw-${city}`, `overnight-care-${city}`]) {
    addRedirect(slug, "overnight-home-care");
  }

  // --- PSW Direct does not provide palliative care -> the information page that says so ---
  for (const slug of [`psw-${city}-palliative-care`, `palliative-care-${city}`, `palliative-home-care-${city}`, `end-of-life-care-${city}`]) {
    addRedirect(slug, "palliative-care-at-home");
  }
}

/**
 * City searches that mean the same thing as an open city page. `{city}` marks the
 * city key. Applied only where the city has its own reviewed planning pages.
 */
const CITY_INTENT_ALIASES: Record<string, string[]> = {
  "home-care": ["private-home-care-{city}", "private-home-care-in-{city}", "private-caregiver-{city}"],
  "aging-in-place": ["senior-home-care-{city}", "psw-{city}-senior-home-care", "senior-care-{city}", "elder-care-{city}",
    "home-care-for-seniors-{city}", "help-for-seniors-{city}", "senior-assistance-{city}"],
  "memory-care": ["dementia-care-{city}", "psw-{city}-dementia-care", "alzheimers-care-{city}", "alzheimer-care-{city}", "psw-{city}-alzheimers-care"],
  "family-caregiver-relief": ["respite-care-{city}", "psw-{city}-respite-care"],
  "companion-care": ["companionship-{city}", "psw-{city}-companionship", "companion-services-{city}", "senior-companion-{city}", "senior-companion-care-{city}"],
  "post-surgery-care": ["psw-{city}-post-surgery-care", "surgery-recovery-care-{city}"],
};

/** Older Ontario-wide pages whose question is answered by one canonical page. */
const ONTARIO_INTENT_ALIASES: Record<string, string[]> = {
  "private-home-care-ontario": ["private-home-care", "private-home-care-services"],
  "psw-hourly-rate": ["psw-cost", "how-much-does-a-psw-cost-toronto"],
  "home-care-cost-ontario": ["affordable-home-care-services", "dementia-care-cost-ontario"],
  "caregiver-near-me": ["private-caregiver-near-me"],
  "senior-care-near-me": ["elderly-care-near-me", "help-for-elderly-near-me"],
  "help-for-elderly-parents-at-home": ["help-for-my-elderly-mother-at-home", "help-for-my-elderly-father-at-home", "help-for-mom-at-home",
    "help-for-dad-at-home", "help-for-aging-parents", "care-for-elderly-parents", "someone-to-care-for-elderly-parent"],
  "help-with-elderly-parent-daily-care": ["help-with-daily-care-for-seniors"],
  "care-for-seniors-living-alone": ["someone-to-check-on-elderly-parent", "someone-to-check-on-my-mom", "someone-to-check-on-my-dad"],
  "care-after-a-fall": ["fall-risk-care-for-elderly", "mobility-assistance-for-seniors"],
  "dementia-care-ontario": ["dementia-care-at-home", "caregiver-for-dementia-at-home", "alzheimers-care-at-home"],
  "respite-care-ontario": ["benefits-of-respite-care"],
  "post-surgery-care-ontario": ["post-surgery-care-at-home", "home-care-after-surgery-at-home", "recovering-safely-at-home-after-surgery"],
  "post-hospital-care": ["stroke-recovery-care-at-home"],
  "overnight-home-care": ["overnight-care-for-seniors", "overnight-care-ontario", "overnight-psw-cost-toronto"],
  "companionship-for-seniors": ["companionship-care-ontario", "benefits-of-companion-care"],
  "urgent-caregiver-services": ["urgent-home-care-near-me"],
  "palliative-care-at-home": ["palliative-care-ontario"],
};
for (const [to, aliases] of Object.entries(ONTARIO_INTENT_ALIASES)) aliases.forEach(from => addRedirect(from, to));

// --- Weekend care is a schedule for home care, not a separate local service. The
// home-care city page carries the weekend guidance. Cities without a canonical
// home-care page keep their existing noindex page.
for (const city of ONTARIO_CUSTOMER_CITIES) {
  if (!cityKeys.includes(city.key)) continue;
  addRedirect(`weekend-home-care-${city.key}`, city.slug);
  for (const [service, aliases] of Object.entries(CITY_INTENT_ALIASES)) {
    const to = service === "home-care" ? city.slug : `${service}-${city.key}`;
    aliases.forEach(alias => addRedirect(alias.replace("{city}", city.key), to));
  }
}

// Legacy punctuation variants of the registry's canonical St. Thomas slug.
addRedirect("home-care-st.thomas", "home-care-st-thomas");
addRedirect("home-care-st.-thomas", "home-care-st-thomas");

// Search Console "Excluded by noindex" examples, Dec 2026: noindex copies of an open page.
// Listed one by one on purpose; the rest of each family keeps its current behaviour.
addRedirect("transportation-assistance-oshawa", "doctor-escort-oshawa");
addRedirect("psw-bowmanville-near-me", "home-care-bowmanville");
addRedirect("caregiver-burlington-near-me", "home-care-burlington");
addRedirect("psw-pembroke", "home-care-pembroke");

/** Slug -> canonical slug (both without a leading slash). */
export const SEO_REDIRECTS: ReadonlyMap<string, string> = redirects;

/** Fast membership test used to strip sources from routes and sitemaps. */
export const isRedirectedSlug = (slug: string): boolean => redirects.has(slug);

const citySet = new Set(cityKeys);
const languageSet = new Set(LANGUAGE_SLUGS);

/**
 * Resolves obsolete slugs that never had a route (they previously rendered the
 * 404 page and were reported by Google as Soft 404s) to their canonical URL.
 * Handles the /{language}-caregiver-{city} family without materialising
 * 29 x 314 React Router routes.
 *
 * Returns a canonical path ("/...") or null when the slug is genuinely unknown.
 */
export function resolveLegacySeoPath(pathname: string): string | null {
  const slug = pathname.replace(/^\/+/, "").replace(/\/+$/, "").toLowerCase();
  if (!slug) return null;

  const mapped = redirects.get(slug);
  if (mapped) return `/${mapped}`;

  // /{language}-caregiver-{city} -> /{language}-speaking-psw-{city}
  const caregiverMatch = slug.match(/^([a-z-]+?)-caregiver-([a-z0-9-]+)$/);
  if (caregiverMatch) {
    const [, language, city] = caregiverMatch;
    if (languageSet.has(language) && citySet.has(city)) {
      return `/${language}-speaking-psw-${city}`;
    }
  }

  // /{language}-psw-{city} short alias -> long canonical (defence in depth;
  // these also have explicit alias routes).
  const shortAlias = slug.match(/^([a-z-]+?)-psw-([a-z0-9-]+)$/);
  if (shortAlias) {
    const [, language, city] = shortAlias;
    if (languageSet.has(language) && citySet.has(city)) {
      return `/${language}-speaking-psw-${city}`;
    }
  }

  return null;
}
