import Breadcrumbs from "@/components/seo/Breadcrumbs";
import type { ReactNode } from "react";
import { Helmet } from "react-helmet-async";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Phone, CheckCircle, Clock, Shield, Users, Heart, Stethoscope, ArrowRight, MapPin, Zap } from "lucide-react";
import logo from "@/assets/logo.png";
import { SITE_URL, OG_IMAGE, buildBreadcrumbList, getNearbyCities } from "@/lib/seoUtils";
import { buildFAQSchema } from "@/lib/seoShared";
import { BUSINESS_CONTACT } from "@/lib/contactConfig";
import SEOInternalLinks from "@/components/seo/SEOInternalLinks";
import CityInternalLinks from "@/components/seo/CityInternalLinks";
import TrustSignals from "@/components/seo/TrustSignals";
import LongFormSEOContent from "@/components/seo/LongFormSEOContent";
import { PopularCityLinks } from "@/components/seo/RelatedServiceLinks";
import {
  getIntro,
  getServices,
  getWhyChoose,
  getHowItWorks,
  getCtaCopy,
  getFaqs,
} from "@/lib/cityContentVariation";
import { SEO_CITIES, cityToSlug } from "@/lib/seoCityData";
import { isSitemapEligiblePath } from "@/lib/seoEligibilityManifest";
import CareNeedLinks from "@/components/seo/CareNeedLinks";
import { OFFICE_CONFIRM_NOTE } from "@/lib/officeConfirmedServices";

/** Static fallback neighborhoods/regions when no nearby cities are mapped */
const STATIC_NEARBY_FALLBACK = [
  "surrounding neighbourhoods",
  "nearby suburbs",
  "adjacent communities across the region",
];

/** Build a long-form, locally optimized intro paragraph (≥120 words) */
const buildLocalIntro = (city: string, nearby: string[]): string => {
  const variation = getIntro(city, nearby);
  const nearbyPhrase =
    nearby.length > 0
      ? `We also accept requests from nearby communities; exact-address coverage is checked for each request.`
      : `Whether you live in central ${city} or one of its surrounding neighbourhoods, you can request a vetted personal support worker; timing is confirmed when a caregiver accepts.`;
  return `${variation} Every personal support worker (PSW) on our platform is credential-verified, police-checked, and reviewed before being approved on the platform. ${nearbyPhrase} From a few hours of companionship to non-clinical dementia-related daily support, you submit a request; exact-address coverage and care suitability are checked, and the visit is confirmed only after a suitable caregiver accepts. Overnight or extended shifts can be requested; neither availability, a caregiver who stays awake nor continuous coverage is guaranteed. Home care is $40/hour in two-hour increments. Your total is shown before you submit, and customer support is available 24/7.`;
};

export interface HighConvertPageConfig {
  /** e.g. "Toronto" or "Ontario" or null for generic */
  city?: string;
  /** URL slug without leading slash */
  slug: string;
  /** Full <title> tag */
  title: string;
  /** Meta description */
  description: string;
  /** H1 headline */
  headline: string;
  /** Sub-headline below H1 */
  subheadline: string;
  /** robots directive — omit for default index */
  robots?: string;
  /** Extra breadcrumb items after Home */
  breadcrumbTrail: { name: string; url: string }[];
  /** Override FAQs */
  faqs?: { question: string; answer: string }[];
  /** Show city-specific content variations */
  cityVariant?: boolean;
  /** Optional rich long-form content rendered below the hero (for non-city pages that need more unique text to avoid soft-404). */
  extraContent?: ReactNode;
  /** The office must confirm this service: every booking button becomes a call to the office. */
  officeConfirmed?: boolean;
}

const defaultFaqs = (city?: string): { question: string; answer: string }[] => {
  const loc = city || "Ontario";
  return [
    {
      question: `How fast can I get home care in ${loc}?`,
      answer: `You can request a preferred time, including same day, but it is not guaranteed. Coverage, timing and a suitable caregiver are confirmed only after a caregiver accepts.`,
    },
    {
      question: "Do I need a contract?",
      answer: "No. PSW Direct is completely contract-free. Submit a request when you need care; cancellations are non-refundable.",
    },
    {
      question: "Can I book home care for a family member?",
      answer: "Yes. You can book care for a parent, spouse, or any loved one. Select \"Someone Else\" during booking and provide their details.",
    },
    {
      question: "Will my insurance or benefits pay for this?",
      answer: "Care is paid for privately. We cannot confirm coverage or repayment under any insurance or benefit plan, so ask your plan before you book.",
    },
    {
      question: `How much does home care cost in ${loc}?`,
      answer: `Home care is $40/hour in two-hour increments. Your total is shown before you submit.`,
    },
    {
      question: "Are your PSWs vetted?",
      answer: "Every PSW on our platform is credential-verified, police-checked, and reviewed before activation.",
    },
  ];
};

const services = [
  {
    icon: Heart,
    title: "Home Care",
    desc: "Non-clinical personal care, companionship, mobility help, bathing assistance, meal preparation and medication reminders at $40/hour in two-hour increments.",
  },
  {
    icon: Stethoscope,
    title: "Doctor Escort",
    desc: "Someone to go with a person to a medical appointment. Not currently offered for online booking; call the office to confirm availability.",
  },
  {
    icon: Users,
    title: "Hospital Discharge",
    desc: "Help on the day someone leaves hospital. Not currently offered for online booking; call the office to confirm availability.",
  },
];

const trustBullets = [
  "Fully vetted & police-checked PSWs",
  "Request Care Online",
  "Caregiver acceptance confirmed during booking",
  "Pay hourly — no contracts ever",
];

const officeTrustBullets = [
  "Non-clinical personal support",
  "Availability confirmed by the office",
  "Price confirmed before you agree",
  "No ambulance, nursing or medical transport",
];

const officeHowItWorks = [
  { step: "1", title: "Call the Office", desc: "Share the date, addresses and the help the person needs." },
  { step: "2", title: "Ask What Is Possible", desc: "The office tells you whether this is currently available and what it would cost." },
  { step: "3", title: "Wait for Confirmation", desc: "Keep another plan in place until a visit has been confirmed." },
];

const howItWorks = [
  { step: "1", title: "Submit a Request", desc: "Tell us what care you need, when, and your exact address." },
  { step: "2", title: "Coverage Checked", desc: "Exact-address coverage and care suitability are checked." },
  { step: "3", title: "Visit Confirmed", desc: "The visit is confirmed only after a suitable caregiver accepts." },
];

const HighConvertLandingPage = ({ config }: { config: HighConvertPageConfig }) => {
  const { city, slug, title, description, headline, subheadline, robots, breadcrumbTrail, faqs: customFaqs, extraContent, officeConfirmed } = config;
  const canonicalUrl = `${SITE_URL}/${slug}`;
  const loc = city || "Ontario";

  // City-aware dynamic content (deterministic per-city, varied across cities)
  const nearbyCities = city ? getNearbyCities(city) : [];
  const variedFaqs = city ? getFaqs(city) : [];
  const faqs = customFaqs || (city ? variedFaqs.concat(defaultFaqs(city).slice(0, 2)).slice(0, 6) : defaultFaqs(city));
  const dynamicServices = city ? getServices(city) : services;
  const dynamicHowItWorks = officeConfirmed ? officeHowItWorks : city ? getHowItWorks(city) : howItWorks;
  const dynamicWhyChoose = city ? getWhyChoose(city) : null;
  const dynamicCta = city ? getCtaCopy(city) : null;
  const localIntro = city ? buildLocalIntro(city, nearbyCities) : null;

  // Areas-we-serve: prefer mapped nearby cities, fall back to a curated regional set
  const nearbyLinks = (() => {
    if (city && nearbyCities.length > 0) {
      return nearbyCities
        .map((name) => {
          const slugMatch = SEO_CITIES.find((c) => c.label.toLowerCase() === name.toLowerCase());
          return slugMatch ? { name: slugMatch.label, slug: slugMatch.key } : null;
        })
        .filter((x): x is { name: string; slug: string } => x !== null && isSitemapEligiblePath(`/home-care-${x.slug}`));
    }
    return [];
  })();

  const callButton = (
    <Button asChild size="lg" className="text-lg px-8 py-6">
      <a href={BUSINESS_CONTACT.phoneTel}><Phone className="w-5 h-5 mr-2" /> Call {BUSINESS_CONTACT.phone}</a>
    </Button>
  );

  return (
    <>
      <Helmet>
        <title>{title}</title>
        <meta name="description" content={description} />
        {robots && <meta name="robots" content={robots} />}
        <link rel="canonical" href={canonicalUrl} />
        <meta property="og:title" content={title} />
        <meta property="og:description" content={description} />
        <meta property="og:url" content={canonicalUrl} />
        <meta property="og:type" content="website" />
        <meta property="og:image" content={OG_IMAGE} />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={title} />
        <meta name="twitter:description" content={description} />
        <meta name="twitter:image" content={OG_IMAGE} />
        <script type="application/ld+json">
          {JSON.stringify(buildBreadcrumbList([
            { name: "Home", url: SITE_URL },
            ...breadcrumbTrail.map((b) => ({ name: b.name, url: b.url.startsWith("http") ? b.url : `${SITE_URL}${b.url}` })),
          ]))}
        </script>
        <script type="application/ld+json">
          {JSON.stringify(buildFAQSchema(faqs))}
        </script>
        <script type="application/ld+json">
          {JSON.stringify({
            "@context": "https://schema.org",
            "@type": "HomeHealthService",
            name: `PSW Direct — Home Care${city ? ` in ${city}` : ""}`,
            description,
            url: canonicalUrl,
            telephone: BUSINESS_CONTACT.phoneInternational,
            priceRange: "$40/hour",
            serviceType: ["Home Care", "Personal Support Worker", "Senior Care"],
            areaServed: city
              ? [
                  { "@type": "City", name: city, containedInPlace: { "@type": "AdministrativeArea", name: "Ontario" } },
                  { "@type": "AdministrativeArea", name: "Ontario, Canada" },
                ]
              : [
                  { "@type": "City", name: "Toronto" },
                  { "@type": "City", name: "Mississauga" },
                  { "@type": "City", name: "Brampton" },
                  { "@type": "City", name: "Barrie" },
                  { "@type": "City", name: "Oshawa" },
                  { "@type": "City", name: "Hamilton" },
                  { "@type": "City", name: "Ottawa" },
                  { "@type": "City", name: "London" },
                  { "@type": "City", name: "Vaughan" },
                  { "@type": "City", name: "Markham" },
                  { "@type": "AdministrativeArea", name: "Ontario, Canada" },
                ],
          })}
        </script>
        {/* HomeCareService schema (in addition to HomeHealthService) for richer SERP eligibility */}
        <script type="application/ld+json">
          {JSON.stringify({
            "@context": "https://schema.org",
            "@type": "HomeCareService",
            name: "PSW Direct",
            description,
            url: canonicalUrl,
            telephone: BUSINESS_CONTACT.phoneInternational,
            priceRange: "$40/hour",
            serviceType: "Home Care",
            areaServed: city
              ? { "@type": "City", name: city, containedInPlace: { "@type": "AdministrativeArea", name: "Ontario" } }
              : { "@type": "AdministrativeArea", name: "Ontario, Canada" },
            provider: {
              "@type": "Organization",
              name: "PSW Direct",
              url: SITE_URL,
              logo: `${SITE_URL}/og-image.png`,
              telephone: BUSINESS_CONTACT.phoneInternational,
            },
          })}
        </script>
      </Helmet>

      <div className="min-h-screen bg-background pb-16 md:pb-0">
        {/* Trust Bar */}
        <div className="bg-primary text-primary-foreground py-2 text-center">
          <div className="max-w-4xl mx-auto px-4 flex flex-wrap items-center justify-center gap-x-6 gap-y-1 text-xs sm:text-sm font-medium">
            <span className="inline-flex items-center gap-1.5"><Shield className="w-3.5 h-3.5" /> Verified PSWs</span>
            <span className="inline-flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5" /> Exact-address coverage checked</span>
            <span className="inline-flex items-center gap-1.5"><CheckCircle className="w-3.5 h-3.5" /> No contracts</span>
            <span className="inline-flex items-center gap-1.5"><Clock className="w-3.5 h-3.5" /> Confirmed after caregiver acceptance</span>
            <span className="inline-flex items-center gap-1.5"><Zap className="w-3.5 h-3.5" /> {officeConfirmed ? "Call the office to confirm availability" : "Request care online or by phone"}</span>
          </div>
        </div>

        {/* Header */}
        <header className="sticky top-0 z-50 bg-background/95 backdrop-blur-sm border-b border-border">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between h-16 sm:h-20">
              <Link to="/" className="flex items-center gap-2 sm:gap-3">
                <img src={logo} alt="PSW Direct Logo" className="h-10 sm:h-12 w-auto" />
                <span className="text-sm font-semibold text-foreground tracking-wide hidden sm:inline">PSW Direct</span>
              </Link>
              <a href={BUSINESS_CONTACT.phoneTel} className="inline-flex items-center gap-2 text-foreground font-semibold hover:text-primary transition-colors">
                <Phone className="w-4 h-4" />
                <span className="sm:hidden">Call</span>
                <span className="hidden sm:inline">{BUSINESS_CONTACT.phone}</span>
              </a>
            </div>
          </div>
        </header>
        <Breadcrumbs items={[{ name: "Home", href: "/" }, { name: "Ontario", href: "/home-care-ontario" }, { name: config.headline, href: `/${config.slug}` }]} />

        {/* Hero */}
        <section className="px-4 py-12 md:py-20 max-w-4xl mx-auto text-center">
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold text-foreground mb-4 leading-tight">{headline}</h1>
          <p className="text-lg sm:text-xl text-muted-foreground leading-relaxed max-w-3xl mx-auto mb-8">{subheadline}</p>

          {officeConfirmed && <p className="font-semibold text-foreground max-w-2xl mx-auto mb-6">{OFFICE_CONFIRM_NOTE}</p>}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-10">
            {officeConfirmed ? (
              <Button asChild size="lg" className="text-base sm:text-lg px-6 sm:px-8 py-5 sm:py-6 w-full sm:w-auto">
                <a href={BUSINESS_CONTACT.phoneTel}><Phone className="w-5 h-5 mr-2" /> Call {BUSINESS_CONTACT.phone}</a>
              </Button>
            ) : (
              <Link to="/">
                <Button size="lg" className="text-base sm:text-lg px-6 sm:px-8 py-5 sm:py-6 w-full sm:w-auto">
                  Request Care
                </Button>
              </Link>
            )}
            <Link to={officeConfirmed ? "/home-care-services" : "/psw-hourly-rate"}>
              <Button size="lg" variant="outline" className="text-base sm:text-lg px-6 sm:px-8 py-5 sm:py-6 w-full sm:w-auto">
                {officeConfirmed ? "See Home Care Instead" : "See Pricing"}
              </Button>
            </Link>
          </div>

          {/* Trust bullets */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-xl mx-auto">
            {(officeConfirmed ? officeTrustBullets : trustBullets).map((b) => (
              <div key={b} className="flex items-center gap-2 text-sm text-muted-foreground">
                <CheckCircle className="w-4 h-4 text-primary shrink-0" />
                <span>{b}</span>
              </div>
            ))}
          </div>
        </section>

        {/* Local intro paragraph (≥120 words, varied per city) */}
        {localIntro && (
          <section className="px-4 py-10 md:py-14 max-w-4xl mx-auto">
            <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-4">
              Requesting Home Care &amp; Personal Support Workers in {city}
            </h2>
            <p className="text-base md:text-lg text-muted-foreground leading-relaxed">
              {localIntro}
            </p>
          </section>
        )}

        <LongFormSEOContent city={city} service={config.headline} />

        {extraContent && (
          <section className="px-4 py-10 md:py-14 max-w-4xl mx-auto">
            {extraContent}
          </section>
        )}

        <section className="bg-muted/50 px-4 py-12 md:py-16 border-y border-border">
          <div className="max-w-5xl mx-auto">
            <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-3 text-center">
              Home Care Services{city ? ` in ${city}` : " Across Ontario"}
            </h2>
            <p className="text-muted-foreground text-center mb-10 max-w-2xl mx-auto">
              Non-clinical help with daily personal care, meals and company at home. Each visit is confirmed only after a suitable caregiver accepts.
            </p>
            <div className="grid md:grid-cols-3 gap-6">
              {dynamicServices.map(({ icon: Icon, title: t, desc }) => (
                <div key={t} className="bg-card rounded-xl p-6 border border-border hover:shadow-md transition-shadow">
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                    <Icon className="w-5 h-5 text-primary" />
                  </div>
                  <h3 className="font-semibold text-foreground mb-2">{t}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section className="px-4 py-12 md:py-16">
          <div className="max-w-4xl mx-auto">
            <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-10 text-center">
              How It Works
            </h2>
            <div className="grid md:grid-cols-3 gap-8">
              {dynamicHowItWorks.map(({ step, title: t, desc }) => (
                <div key={step} className="text-center">
                  <div className="w-12 h-12 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-lg font-bold mx-auto mb-4">
                    {step}
                  </div>
                  <h3 className="font-semibold text-foreground mb-2">{t}</h3>
                  <p className="text-sm text-muted-foreground">{desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Mid-page CTA */}
        <section className="px-4 py-10 bg-primary/5">
          <div className="max-w-3xl mx-auto text-center">
            <h2 className="text-xl md:text-2xl font-bold text-foreground mb-3">{officeConfirmed ? "Ask the Office First" : dynamicCta?.heading || "Request Care Online"}</h2>
            <p className="text-muted-foreground mb-6">{officeConfirmed ? OFFICE_CONFIRM_NOTE : dynamicCta?.body || "Tell us what you need and we check address coverage and suitability; your visit is confirmed only after a suitable caregiver accepts."}</p>
            {officeConfirmed ? callButton : <Link to="/">
              <Button size="lg" className="text-lg px-8 py-6">
                Book Care Now <ArrowRight className="w-5 h-5 ml-2" />
              </Button>
            </Link>}
          </div>
        </section>

        {/* Why PSW Direct */}
        <section className="bg-muted/50 px-4 py-12 md:py-16 border-y border-border">
          <div className="max-w-4xl mx-auto">
            <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-8 text-center">
              Why Families Choose PSW Direct{city ? ` in ${city}` : ""}
            </h2>
            <div className="grid sm:grid-cols-2 gap-4">
              {(dynamicWhyChoose
                ? dynamicWhyChoose.map((w, i) => ({
                    icon: [Shield, Clock, MapPin, ArrowRight][i % 4],
                    title: w.title,
                    text: w.desc,
                  }))
                : [
                    { icon: Shield, title: "Verified PSWs", text: `Every PSW serving ${loc} is credential-verified and police-checked` },
                    { icon: Clock, title: "Request-Based Scheduling", text: "Request a visit; timing is confirmed when a caregiver accepts" },
                    { icon: MapPin, title: "Local Coverage", text: `Exact-address coverage in ${loc} is checked for each request` },
                    { icon: ArrowRight, title: "No Contracts", text: "No contracts; cancellations are non-refundable" },
                  ]
              ).map(({ icon: Icon, title: wt, text }) => (
                <div key={wt} className="flex items-start gap-3 bg-card rounded-lg p-4 border border-border">
                  <Icon className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-semibold text-foreground mb-1">{wt}</p>
                    <p className="text-sm text-muted-foreground">{text}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section className="px-4 py-12 md:py-16">
          <div className="max-w-3xl mx-auto">
            <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-8 text-center">
              Frequently Asked Questions
            </h2>
            <div className="space-y-4">
              {faqs.map((f, i) => (
                <details key={i} className="bg-card rounded-xl border border-border group">
                  <summary className="cursor-pointer p-5 font-semibold text-foreground list-none flex items-center justify-between">
                    {f.question}
                    <ArrowRight className="w-4 h-4 text-muted-foreground transition-transform group-open:rotate-90 shrink-0 ml-2" />
                  </summary>
                  <p className="px-5 pb-5 text-sm text-muted-foreground leading-relaxed">{f.answer}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* Areas We Serve — prefer mapped nearby cities, fall back to Ontario-wide */}
        <section className="px-4 py-12 md:py-16">
          <div className="max-w-5xl mx-auto">
            <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-3 text-center">
              {nearbyLinks.length > 0 ? `Areas We Serve Near ${city}` : "Areas We Serve Across Ontario"}
            </h2>
            <p className="text-muted-foreground text-center mb-8 max-w-2xl mx-auto">
              {nearbyLinks.length > 0
                ? `Requests are also accepted from communities surrounding ${city}; exact-address coverage is checked for each request.`
                : "Requests are accepted across Ontario; exact-address coverage is checked for each request."}
            </p>
            <div className="flex flex-wrap justify-center gap-2">
              {(nearbyLinks.length > 0
                ? nearbyLinks
                : [
                    { name: "Toronto", slug: "toronto" },
                    { name: "Mississauga", slug: "mississauga" },
                    { name: "Brampton", slug: "brampton" },
                    { name: "Hamilton", slug: "hamilton" },
                    { name: "Ottawa", slug: "ottawa" },
                    { name: "London", slug: "london" },
                    { name: "Barrie", slug: "barrie" },
                    { name: "Oshawa", slug: "oshawa" },
                    { name: "Vaughan", slug: "vaughan" },
                    { name: "Markham", slug: "markham" },
                    { name: "Kitchener", slug: "kitchener" },
                    { name: "Windsor", slug: "windsor" },
                    { name: "Kingston", slug: "kingston" },
                    { name: "Sudbury", slug: "sudbury" },
                    { name: "Niagara Falls", slug: "niagara-falls" },
                    { name: "Richmond Hill", slug: "richmond-hill" },
                    { name: "Burlington", slug: "burlington" },
                    { name: "Oakville", slug: "oakville" },
                    { name: "Whitby", slug: "whitby" },
                    { name: "Ajax", slug: "ajax" },
                  ]
              ).map((c) => (
                <Link
                  key={c.slug}
                  to={`/home-care-${c.slug}`}
                  className="text-sm px-3 py-1.5 rounded-full border border-border bg-card hover:bg-primary/10 hover:text-primary transition-colors text-foreground"
                >
                  {c.name}
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* Help by situation: open pages only */}
        <div className="bg-muted/50 px-4 py-12 md:py-16 border-y border-border"><div className="max-w-4xl mx-auto">
          <CareNeedLinks heading={city ? `Find the right kind of help in ${city}` : "Find help by situation"} cityKey={city ? cityToSlug(city) : undefined} cityName={city} excludePath={`/${slug}`} />
        </div></div>

        {/* Bottom CTA */}
        <section className="px-4 py-12 md:py-16 bg-secondary text-secondary-foreground">
          <div className="max-w-3xl mx-auto text-center">
            <h2 className="text-2xl md:text-3xl font-bold mb-4">
              {officeConfirmed ? "Questions About This Service?" : `Ready to Request Home Care${city ? ` in ${city}` : ""}?`}
            </h2>
            <p className="opacity-80 mb-8 max-w-xl mx-auto">
              {officeConfirmed ? "Customer support is available 24/7 by phone. Do not rely on a visit until it has been confirmed." : "Submit a request online or by phone; the visit is confirmed only after a suitable caregiver accepts. Customer support is available 24/7."}
            </p>
            {officeConfirmed ? callButton : <Link to="/">
              <Button size="lg" className="text-lg px-8 py-6">
                Request a PSW Now <ArrowRight className="w-5 h-5 ml-2" />
              </Button>
            </Link>}
          </div>
        </section>

        {/* Internal links */}
        <section className="px-4 py-10 max-w-4xl mx-auto">
        <TrustSignals service={config.headline} />
          <CityInternalLinks />
          <SEOInternalLinks />
        </section>

        {/* Popular Ontario cities — city-hub back-links from every service hub */}
        {!config.city && (
          <PopularCityLinks serviceLabel={config.headline.split(" in ")[0] || "Home Care"} />
        )}


        {/* Footer */}
        <footer className="bg-secondary text-secondary-foreground py-8 px-4 border-t border-border/20">
          <div className="max-w-4xl mx-auto text-center">
            <div className="flex items-center justify-center gap-3 mb-4">
              <img src={logo} alt="PSW Direct Logo" className="h-8 w-auto" />
              <span className="font-semibold">PSW Direct</span>
            </div>
            <p className="text-sm opacity-80 mb-2">Accepting requests across Ontario, including Toronto, Barrie, Oshawa, Mississauga, Hamilton and Brampton; exact-address coverage is checked.</p>
            <p className="text-xs opacity-60">© {new Date().getFullYear()} PSW Direct. All Rights Reserved. | PHIPA Compliant</p>
          </div>
        </footer>

        {/* Sticky CTA — mobile full-width, desktop compact bottom-right */}
        <div className="fixed bottom-0 left-0 right-0 z-50 md:hidden bg-background/95 backdrop-blur-sm border-t border-border p-3">
          {officeConfirmed ? <Button asChild className="w-full py-5 text-base font-semibold">
            <a href={BUSINESS_CONTACT.phoneTel}><Phone className="w-4 h-4 mr-2" /> Call {BUSINESS_CONTACT.phone}</a>
          </Button> : <Link to="/" className="block">
            <Button className="w-full py-5 text-base font-semibold">
              Book Care Now <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </Link>}
        </div>
        <div className="fixed bottom-6 right-6 z-50 hidden md:block">
          {officeConfirmed ? callButton : <Link to="/">
            <Button size="lg" className="shadow-lg text-base px-6 py-5 rounded-full">
              Book Care Now <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </Link>}
        </div>
      </div>
    </>
  );
};

export default HighConvertLandingPage;
