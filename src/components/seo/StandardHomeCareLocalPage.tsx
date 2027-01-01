import { Helmet } from "react-helmet-async";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import SeoCallCta from "./SeoCallCta";
import HomeCarePlanningFAQs from "./HomeCarePlanningFAQs";
import logo from "@/assets/logo.png";
import { SEO_SUPPORTED_SERVICES } from "@/lib/seoSupportedServices";
import { seoStartingRate } from "@/lib/seoDisplayPricing";
import { getCityProfile } from "@/lib/cityProfiles";
import { APPROVED_HOME_CARE_CITIES } from "@/lib/approvedHomeCareCities";
import { ONTARIO_CUSTOMER_CITIES } from "@/lib/ontarioCustomerCities";
import { seoEligibilityManifest } from "@/lib/seoEligibilityManifest";
import { SITE_ORIGIN } from "@/lib/seoIndexability";
import { buildBreadcrumbList, getNearbyCities } from "@/lib/seoUtils";
import { homeCareFAQs, homeCareParent, servicePlanningFAQs, languageTaskPlanning, languageLocalPlanning } from "@/lib/homeCarePlanning";
import { LOCAL_SERVICE_COPY, localServiceLinkLabel } from "@/lib/careIntents";
import { getLocalHospitals } from "@/lib/localHospitalData";
import PublicPswCityCards from "./PublicPswCityCards";
import { POST_SURGERY_SCOPE_NOTE } from "@/lib/officeConfirmedServices";

const AFTER_SURGERY = new Set(["post-surgery-care", "recovery-care", "hip-replacement-recovery", "knee-replacement-recovery"]);

export interface LocalHomeCareProps { city: string; service: string; slug: string; languageLabel?: string; languageCityPath?: string }

/** Only eligible standard-service paths reach this page through the shared route adapter. */
export default function StandardHomeCareLocalPage({ city, service, slug, languageLabel, languageCityPath }: LocalHomeCareProps) {
  const topic = SEO_SUPPORTED_SERVICES[service];
  if (!topic || topic.serviceId !== "standard") return null;
  const path = `/${slug}`;
  const entry = languageLabel
    ? seoEligibilityManifest.languageCarePages.find(p => p.path === path)
    : seoEligibilityManifest.localLandingPages.find(p => p.path === path);
  if (!entry) return null;
  const baseProfile = getCityProfile(city);
  const rosterArea = APPROVED_HOME_CARE_CITIES.find(c => c.label === city)?.area;
  const profile = baseProfile.county ? baseProfile : { ...baseProfile, county: rosterArea ?? baseProfile.county };
  const cityPage = ONTARIO_CUSTOMER_CITIES.find(c => c.key === entry.cityKey);
  const parent = homeCareParent(service);
  const canonical = `${SITE_ORIGIN}${path}`;
  const rate = seoStartingRate(service);
  // Search wording for the task pages; language pages keep their reviewed task label.
  const copy = languageLabel ? undefined : LOCAL_SERVICE_COPY[service];
  const hospitals = copy?.afterHospital ? getLocalHospitals(city).filter(h => h.proximity !== "near").slice(0, 3).map(h => h.name) : [];
  const heading = copy?.heading(city) ?? `${languageLabel ? `${languageLabel}-Speaking ` : ""}${topic.label} in ${city}`;
  const title = copy?.title(city) ?? `${heading} | PSW Direct`;
  const description = copy?.description(city) ?? `${languageLabel ? `Request ${languageLabel}-speaking ` : "Request "}${topic.label.toLowerCase()} in ${city}: ${topic.tasks[0].toLowerCase()}. $${rate}/hour in 2-hour increments; address and caregiver acceptance confirmed.`;
  const related = seoEligibilityManifest.localLandingPages.filter(p => p.cityKey === entry.cityKey && p.path !== path && SEO_SUPPORTED_SERVICES[p.service]?.serviceId === "standard");
  const languageRelated = seoEligibilityManifest.languageCarePages.filter(p => p.cityKey === entry.cityKey && p.path !== path && (!languageLabel || p.languageLabel === languageLabel) && SEO_SUPPORTED_SERVICES[p.service]?.serviceId === "standard");
  // Same language and task in neighbouring cities: only pages open in the manifest.
  const nearbyLabels = languageLabel ? getNearbyCities(city) : [];
  const nearbyLanguage = nearbyLabels.length === 0 ? [] : seoEligibilityManifest.languageCarePages.filter(p => p.languageLabel === languageLabel && p.service === service && nearbyLabels.includes(p.city)).slice(0, 8);
  const faqs = [...(copy?.faqs?.(city) ?? []), ...servicePlanningFAQs(service), ...(languageLabel ? [{ q: `Is a ${languageLabel} language match guaranteed?`, a: `No. Directory records list language preferences, not independently verified fluency or availability. Explain how your loved one communicates, and confirm a suitable ${languageLabel}-speaking caregiver accepting the requested tasks before relying on the visit.` }] : []), ...homeCareFAQs(city)];
  return <>
    <Helmet>
      <title>{title}</title><meta name="description" content={description} />
      <link rel="canonical" href={canonical} />
      <meta property="og:title" content={title} /><meta property="og:description" content={description} />
      <meta property="og:url" content={canonical} /><meta property="og:type" content="website" />
      <meta name="twitter:card" content="summary" /><meta name="twitter:title" content={title} /><meta name="twitter:description" content={description} />
      <script type="application/ld+json">{JSON.stringify(buildBreadcrumbList([{ name: "Home", url: SITE_ORIGIN }, { name: "Home care in Ontario", url: `${SITE_ORIGIN}/home-care-ontario` }, { name: heading, url: canonical }]))}</script>
    </Helmet>
    <div className="min-h-dvh bg-background text-foreground">
      <header className="border-b border-border"><div className="max-w-5xl mx-auto px-4 py-4 flex items-center justify-between gap-3"><Link to="/"><img src={logo} alt="PSW Direct" className="h-10 w-auto" /></Link><SeoCallCta className="text-sm" /></div></header>
      <main>
        <section className="max-w-4xl mx-auto px-4 py-10 md:py-14">
          <nav aria-label="Breadcrumb" className="text-sm text-muted-foreground mb-6"><Link to="/" className="hover:underline">Home</Link> / <Link to="/home-care-ontario" className="hover:underline">Home care in Ontario</Link> / {heading}</nav>
          <h1 className="text-3xl md:text-4xl font-bold mb-5">{heading}</h1>
          <p className="text-lg text-muted-foreground mb-5">{copy ? copy.lead : `${topic.summary} Share the person's routine and the tasks needed so the caregiver's suitability can be considered for your request.`}</p>
          <p className="font-semibold mb-5">${rate}/hour, booked in 2-hour increments. Applicable taxes and your total are shown before you submit a booking.</p>
          {AFTER_SURGERY.has(service) && <p className="border-l-4 border-primary bg-muted/30 px-4 py-3 mb-5">{POST_SURGERY_SCOPE_NOTE}</p>}
          <div className="flex flex-wrap gap-3"><Button asChild size="lg"><Link to="/">Request home care</Link></Button><SeoCallCta /></div>
          <p className="text-sm text-muted-foreground mt-3">Customer support is available 24 hours a day, 7 days a week. This is support-contact availability, not continuous care.</p>
          <p className="text-sm text-muted-foreground mt-3">Availability for your exact {city} address, requested tasks, date and hours, caregiver suitability and acceptance are confirmed during booking. This planning page is not evidence that a caregiver is based here or that a visit is available. Please wait for confirmation before relying on care.</p>
        </section>
        {copy && <section className="max-w-4xl mx-auto px-4 pb-10">
          <h2 className="text-2xl font-semibold mb-4">Families often ask for this when</h2>
          <ul className="list-disc pl-5 space-y-2 text-muted-foreground">{copy.situations.map(text => <li key={text}>{text}</li>)}</ul>
          {hospitals.length > 0 && <p className="text-muted-foreground mt-5">Going home from {hospitals.length === 1 ? hospitals[0] : `${hospitals.slice(0, -1).join(", ")} or ${hospitals[hospitals.length - 1]}`}? Ask the unit for written discharge instructions and whether publicly funded home care has been ordered. Have both ready when you request a visit. PSW Direct is not affiliated with {hospitals.length === 1 ? "the hospital" : "these hospitals"}.</p>}
        </section>}
        <section className="border-y border-border bg-muted/30 px-4 py-10"><div className="max-w-4xl mx-auto">
          <h2 className="text-2xl font-semibold mb-4">Plan the tasks that matter</h2>
          <ul className="list-disc pl-5 space-y-3 text-muted-foreground">{topic.tasks.map(task => <li key={task}>{task}</li>)}</ul>
          <p className="text-muted-foreground mt-5">{topic.preparation}</p>
          <p className="text-muted-foreground mt-4">Put essential tasks first, explain what the person can do independently, and agree on a handover with the family. Arrange help for any time outside the accepted visit rather than assuming continuous coverage.</p>
        </div></section>
        {languageLabel && <section className="max-w-4xl mx-auto px-4 py-10"><h2 className="text-2xl font-semibold mb-4">Planning care in {languageLabel}</h2>
          <p className="text-muted-foreground mb-4">{languageTaskPlanning(service, languageLabel)}</p>
          <p className="text-muted-foreground mb-4">Nearby directory records include people who list {languageLabel}; this is not independent verification of fluency, specialist training or a promise of an available visit. Confirm the language preference and task suitability with the accepting caregiver.</p>
          {languageLocalPlanning(city, languageLabel).map(note => <p key={note} className="text-muted-foreground mb-4">{note}</p>)}
          {languageCityPath && seoEligibilityManifest.sitemapPaths.includes(languageCityPath) && <Link to={languageCityPath} className="text-primary hover:underline">{languageLabel}-speaking care in {city}: request and planning guide</Link>}
        </section>}
        <section className="max-w-4xl mx-auto px-4 py-10"><h2 className="text-2xl font-semibold mb-4">Planning a home visit in {city}</h2>
          <p className="text-muted-foreground mb-4">{city}{profile.county && profile.county !== city && profile.county !== `City of ${city}` ? ` (${profile.county})` : ""} is the location for this planning page, not a promise that every address is served. Enter the exact care address, building access, parking and equipment needs so travel and suitability can be checked.</p>
          {rosterArea && <p className="text-muted-foreground mb-4">A request in {city} should identify the home where care will happen, not just {rosterArea}. This locality page does not establish service throughout the wider municipality or region. Plan the visit around the person's own rooms, equipment and daily routine, and confirm who covers needs outside the accepted hours.</p>}
          {profile.topics?.includes("rural") && <p className="text-muted-foreground mb-4">For rural addresses, explain directions and entry arrangements. A nearby directory record does not establish coverage at a home outside the centre of the community.</p>}
          {profile.topics?.includes("bilingual-care") && <p className="text-muted-foreground mb-4">State the person's language preference and communication needs when requesting care. A particular language match is not guaranteed.</p>}
          <h2 className="text-2xl font-semibold mt-8 mb-4">Request, review and wait for acceptance</h2>
          <ol className="list-decimal pl-5 space-y-3 text-muted-foreground"><li>Choose Home Care and the relevant tasks. Provide dates, hours in 2-hour increments, preferences and instructions.</li><li>Review the service, applicable taxes and total before submitting. Explain restrictions from the care team without asking a PSW to change clinical advice.</li><li>Confirm address coverage, suitability and caregiver acceptance before depending on replacement care. Agree who is reachable during the visit and who resumes care afterwards.</li></ol>
          <div className="flex flex-wrap gap-3 mt-6"><Button asChild><Link to="/">Request a home-care visit</Link></Button><SeoCallCta /></div>
          <p className="text-sm text-muted-foreground mt-3">Call customer support 24 hours a day, 7 days a week with request questions. Same-day, overnight and continuous visits are not guaranteed.</p>
        </section>
        <section className="max-w-4xl mx-auto px-4 pb-10"><h2 className="text-2xl font-semibold mb-4">Non-clinical support within the care plan</h2>
          <p className="text-muted-foreground mb-4">Regular home care, family respite, dementia-related daily routines and help after surgery describe everyday support, not specialist clinical treatment. PSWs do not provide nursing, wound care, medication management or rehabilitation. Medication reminders are prompts for medication the client takes themselves within the existing care plan.</p>
          <p className="text-muted-foreground mb-4">Share complex transfers, supervision concerns or changing needs so suitability can be assessed. No safety or recovery outcome is guaranteed. Doctor escort and hospital pickup are not part of a home-care visit; call the office to confirm whether they are currently available.</p>
          <Link to={parent.path} className="text-primary hover:underline">{parent.label}</Link>
          {cityPage && <p className="mt-3"><Link to={`/${cityPage.slug}`} className="text-primary hover:underline">Home care in {cityPage.name}: local family planning</Link></p>}
        </section>
        <HomeCarePlanningFAQs faqs={faqs} />
        {cityPage && <PublicPswCityCards city={city} />}
        <section className="border-t border-border px-4 py-10"><div className="max-w-4xl mx-auto">
          {related.length > 0 && <><h2 className="text-2xl font-semibold mb-4">Related home-care tasks in {city}</h2><ul className="grid sm:grid-cols-2 gap-3 text-primary mb-8">{related.map(p => <li key={p.path}><Link to={p.path} className="hover:underline">{localServiceLinkLabel(p.service, p.label, city)}</Link></li>)}</ul></>}
          {languageRelated.length > 0 && <><h2 className="text-2xl font-semibold mb-4">{languageLabel ? `${languageLabel} daily support` : "Language-specific daily support"} in {city}</h2><ul className="grid sm:grid-cols-2 gap-3 text-primary mb-8">{languageRelated.map(p => <li key={p.path}><Link to={p.path} className="hover:underline">{p.languageLabel} {p.label}</Link></li>)}</ul></>}
          {nearbyLanguage.length > 0 && <><h2 className="text-2xl font-semibold mb-4">{languageLabel} {topic.label.toLowerCase()} near {city}</h2><ul className="grid sm:grid-cols-2 gap-3 text-primary mb-8">{nearbyLanguage.map(p => <li key={p.path}><Link to={p.path} className="hover:underline">{p.languageLabel} {p.label.toLowerCase()} in {p.city}</Link></li>)}</ul></>}
          <h2 className="text-xl font-semibold mb-4">Family planning guides</h2><ul className="space-y-3 text-primary"><li><Link to="/home-care-ontario" className="hover:underline">Ontario home care and city planning</Link></li><li><Link to="/guides/cost-of-home-care-ontario" className="hover:underline">Planning home-care costs</Link></li><li><Link to="/guides/how-to-hire-a-personal-support-worker" className="hover:underline">Choosing a personal support worker</Link></li></ul>
        </div></section>
      </main>
      <footer className="border-t border-border px-4 py-6 text-center text-sm text-muted-foreground">PSW Direct · Ontario home care · <Link to="/" className="text-primary hover:underline">Book online</Link></footer>
    </div>
  </>;
}