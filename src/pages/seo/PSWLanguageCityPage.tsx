import { useEffect, useState } from "react";
import { Helmet } from "react-helmet-async";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import SeoCallCta from "@/components/seo/SeoCallCta";
import { PublicPswCardGrid } from "@/components/seo/PublicPswCityCards";
import LanguageNotListedNotice from "@/components/seo/LanguageNotListedNotice";
import logo from "@/assets/logo.png";
import { SITE_URL, OG_IMAGE, buildBreadcrumbList, getNearbyCities } from "@/lib/seoUtils";
import { cityToSlug } from "@/lib/seoCityData";
import { getCityProfile } from "@/lib/cityProfiles";
import { languageLocalPlanning } from "@/lib/homeCarePlanning";
import { seoStartingRate } from "@/lib/seoDisplayPricing";
import { SEO_SUPPORTED_SERVICES } from "@/lib/seoSupportedServices";
import { getNearbyPSWsByCity, type NearbyPSW } from "@/lib/nearbyPSWs";
import { isLanguageCityInventoryEligible, isSitemapEligiblePath, seoEligibilityManifest } from "@/lib/seoEligibilityManifest";
import { languageRoutes } from "./languageRoutes";
import { languageCitySlug } from "./languageCityRoutes";

interface PSWLanguageCityPageProps {
  languageCode: string;
  languageLabel: string;
  city: string;
  slug: string;
  citySlug: string;
  languageSlug: string;
  /** Canonical slug for this combination (always /{lang}-speaking-psw-{city}). */
  canonicalSlug?: string;
}

/**
 * Indexing is decided by the generated coverage snapshot (a caregiver who lists
 * the language inside the matching area), while cards come only from profiles
 * based in this exact city. Most eligible pages therefore have no card, so the
 * page must stay useful and truthful without one.
 */
const PSWLanguageCityPage = (props: PSWLanguageCityPageProps) =>
  isLanguageCityInventoryEligible(props.canonicalSlug || props.slug)
    ? <ListedLanguageCityPage {...props} />
    : <LanguageNotListedNotice {...props} slug={props.canonicalSlug || props.slug} />;

const ListedLanguageCityPage = ({ languageCode, languageLabel, city, slug, citySlug, languageSlug, canonicalSlug }: PSWLanguageCityPageProps) => {
  const [psws, setPsws] = useState<NearbyPSW[]>([]);

  useEffect(() => {
    let live = true;
    setPsws([]);
    getNearbyPSWsByCity(city)
      .then(rows => { if (live) setPsws(rows.filter(p => p.languages?.includes(languageCode))); })
      .catch(error => console.error(`Language-city display inventory failed for ${slug}:`, error));
    return () => { live = false; };
  }, [city, languageCode, slug]);

  const cityKey = citySlug.replace("psw-", "");
  const langKey = languageSlug.replace("psw-language-", "");
  const canonicalUrl = `${SITE_URL}/${canonicalSlug || slug}`;
  const profile = getCityProfile(city);
  const area = profile.county && profile.county !== city && profile.county !== `City of ${city}` ? profile.county : "Ontario";
  const rate = seoStartingRate("home-care");
  const heading = `${languageLabel}-Speaking PSW Care in ${city}`;
  const pageTitle = `${heading} | PSW Direct`;
  const pageDescription = `Request ${languageLabel}-speaking personal support in ${city}, ${area}. $${rate}/hour in 2-hour increments; language match and coverage confirmed when a caregiver accepts.`;

  const tasks = (seoEligibilityManifest.languageCarePages ?? []).filter(p => p.cityKey === cityKey && p.languageLabel === languageLabel);
  const localNotes = languageLocalPlanning(city, languageLabel);
  const nearby = getNearbyCities(city).map(label => ({ label, slug: languageCitySlug(langKey, cityToSlug(label)) }))
    .filter(c => isLanguageCityInventoryEligible(c.slug)).slice(0, 8);
  const otherLanguages = languageRoutes.filter(l => l.code !== languageCode)
    .map(l => ({ label: l.label, slug: languageCitySlug(l.slug.replace("psw-language-", ""), cityKey) }))
    .filter(l => isLanguageCityInventoryEligible(l.slug));
  const planning = [
    { path: `/home-care-${cityKey}`, label: `Home care in ${city}` },
    { path: `/${languageSlug}`, label: `${languageLabel}-speaking care across Ontario` },
    { path: "/languages", label: "All caregiver languages" },
  ].filter(l => isSitemapEligiblePath(l.path));

  const breadcrumbs = buildBreadcrumbList([
    { name: "Home", url: SITE_URL },
    { name: "Languages", url: `${SITE_URL}/languages` },
    { name: `${languageLabel} PSWs`, url: `${SITE_URL}/${languageSlug}` },
    { name: heading, url: canonicalUrl },
  ]);

  return (
    <>
      <Helmet>
        <title>{pageTitle}</title>
        <meta name="description" content={pageDescription} />
        <meta name="robots" content="index,follow" />
        <link rel="canonical" href={canonicalUrl} />
        <meta property="og:title" content={pageTitle} />
        <meta property="og:description" content={pageDescription} />
        <meta property="og:url" content={canonicalUrl} />
        <meta property="og:type" content="website" />
        <meta property="og:image" content={OG_IMAGE} />
        <script type="application/ld+json">{JSON.stringify(breadcrumbs)}</script>
      </Helmet>
      <div className="min-h-dvh bg-background text-foreground">
        <header className="border-b border-border"><div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between gap-3">
          <Link to="/"><img src={logo} alt="PSW Direct" className="h-10 w-auto" /></Link><SeoCallCta className="text-sm" />
        </div></header>
        <main className="max-w-4xl mx-auto px-4 py-10 space-y-10">
          <section>
            <nav aria-label="Breadcrumb" className="text-sm text-muted-foreground mb-6"><Link to="/" className="hover:underline">Home</Link> / <Link to="/languages" className="hover:underline">Languages</Link> / <Link to={`/${languageSlug}`} className="hover:underline">{languageLabel}</Link> / {city}</nav>
            <h1 className="text-3xl md:text-4xl font-bold mb-5">{heading}</h1>
            <p className="text-lg text-muted-foreground mb-5">Ask for a personal support worker who speaks {languageLabel} for a parent, partner or loved one in {city}{area !== "Ontario" ? `, ${area}` : ""}. Caregiver records in the matching area for {city} include people who list {languageLabel}. The match, your address and the visit time are confirmed only when a suitable caregiver accepts.</p>
            <p className="font-semibold mb-5">${rate}/hour, booked in 2-hour increments. Applicable taxes and your total are shown before you submit a booking.</p>
            <div className="flex flex-wrap gap-3"><Button asChild size="lg"><Link to="/">Request care in {city}</Link></Button><SeoCallCta /></div>
            <p className="text-sm text-muted-foreground mt-3">Customer support is available 24 hours a day, 7 days a week. Care visits are scheduled separately and are not guaranteed around the clock.</p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">{languageLabel} caregiver profiles in {city}</h2>
            {psws.length > 0 ? <>
              <p className="text-muted-foreground mb-4">These approved caregivers are based in {city} and list {languageLabel}. A profile does not mean they are free for your dates.</p>
              <PublicPswCardGrid psws={psws} city={city} />
            </> : <p className="text-muted-foreground">No public profile based in {city} itself is showing {languageLabel} right now. Caregivers who list it may be based in another community in the matching area, so include {languageLabel} in your request and wait for confirmation before relying on a match.</p>}
          </section>

          {tasks.length > 0 && <section>
            <h2 className="text-2xl font-semibold mb-4">Daily help you can request in {languageLabel}</h2>
            <ul className="grid sm:grid-cols-2 gap-5">{tasks.map(t => <li key={t.path}>
              <Link to={t.path} className="font-semibold text-primary hover:underline">{languageLabel} {t.label.toLowerCase()} in {city}</Link>
              <p className="text-sm text-muted-foreground mt-1">{SEO_SUPPORTED_SERVICES[t.service]?.summary}</p>
            </li>)}</ul>
          </section>}

          <section>
            <h2 className="text-2xl font-semibold mb-4">Help the caregiver understand your loved one</h2>
            <ul className="list-disc pl-5 space-y-3 text-muted-foreground">
              <li>{languageLabel === "English"
                ? "If English is your loved one's second language, tell us which language they prefer when tired or unwell."
                : `Tell us the dialect or regional form of ${languageLabel} your loved one uses, and whether they also understand some English.`}</li>
              <li>Write down the words they use for pain, the bathroom, stopping and needing rest.</li>
              <li>Note hearing, vision or memory changes that affect conversation, not only the language.</li>
              <li>Name a family contact who can be reached during the visit. A PSW does not interpret medical advice or translate for clinical appointments.</li>
              {localNotes.map(note => <li key={note}>{note}</li>)}
            </ul>
            <p className="text-sm text-muted-foreground mt-4">Languages come from caregiver records and are not an independent test of fluency.</p>
          </section>

          {nearby.length > 0 && <section>
            <h2 className="text-2xl font-semibold mb-4">{languageLabel}-speaking care near {city}</h2>
            <ul className="grid sm:grid-cols-2 gap-3 text-primary">{nearby.map(c => <li key={c.slug}><Link to={`/${c.slug}`} className="hover:underline">{languageLabel}-speaking care in {c.label}</Link></li>)}</ul>
          </section>}

          {otherLanguages.length > 0 && <section>
            <h2 className="text-2xl font-semibold mb-4">Other languages for care in {city}</h2>
            <ul className="grid sm:grid-cols-3 gap-3 text-primary">{otherLanguages.map(l => <li key={l.slug}><Link to={`/${l.slug}`} className="hover:underline">{l.label} in {city}</Link></li>)}</ul>
          </section>}

          <section>
            <h2 className="text-xl font-semibold mb-4">Plan the visit</h2>
            <ul className="space-y-3 text-primary">{planning.map(l => <li key={l.path}><Link to={l.path} className="hover:underline">{l.label}</Link></li>)}</ul>
          </section>
        </main>
        <footer className="border-t border-border px-4 py-6 text-center text-sm text-muted-foreground">PSW Direct · Ontario home care · <Link to="/" className="text-primary hover:underline">Book online</Link></footer>
      </div>
    </>
  );
};

export default PSWLanguageCityPage;
