import { Helmet } from "react-helmet-async";
import { Link } from "react-router-dom";
import SeoCallCta from "./SeoCallCta";
import HomeCarePlanningFAQs from "./HomeCarePlanningFAQs";
import logo from "@/assets/logo.png";
import { OFFICE_CONFIRMED_COPY, OFFICE_CONFIRM_NOTE, type OfficeConfirmedTopic } from "@/lib/officeConfirmedServices";
import { getCityProfile } from "@/lib/cityProfiles";
import { getLocalHospitals } from "@/lib/localHospitalData";
import { isSitemapEligiblePath, seoEligibilityManifest } from "@/lib/seoEligibilityManifest";
import { SITE_ORIGIN } from "@/lib/seoIndexability";
import { cityToSlug } from "@/lib/seoCityData";

interface Props { topic: OfficeConfirmedTopic; slug: string; city?: string }

/** Information page for a service the office must confirm. Never offers online booking. */
export default function OfficeConfirmedCarePage({ topic, slug, city }: Props) {
  const copy = OFFICE_CONFIRMED_COPY[topic];
  const place = city ?? "Ontario";
  const county = city ? getCityProfile(city).county : undefined;
  const cityKey = city && (seoEligibilityManifest.localLandingPages.find(p => p.path === `/${slug}`)?.cityKey ?? cityToSlug(city));
  const hospitals = city && topic === "hospital-discharge" ? getLocalHospitals(city) : [];
  const canonical = `${SITE_ORIGIN}/${slug}`;
  const heading = `${copy.label} in ${place}`;
  const title = `${heading}: What to Ask First | PSW Direct`;
  const description = topic === "doctor-escort"
    ? `Help getting to a medical appointment in ${place}: what an escort does, what to have ready and who else to ask. Call PSW Direct to confirm current availability.`
    : `Leaving hospital in ${place}? What to have ready, who to ask and what to plan for the first night. Call PSW Direct to confirm current availability.`;
  const links = [
    topic === "doctor-escort" ? { to: "/doctor-escort-service", label: "How a doctor escort works" } : { to: "/home-care-after-hospital-discharge", label: "Planning home care after a hospital stay" },
    ...(topic === "hospital-discharge" ? [{ to: "/guides/hospital-discharge-checklist", label: "Hospital discharge checklist" }] : []),
    ...(topic === "hospital-discharge" && cityKey ? [{ to: `/recovery-care-${cityKey}`, label: `Home care after a hospital stay in ${place}` }] : []),
    ...(cityKey ? [{ to: `/home-care-${cityKey}`, label: `Home care in ${place}` }] : [{ to: "/home-care-ontario", label: "Home care in Ontario" }]),
  ].filter(link => link.to !== `/${slug}` && isSitemapEligiblePath(link.to));
  const list = (items: string[]) => <ul className="list-disc pl-5 space-y-2 text-muted-foreground">{items.map(item => <li key={item}>{item}</li>)}</ul>;

  return <>
    <Helmet>
      <title>{title}</title><meta name="description" content={description} />
      <link rel="canonical" href={canonical} /><meta property="og:url" content={canonical} />
      <meta property="og:title" content={title} /><meta property="og:description" content={description} />
      <meta property="og:type" content="website" />
    </Helmet>
    <div className="min-h-dvh bg-background text-foreground">
      <header className="border-b border-border"><div className="max-w-5xl mx-auto px-4 py-4 flex items-center justify-between gap-3">
        <Link to="/"><img src={logo} alt="PSW Direct" className="h-10 w-auto" /></Link><SeoCallCta className="text-sm" />
      </div></header>
      <main>
        <section className="max-w-4xl mx-auto px-4 py-10 md:py-14">
          <nav aria-label="Breadcrumb" className="text-sm text-muted-foreground mb-6"><Link to="/" className="hover:underline">Home</Link> / <Link to="/cities" className="hover:underline">Ontario communities</Link> / {heading}</nav>
          <h1 className="text-3xl md:text-4xl font-bold mb-5">{heading}</h1>
          <p className="text-lg text-muted-foreground mb-5">{copy.intro}</p>
          <p className="font-semibold mb-5">{OFFICE_CONFIRM_NOTE}</p>
          <SeoCallCta />
          <p className="text-sm text-muted-foreground mt-3">This page is for planning. It does not mean a caregiver is based in {place} or available for your date.</p>
        </section>
        <section className="border-y border-border bg-muted/30 px-4 py-10"><div className="max-w-4xl mx-auto">
          <h2 className="text-2xl font-semibold mb-4">What to have ready when you call</h2>
          {list(copy.beforeYouCall)}
          {city && <p className="text-muted-foreground mt-5">Give the full address, not just {city}{county && county !== city && county !== `City of ${city}` ? ` or ${county}` : ""}. Distance, access and timing are checked for your exact request.</p>}
        </div></section>
        <section className="max-w-4xl mx-auto px-4 py-10 space-y-10">
          <div><h2 className="text-2xl font-semibold mb-4">If it cannot be confirmed</h2>{list(copy.ifUnavailable)}</div>
          <div><h2 className="text-2xl font-semibold mb-4">What it does not include</h2><p className="text-muted-foreground">{copy.notIncluded}</p></div>
          {hospitals.length > 0 && <div><h2 className="text-2xl font-semibold mb-4">Hospitals near {city}</h2>
            {list(hospitals.map(h => `${h.name}${h.proximity ? ` (${h.proximity} ${city})` : ""}`))}
            <p className="text-sm text-muted-foreground mt-3">Listed for planning only. PSW Direct is not affiliated with these hospitals.</p></div>}
        </section>
        <HomeCarePlanningFAQs faqs={copy.faqs} />
        {links.length > 0 && <section className="max-w-4xl mx-auto px-4 py-10"><h2 className="text-2xl font-semibold mb-4">Read next</h2>
          <ul className="grid sm:grid-cols-2 gap-3 text-primary">{links.map(link => <li key={link.to}><Link to={link.to} className="hover:underline">{link.label}</Link></li>)}</ul></section>}
      </main>
      <footer className="border-t border-border px-4 py-6 text-center text-sm text-muted-foreground"><Link to="/cities" className="text-primary hover:underline">Browse Ontario care pages</Link></footer>
    </div>
  </>;
}
