import { Helmet } from "react-helmet-async";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import SeoCallCta from "@/components/seo/SeoCallCta";
import HomeCarePlanningFAQs from "@/components/seo/HomeCarePlanningFAQs";
import CareNeedLinks from "@/components/seo/CareNeedLinks";
import logo from "@/assets/logo.png";
import { CARE_INTENT_PAGES } from "@/lib/careIntentPages";
import { seoStartingRate } from "@/lib/seoDisplayPricing";
import { isSitemapEligiblePath } from "@/lib/seoEligibilityManifest";
import { SITE_ORIGIN } from "@/lib/seoIndexability";
import { buildBreadcrumbList, OG_IMAGE } from "@/lib/seoUtils";

const CITIES: [key: string, name: string][] = [
  ["toronto", "Toronto"], ["mississauga", "Mississauga"], ["brampton", "Brampton"], ["hamilton", "Hamilton"],
  ["ottawa", "Ottawa"], ["london", "London"], ["markham", "Markham"], ["vaughan", "Vaughan"],
  ["barrie", "Barrie"], ["oshawa", "Oshawa"], ["kitchener", "Kitchener"], ["windsor", "Windsor"],
  ["oakville", "Oakville"], ["burlington", "Burlington"], ["richmond-hill", "Richmond Hill"], ["kingston", "Kingston"],
  ["guelph", "Guelph"], ["st-catharines", "St. Catharines"],
];

/** Ontario page for one family question. Content comes from CARE_INTENT_PAGES. */
export default function CareIntentPage({ slug }: { slug: string }) {
  const config = CARE_INTENT_PAGES[slug];
  if (!config) return null;
  const canonical = `${SITE_ORIGIN}/${slug}`;
  const { cityLinks: cityFamily, informationOnly } = config;
  const cityLinks = cityFamily ? CITIES
    .map(([key, name]) => ({ to: `/${cityFamily.service}-${key}`, label: cityFamily.label(name) }))
    .filter(link => isSitemapEligiblePath(link.to)) : [];
  const related = config.related.filter(link => isSitemapEligiblePath(link.to));

  return <>
    <Helmet>
      <title>{config.title}</title><meta name="description" content={config.description} />
      <link rel="canonical" href={canonical} />
      <meta property="og:title" content={config.title} /><meta property="og:description" content={config.description} />
      <meta property="og:url" content={canonical} /><meta property="og:type" content="website" /><meta property="og:image" content={OG_IMAGE} />
      <meta name="twitter:card" content="summary_large_image" /><meta name="twitter:title" content={config.title} />
      <meta name="twitter:description" content={config.description} /><meta name="twitter:image" content={OG_IMAGE} />
      <script type="application/ld+json">{JSON.stringify(buildBreadcrumbList([{ name: "Home", url: SITE_ORIGIN }, { name: "Home care in Ontario", url: `${SITE_ORIGIN}/home-care-ontario` }, { name: config.h1, url: canonical }]))}</script>
    </Helmet>
    <div className="min-h-dvh bg-background text-foreground pb-20 md:pb-0">
      <header className="border-b border-border"><div className="max-w-5xl mx-auto px-4 py-4 flex items-center justify-between gap-3">
        <Link to="/"><img src={logo} alt="PSW Direct" className="h-10 w-auto" /></Link><SeoCallCta className="text-sm" />
      </div></header>
      <main>
        <section className="border-b border-border bg-muted/30 py-10 md:py-14"><div className="max-w-4xl mx-auto px-4">
          <nav aria-label="Breadcrumb" className="text-sm text-muted-foreground mb-6"><Link to="/" className="hover:underline">Home</Link> / <Link to="/home-care-ontario" className="hover:underline">Home care in Ontario</Link> / {config.h1}</nav>
          <h1 className="text-3xl md:text-4xl font-bold mb-5">{config.h1}</h1>
          <p className="text-lg text-muted-foreground mb-5 max-w-3xl">{config.intro}</p>
          {informationOnly ? <>
            <Button asChild size="lg" className="h-auto min-h-11 whitespace-normal py-3 text-center"><a href={informationOnly.contactHref}>{informationOnly.contactLabel}</a></Button>
            <p className="text-sm text-muted-foreground mt-3">{informationOnly.note}</p>
          </> : <>
            <p className="font-semibold mb-5">Home care is ${seoStartingRate("home-care")}/hour, booked in 2-hour increments. Applicable tax and your total are shown before you submit.</p>
            <div className="flex flex-wrap gap-3"><Button asChild size="lg"><Link to="/">Request home care</Link></Button><SeoCallCta /></div>
          </>}
        </div></section>

        <div className="max-w-4xl mx-auto px-4 py-10 space-y-10">
          {config.sections.map(section => <section key={section.heading}>
            <h2 className="text-2xl font-semibold mb-4">{section.heading}</h2>
            {section.paragraphs?.map(text => <p key={text} className="text-muted-foreground mb-3">{text}</p>)}
            {section.table && <div className="overflow-x-auto rounded-md border border-border mb-4">
              <table className={`w-full text-left text-sm ${section.table.head.length > 2 ? "min-w-[34rem]" : ""}`}>
                <caption className="caption-bottom px-4 py-3 text-left text-muted-foreground">{section.table.caption}</caption>
                <thead className="bg-muted"><tr>{section.table.head.map(cell => <th key={cell} scope="col" className="px-4 py-3 font-semibold">{cell}</th>)}</tr></thead>
                <tbody className="divide-y divide-border">{section.table.rows.map(([first, ...rest]) => <tr key={first}>
                  <th scope="row" className="px-4 py-3 align-top font-medium">{first}</th>
                  {rest.map((cell, i) => <td key={i} className="px-4 py-3 align-top text-muted-foreground">{cell}</td>)}
                </tr>)}</tbody>
              </table>
            </div>}
            {section.bullets && <ul className="list-disc pl-5 space-y-2 text-muted-foreground">{section.bullets.map(item => <li key={item}>{item}</li>)}</ul>}
            {section.source && <p className="text-sm mt-3"><a href={section.source.href} target="_blank" rel="noopener" className="text-primary hover:underline">{section.source.label}</a></p>}
          </section>)}
        </div>

        {informationOnly ? <section className="border-y border-border bg-muted/30 py-10"><div className="max-w-4xl mx-auto px-4">
          <h2 className="text-2xl font-semibold mb-3">Questions about ordinary home care?</h2>
          <p className="text-muted-foreground mb-5">Call before you book, so we can tell you whether a non-clinical visit suits your situation.</p><SeoCallCta />
        </div></section> : <section className="border-y border-border bg-muted/30 py-10"><div className="max-w-4xl mx-auto px-4">
          <h2 className="text-2xl font-semibold mb-4">Confirm your address and the fit</h2>
          <ol className="list-decimal pl-5 space-y-3 text-muted-foreground">
            <li>Enter the exact care address, including the unit, entry and parking details. Coverage is checked for that address.</li>
            <li>List the tasks, equipment, transfers and any language or gender preference, so a caregiver can judge whether they are the right fit.</li>
            <li>Wait until a caregiver has accepted before you rely on the visit. We do not guarantee that every address, date or time can be filled.</li>
          </ol>
          <div className="flex flex-wrap gap-3 mt-6"><Button asChild><Link to="/">Start a care request</Link></Button><SeoCallCta /></div>
          <p className="text-sm text-muted-foreground mt-3">Not sure what to ask for? Customer support is available 24 hours a day, 7 days a week.</p>
        </div></section>}

        <HomeCarePlanningFAQs faqs={config.faqs} />

        <div className="max-w-4xl mx-auto px-4 pb-10 space-y-10">
          {related.length > 0 && <section><h2 className="text-2xl font-semibold mb-4">Read next</h2>
            <ul className="grid sm:grid-cols-2 gap-3 text-primary">{related.map(link => <li key={link.to}><Link to={link.to} className="hover:underline">{link.label}</Link></li>)}</ul></section>}
          {!informationOnly && <CareNeedLinks heading="Find help by situation" excludePath={`/${slug}`} />}
          {cityLinks.length > 0 && <section><h2 className="text-2xl font-semibold mb-3">Plan by city</h2>
            <p className="text-muted-foreground mb-4">City pages help you plan a request. They do not mean a caregiver is based there or available.</p>
            <ul className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 text-primary">{cityLinks.map(link => <li key={link.to}><Link to={link.to} className="hover:underline">{link.label}</Link></li>)}
              <li><Link to="/cities" className="hover:underline">All Ontario cities</Link></li></ul></section>}
        </div>
      </main>
      <footer className="border-t border-border px-4 py-6 text-center text-sm text-muted-foreground">PSW Direct · Ontario home care · <Link to="/" className="text-primary hover:underline">Book online</Link></footer>
      {!informationOnly && <div className="fixed bottom-0 inset-x-0 z-50 md:hidden bg-background border-t border-border p-3"><Button asChild className="w-full"><Link to="/">Request home care</Link></Button></div>}
    </div>
  </>;
}
