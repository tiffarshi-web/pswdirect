import { Helmet } from "react-helmet-async";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import SeoCallCta from "@/components/seo/SeoCallCta";
import logo from "@/assets/logo.png";
import { SITE_ORIGIN } from "@/lib/seoIndexability";
import { seoStartingRate } from "@/lib/seoDisplayPricing";
import { getCityProfile, type CityTopic } from "@/lib/cityProfiles";
import { ONTARIO_CUSTOMER_CITIES } from "@/lib/ontarioCustomerCities";
import { buildBreadcrumbList } from "@/lib/seoUtils";
import { homeCareFAQs } from "@/lib/homeCarePlanning";
import HomeCarePlanningFAQs from "@/components/seo/HomeCarePlanningFAQs";
import PublicPswCityCards from "@/components/seo/PublicPswCityCards";
import { seoEligibilityManifest } from "@/lib/seoEligibilityManifest";
import { SEO_SUPPORTED_SERVICES } from "@/lib/seoSupportedServices";

/** Planning notes keyed to verified city-profile topics only (no invented local facts). */
const TOPIC_NOTES: Partial<Record<CityTopic, { heading: string; text: (n: string) => string; title: (n: string) => string; desc: (n: string, area: string) => string }>> = {
  "multigenerational-households": {
    heading: "When several generations share the home",
    text: n => `Many ${n} families care for a parent in a shared household. Name one main contact for the caregiver, explain which rooms and routines the visit covers, and note who will be home during the visit.`,
    title: n => `Home Care in ${n} for Multigenerational Families | PSW Direct`,
    desc: (n, a) => `Book in-home PSW help for a parent living with family in ${n}, ${a}. $40/hour in 2-hour increments, with 24/7 customer support.`,
  },
  "hospital-hub": {
    heading: "Coming home after a hospital stay",
    text: n => `If your loved one is returning home in ${n} after a hospital visit, share the discharge instructions when booking. A PSW helps with daily living such as washing, dressing and meals; nursing and clinical care stay with the care team. Hospital discharge support is a separate service from $${seoStartingRate("hospital-discharge")}/hour.`,
    title: n => `Home Care in ${n} – Daily PSW Support | PSW Direct`,
    desc: (n, a) => `Arrange PSW home care in ${n}, ${a}, for daily routines at home, including after a hospital stay. $40/hour, booked in 2-hour increments.`,
  },
  "regional-referral-hospital": {
    heading: "Coming home after a hospital stay",
    text: n => `If your loved one is returning home in ${n} after hospital care, share the discharge instructions when booking. A PSW supports daily living; clinical care stays with the care team.`,
    title: n => `Home Care in ${n} – Daily PSW Support | PSW Direct`,
    desc: (n, a) => `Arrange PSW home care in ${n}, ${a}, for daily routines at home, including after a hospital stay. $40/hour, booked in 2-hour increments.`,
  },
  "bilingual-care": {
    heading: "Language preferences",
    text: () => "If your loved one is more comfortable in French or another language, note it when booking. A language match is a preference we try to meet, not a guarantee.",
    title: n => `Home Care in ${n} – In-Home PSW Help for Families | PSW Direct`,
    desc: (n, a) => `Request in-home personal support in ${n}, ${a}, and note language preferences. $40/hour in 2-hour increments; 24/7 customer support.`,
  },
  "new-canadians": {
    heading: "Language and cultural preferences",
    text: () => "Tell us about language, dietary or cultural preferences that matter to your loved one. We try to match them, but a specific match is not guaranteed.",
    title: n => `Home Care in ${n} – PSW Support That Respects Family Routines | PSW Direct`,
    desc: (n, a) => `Book in-home PSW support in ${n}, ${a}, and share language and cultural preferences. $40/hour in 2-hour increments.`,
  },
  "commuter-community": {
    heading: "Care while you are at work",
    text: n => `Families in ${n} often arrange visits around work and commuting. Book the hours you need in 2-hour increments and share entry, handover and emergency contact instructions ahead of time.`,
    title: n => `Home Care in ${n} for Working Families | PSW Direct`,
    desc: (n, a) => `Arrange in-home PSW visits in ${n}, ${a}, around your work schedule. $40/hour, booked in 2-hour increments, with 24/7 customer support.`,
  },
  "aging-in-place": {
    heading: "Helping a parent stay at home",
    text: n => `Regular visits for bathing, dressing, meals and companionship can help an older adult in ${n} keep familiar routines at home. Start with the tasks that matter most and adjust as needs change.`,
    title: n => `Home Care in ${n} to Help a Parent Stay at Home | PSW Direct`,
    desc: (n, a) => `In-home PSW help in ${n}, ${a}, for bathing, meals and daily routines. $40/hour in 2-hour increments; call or book online.`,
  },
  "retirement-growth": {
    heading: "Support for retirees",
    text: n => `For retirees in ${n} who need some help at home, a PSW visit can cover personal care, light housekeeping related to care, and companionship.`,
    title: n => `Home Care in ${n} for Seniors and Retirees | PSW Direct`,
    desc: (n, a) => `Book in-home PSW support for a senior in ${n}, ${a}. $40/hour in 2-hour increments, with 24/7 customer support.`,
  },
  "government-retirees": {
    heading: "Checking benefit or reimbursement plans",
    text: () => "If a pension, insurance or veterans' plan may reimburse home care, check the plan's rules before booking. Your invoice shows the visit details.",
    title: n => `Home Care in ${n} – Book In-Home PSW Support | PSW Direct`,
    desc: (n, a) => `Arrange in-home personal support in ${n}, ${a}. $40/hour in 2-hour increments; invoices list each visit.`,
  },
  "northern-community": {
    heading: "Travel and distance",
    text: n => `Distances in and around ${n} can be longer. Enter the exact care address so coverage and caregiver travel can be checked for your request.`,
    title: n => `Home Care in ${n} – In-Home PSW Help | PSW Direct`,
    desc: (n, a) => `Request in-home PSW support in ${n}, ${a}. Enter your address to confirm coverage. $40/hour in 2-hour increments.`,
  },
  "rural": {
    heading: "Rural addresses",
    text: n => `For homes outside central ${n}, include clear directions and parking or entry details so the visit can be planned.`,
    title: n => `Home Care in ${n} – In-Home PSW Help | PSW Direct`,
    desc: (n, a) => `Request in-home PSW support in ${n}, ${a}, including rural addresses. $40/hour in 2-hour increments.`,
  },
  "waterfront": {
    heading: "Book for the home where care happens",
    text: () => "If your loved one moves between homes during the year, book for the address where the visit will happen so coverage can be confirmed for that address.",
    title: n => `Home Care in ${n} – In-Home PSW Support | PSW Direct`,
    desc: (n, a) => `Book in-home PSW help in ${n}, ${a}. $40/hour in 2-hour increments, with 24/7 customer support.`,
  },
  "cardiac-recovery": {
    heading: "Recovering at home",
    text: () => "During recovery from surgery or illness, a PSW can help with daily tasks while you follow the care team's plan. PSWs do not provide rehabilitation or nursing care.",
    title: n => `Home Care in ${n} – Personal Support at Home | PSW Direct`,
    desc: (n, a) => `Non-clinical in-home PSW help in ${n}, ${a}, while recovering at home. $40/hour in 2-hour increments.`,
  },
};

const TASKS = [
  "Personal care: bathing, dressing, grooming and toileting",
  "Companionship, conversation and familiar activities",
  "Meal preparation and light care-related housekeeping",
  "Help with familiar mobility aids and medication reminders under the existing care plan",
  "Planned relief visits for family caregivers",
];

export default function ApprovedHomeCareCityPage({ cityKey }: { cityKey: string }) {
  const city = ONTARIO_CUSTOMER_CITIES.find(c => c.key === cityKey);
  if (!city) return null;
  const n = city.name;
  const profile = getCityProfile(city.label);
  const area = city.area ?? (profile.county && profile.county !== n && profile.county !== `City of ${n}` ? profile.county : "Ontario");
  const notes = (profile.topics ?? []).map(t => TOPIC_NOTES[t])
    .filter((v): v is NonNullable<typeof v> => Boolean(v))
    .filter((v, i, arr) => arr.findIndex(x => x.heading === v.heading) === i).slice(0, 3);
  const lead = notes[0];
  const title = lead ? lead.title(n) : `Home Care in ${n} – In-Home PSW Help | PSW Direct`;
  const description = `Plan home care in ${n}: personal care, companionship and family respite. $40/hour in 2-hour increments; exact address, suitability and acceptance must be confirmed.`;
  const canonical = `${SITE_ORIGIN}/${city.slug}`;
  const rate = seoStartingRate("home-care");
  const related = seoEligibilityManifest.localLandingPages.filter(p => p.cityKey === cityKey && SEO_SUPPORTED_SERVICES[p.service]?.serviceId === "standard");
  const faqs = homeCareFAQs(n);

  return <>
    <Helmet>
      <title>{title}</title><meta name="description" content={description} />
      <link rel="canonical" href={canonical} />
      <meta property="og:title" content={title} /><meta property="og:description" content={description} />
      <meta property="og:url" content={canonical} /><meta property="og:type" content="website" />
      <meta name="twitter:card" content="summary" /><meta name="twitter:title" content={title} /><meta name="twitter:description" content={description} />
      <script type="application/ld+json">{JSON.stringify({ "@context": "https://schema.org", "@type": "WebPage", name: title, description, url: canonical })}</script>
      <script type="application/ld+json">{JSON.stringify(buildBreadcrumbList([{ name: "Home", url: SITE_ORIGIN }, { name: "Home care in Ontario", url: `${SITE_ORIGIN}/home-care-ontario` }, { name: `Home care in ${n}`, url: canonical }]))}</script>
    </Helmet>
    <div className="min-h-dvh bg-background text-foreground">
      <header className="border-b border-border"><div className="max-w-5xl mx-auto px-4 py-4 flex items-center justify-between gap-3">
        <Link to="/"><img src={logo} alt="PSW Direct" className="h-10 w-auto" /></Link><SeoCallCta className="text-sm" />
      </div></header>
      <main>
        <section className="max-w-4xl mx-auto px-4 py-10 md:py-14">
          <nav aria-label="Breadcrumb" className="text-sm text-muted-foreground mb-6"><Link to="/" className="hover:underline">Home</Link> / <Link to="/home-care-ontario" className="hover:underline">Home care in Ontario</Link> / {n}</nav>
          <h1 className="text-3xl md:text-4xl font-bold mb-5">Home Care in {n}</h1>
          <p className="text-lg text-muted-foreground mb-5">Plan in-home personal support for a parent, partner or loved one in {n}{area !== "Ontario" ? `, ${area}` : ""}. Describe personal care, meals, companionship or family respite needs so address coverage and a suitable caregiver can be considered for your request.</p>
          <p className="font-semibold mb-5">Home care is ${rate}/hour, booked in 2-hour increments. Applicable taxes and your total are shown before you submit a booking.</p>
          <div className="flex flex-wrap gap-3"><Button asChild size="lg"><Link to="/">Request home care in {n}</Link></Button><SeoCallCta /></div>
          <p className="text-sm text-muted-foreground mt-3">Customer support is available 24 hours a day, 7 days a week. Care visits are scheduled separately and are not guaranteed around the clock.</p>
          <p className="text-sm text-muted-foreground mt-3">Availability for your exact {n} address, requested tasks, date and hours, caregiver suitability and acceptance are confirmed during booking. This planning page does not establish that a caregiver is based in {n} or that a visit is available. Please wait for confirmation before relying on care.</p>
        </section>
        <section className="max-w-4xl mx-auto px-4 pb-10">
          <h2 className="text-2xl font-semibold mb-3">Planning a request at your {n} address</h2>
          <p className="text-muted-foreground">Use the home where care will happen, not just the city name{area !== "Ontario" ? ` or ${area}` : ""}. Explain building entry, stairs, parking, bathroom layout and familiar mobility equipment. Choose the daily tasks your loved one wants help with and identify who is reachable during an accepted visit. A city page is not confirmation of service at every address.</p>
          {city.localities.length > 0 && <p className="text-muted-foreground mt-3">For an address in {city.localities.join(", ")}, give the specific locality as well as the full address. These names help describe your request; they are not a promise of coverage.</p>}
        </section>
        <PublicPswCityCards city={n} />
        {notes.length > 0 && <section className="bg-muted/30 border-y border-border px-4 py-10"><div className="max-w-4xl mx-auto">
          <h2 className="text-2xl font-semibold mb-6">Planning home care in {n}</h2>
          <div className="space-y-6">{notes.map(note => <article key={note.heading}><h3 className="text-lg font-semibold mb-2">{note.heading}</h3><p className="text-muted-foreground">{note.text(n)}</p></article>)}</div>
        </div></section>}
        <section className="max-w-4xl mx-auto px-4 py-10">
          <h2 className="text-2xl font-semibold mb-4">What a PSW can help with</h2>
          <ul className="list-disc pl-5 space-y-2 text-muted-foreground">{TASKS.map(t => <li key={t}>{t}</li>)}</ul>
          <p className="text-sm text-muted-foreground mt-4">PSWs do not diagnose, prescribe medication, provide rehabilitation, replace nursing care or provide emergency medical transport.</p>
          <h2 className="text-2xl font-semibold mt-8 mb-4">How booking works</h2>
          <ol className="list-decimal pl-5 space-y-3 text-muted-foreground">
            <li>Enter the {n} care address, date, hours (in 2-hour increments) and the tasks needed.</li>
            <li>Review the price and total, then submit your request.</li>
            <li>Address coverage, caregiver suitability and acceptance must be confirmed before relying on the visit. Agree on a reachable family contact and who resumes care after the accepted hours.</li>
          </ol>
          <h2 className="text-2xl font-semibold mt-8 mb-4">Weekend visits in {n}</h2>
          <p className="text-muted-foreground">You can request a Saturday or Sunday visit at your {n} address. Choose the exact hours, list the tasks that cannot wait until Monday, and say who will be home. If you are covering for a regular helper or family caregiver, leave their written routine and agree who takes over afterwards. Weekend and holiday visits are confirmed only when a suitable caregiver accepts, so keep a backup plan until then.</p>
          <div className="flex flex-wrap gap-3 mt-6"><Button asChild size="lg"><Link to="/">Book home care</Link></Button><SeoCallCta /></div>
        </section>
        <section className="border-t border-border px-4 py-8"><div className="max-w-4xl mx-auto">
          <h2 className="text-xl font-semibold mb-4">Support for different family needs</h2>
          <p className="text-muted-foreground mb-4">Home Care covers confirmed daily tasks such as personal care, meals, companionship and family respite. For recovery after surgery or dementia-related routines, share restrictions, communication preferences and handover needs when booking. Address coverage and caregiver acceptance are confirmed during booking; these are non-clinical visits, not specialist treatment or continuous supervision.</p>
          <ul className="space-y-3 text-primary mb-8">
            <li><Link to="/post-surgery-care-ontario" className="hover:underline">Planning non-clinical support at home after surgery</Link></li>
            <li><Link to="/dementia-care-ontario" className="hover:underline">Dementia-related daily support and family respite planning</Link></li>
            <li><Link to="/respite-care-ontario" className="hover:underline">Respite at home: planning a break and family handover</Link></li>
          </ul>
          <h2 className="text-xl font-semibold mb-4">Prepare a useful family handover</h2>
          <p className="text-muted-foreground mb-4">Write down the tasks your loved one wants help with, what they do independently, equipment and care-team instructions. For dementia-related routines, describe familiar activities and how they communicate comfort or distress. After surgery, share the discharge restrictions without asking the PSW to interpret or change clinical advice.</p>
          <p className="text-muted-foreground mb-8">For respite, confirm who is reachable during the visit and who resumes care afterwards. Medication reminders are only prompts for medication the client takes themselves under the existing care plan. Wound care, medication management and clinical supervision are not included.</p>
          {related.length > 0 && <><h2 className="text-xl font-semibold mb-4">Daily support tasks in {n}</h2><ul className="grid sm:grid-cols-2 gap-3 text-primary mb-8">{related.map(p => <li key={p.path}><Link to={p.path} className="hover:underline">{p.label}</Link></li>)}</ul></>}
          <h2 className="text-xl font-semibold mb-4">More home-care planning</h2>
          <ul className="space-y-3 text-primary">
            <li><Link to="/home-care-ontario" className="hover:underline">Home care in Ontario – city planning and confirmed requests</Link></li>
            <li><Link to="/guides/cost-of-home-care-ontario" className="hover:underline">Planning home-care costs in Ontario</Link></li>
            <li><Link to="/guides/signs-your-parent-needs-home-care" className="hover:underline">When a parent may need help at home</Link></li>
            <li><Link to="/guides/how-to-hire-a-personal-support-worker" className="hover:underline">Choosing a personal support worker</Link></li>
          </ul>
        </div></section>
        <HomeCarePlanningFAQs faqs={faqs} />
      </main>
      <footer className="border-t border-border px-4 py-6 text-center text-sm text-muted-foreground">PSW Direct · Ontario home care · <Link to="/" className="text-primary hover:underline">Book online</Link></footer>
    </div>
  </>;
}
