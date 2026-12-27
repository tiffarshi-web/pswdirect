import { Helmet } from "react-helmet-async";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import SeoCallCta from "@/components/seo/SeoCallCta";
import logo from "@/assets/logo.png";
import { SITE_ORIGIN } from "@/lib/seoIndexability";
import { getNearbyCities, cityToSlug } from "@/lib/seoCityData";
import { isLanguageCityInventoryEligible, isSitemapEligiblePath } from "@/lib/seoEligibilityManifest";
import { languageRoutes } from "@/pages/seo/languageRoutes";
import { languageCitySlug } from "@/pages/seo/languageCityRoutes";

interface Props { languageLabel: string; city: string; slug: string; citySlug: string; languageSlug: string }

/**
 * Shown for language + city URLs with no language evidence in the coverage
 * snapshot. Always noindex: says plainly that the language is not listed and
 * offers only pages the site can support.
 */
export default function LanguageNotListedNotice({ languageLabel, city, slug, citySlug, languageSlug }: Props) {
  const cityKey = citySlug.replace("psw-", "");
  const langKey = languageSlug.replace("psw-language-", "");
  const canonical = `${SITE_ORIGIN}/${slug}`;
  const title = `${languageLabel}-Speaking Care Not Currently Listed in ${city} | PSW Direct`;
  const description = `No caregiver record near ${city} currently lists ${languageLabel}. See home care in ${city} and the languages that are listed nearby.`;
  const homeCarePath = `/home-care-${cityKey}`;
  const nearby = getNearbyCities(city).map(label => ({ label, slug: languageCitySlug(langKey, cityToSlug(label)) }))
    .filter(c => isLanguageCityInventoryEligible(c.slug));
  const languages = languageRoutes.map(l => ({ label: l.label, slug: languageCitySlug(l.slug.replace("psw-language-", ""), cityKey) }))
    .filter(l => isLanguageCityInventoryEligible(l.slug));
  return <>
    <Helmet>
      <title>{title}</title><meta name="description" content={description} />
      <meta name="robots" content="noindex,follow" /><meta name="googlebot" content="noindex,follow" />
      <link rel="canonical" href={canonical} />
      <meta property="og:title" content={title} /><meta property="og:description" content={description} />
      <meta property="og:url" content={canonical} /><meta property="og:type" content="website" />
    </Helmet>
    <div className="min-h-dvh bg-background text-foreground">
      <header className="border-b border-border"><div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between gap-3"><Link to="/"><img src={logo} alt="PSW Direct" className="h-10 w-auto" /></Link><SeoCallCta className="text-sm" /></div></header>
      <main className="max-w-4xl mx-auto px-4 py-10 space-y-8">
        <section>
          <h1 className="text-3xl md:text-4xl font-bold mb-5">{languageLabel}-speaking care is not currently listed in {city}</h1>
          <p className="text-lg text-muted-foreground mb-5">No caregiver record near {city} currently lists {languageLabel}, so we are not offering this language match here. You can still request home care in {city} and tell us how your loved one prefers to communicate.</p>
          <div className="flex flex-wrap gap-3">
            {isSitemapEligiblePath(homeCarePath) && <Button asChild size="lg"><Link to={homeCarePath}>Home care in {city}</Link></Button>}
            <SeoCallCta />
          </div>
        </section>
        {nearby.length > 0 && <section><h2 className="text-2xl font-semibold mb-4">{languageLabel} requests in nearby communities</h2>
          <ul className="grid sm:grid-cols-2 gap-3 text-primary">{nearby.map(c => <li key={c.slug}><Link to={`/${c.slug}`} className="hover:underline">{languageLabel}-speaking care in {c.label}</Link></li>)}</ul></section>}
        {languages.length > 0 && <section><h2 className="text-2xl font-semibold mb-4">Languages listed near {city}</h2>
          <ul className="grid sm:grid-cols-2 gap-3 text-primary">{languages.map(l => <li key={l.slug}><Link to={`/${l.slug}`} className="hover:underline">{l.label}-speaking care in {city}</Link></li>)}</ul></section>}
      </main>
    </div>
  </>;
}
