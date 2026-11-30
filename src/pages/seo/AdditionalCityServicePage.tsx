import { seoStartingRate } from "@/lib/seoDisplayPricing";
import Breadcrumbs from "@/components/seo/Breadcrumbs";
import { Helmet } from "react-helmet-async";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Phone, MapPin, CheckCircle, Clock, Shield, ArrowRight } from "lucide-react";
import logo from "@/assets/logo.png";
import { SITE_URL, OG_IMAGE, buildBreadcrumbList, buildProfessionalService } from "@/lib/seoUtils";
import { buildFAQSchema } from "@/lib/seoShared";
import { getNearbyCities } from "@/lib/seoCityData";
import { BUSINESS_CONTACT } from "@/lib/contactConfig";
import SEOInternalLinks from "@/components/seo/SEOInternalLinks";
import CityInternalLinks from "@/components/seo/CityInternalLinks";
import TrustSignals from "@/components/seo/TrustSignals";
import ServingYourArea from "@/components/seo/ServingYourArea";
import InlineLinkParagraph from "@/components/seo/InlineLinkParagraph";
import LocalAuthorityContent from "@/components/seo/LocalAuthorityContent";
import RelatedServiceLinks from "@/components/seo/RelatedServiceLinks";

interface Props {
  city: string;
  service: string;
  serviceLabel: string;
  slug: string;
}

const serviceContent: Record<string, {
  heroDesc: string;
  sections: string[];
  faqs: { question: string; answer: string }[];
}> = {
  "emergency-home-care": {
    heroDesc: "Need urgent home care? PSW Direct provides emergency personal support workers Caregiver acceptance confirmed during booking. No contracts.",
    sections: [
      "Emergency home care covers urgent situations such as unexpected hospital discharges, sudden caregiver unavailability, family emergencies, or worsening health conditions where a family needs non-clinical help at short notice. Timing is confirmed only when a caregiver accepts.",
      "PSW Direct's emergency home care includes personal care, mobility assistance, medication reminders, overnight supervision, and companionship. Timing is not guaranteed and is confirmed when a caregiver accepts.",
    ],
    faqs: [
      { question: "How quickly can I get emergency home care?", answer: "Short-notice requests can be submitted online, but same-day care is not guaranteed. A visit is confirmed only when a suitable caregiver accepts. For a medical emergency, call 911." },
      { question: "What counts as emergency home care?", answer: "Emergency home care includes urgent situations like sudden hospital discharge, caregiver no-shows, falls, or changing needs where a family wants non-clinical help at short notice. For a medical emergency, call 911." },
    ],
  },
  "on-demand-home-care": {
    heroDesc: "Request home care at the time you need it. Request a vetted personal support worker at your preferred time or schedule in advance — coverage, timing and a suitable caregiver are confirmed only after a caregiver accepts. No contracts required.",
    sections: [
      "Request-based home care gives families the flexibility to book care exactly when they need it — whether it's a few hours of respite, a short-notice request, or ongoing support without a long-term commitment.",
      "All PSWs are vetted with verified credentials, police checks, and government ID. Book by the hour and pay only for the care you use.",
    ],
    faqs: [
      { question: "What is request-based home care?", answer: "Request-based home care lets you request a vetted personal support worker whenever you need one — by the hour, at your preferred time or scheduled in advance. Short-notice requests are not guaranteed. No contracts." },
      { question: "How much does request-based care cost?", answer: "Home care is $40/hour in 2-hour increments. Requests marked ASAP may include a rush surcharge; the full total and taxes are shown before you submit." },
    ],
  },
  "hospital-discharge": {
    heroDesc: "Ensure a safe transition home after hospital discharge. PSW Direct provides vetted caregivers for post-hospital care, mobility support, and recovery assistance.",
    sections: [
      "Hospital discharge care helps patients transition safely from hospital to home. Our PSWs assist with mobility, personal care, medication reminders, meal preparation, and monitoring recovery progress.",
      "Many families are caught off-guard by early hospital discharges. Same-day care is not guaranteed; a visit is confirmed only when a suitable caregiver accepts the request.",
    ],
    faqs: [
      { question: "What does hospital discharge care include?", answer: "Hospital discharge care includes mobility assistance, personal care, medication reminders, meal preparation, fall prevention, and monitoring recovery — all in the comfort of home." },
      { question: "Can I book discharge care the same day?", answer: "Same-day care is not guaranteed; a visit is confirmed only when a suitable caregiver accepts the request." },
    ],
  },
  "hospital-discharge-care": {
    heroDesc: "Ensure a safe transition home after hospital discharge. PSW Direct provides vetted caregivers for post-hospital care, mobility support, and recovery assistance.",
    sections: [
      "Hospital discharge care helps patients transition safely from hospital to home. Our PSWs assist with mobility, personal care, medication reminders, meal preparation, and monitoring recovery progress.",
      "Many families are caught off-guard by early hospital discharges. Same-day care is not guaranteed; a visit is confirmed only when a suitable caregiver accepts the request.",
    ],
    faqs: [
      { question: "What does hospital discharge care include?", answer: "Hospital discharge care includes mobility assistance, personal care, medication reminders, meal preparation, fall prevention, and monitoring recovery — all in the comfort of home." },
      { question: "Can I book discharge care the same day?", answer: "Same-day care is not guaranteed; a visit is confirmed only when a suitable caregiver accepts the request." },
    ],
  },
  "doctor-escort": {
    heroDesc: "Need someone to accompany your loved one to a medical appointment? PSW Direct provides trained PSWs for doctor visit escorts, hospital trips, and specialist appointments.",
    sections: [
      "Doctor escort services ensure seniors and individuals with mobility challenges get to medical appointments safely. Our PSWs provide door-to-door assistance, wait with patients, and help communicate with healthcare providers.",
      "Services include transportation coordination, wheelchair and walker assistance, appointment note-taking, pharmacy stops, and safe return home after the visit.",
    ],
    faqs: [
      { question: "What does a doctor escort service include?", answer: "A PSW accompanies your loved one to their appointment, assists with mobility, helps communicate with the doctor, picks up prescriptions, and ensures safe return home." },
      { question: "Do I need to provide transportation?", answer: "The PSW can accompany your loved one in their own vehicle, your family's vehicle, or via taxi/ride service. Some PSWs have their own transportation available." },
    ],
  },
  "in-home-care-services": {
    heroDesc: "Comprehensive in-home care services from vetted personal support workers. Personal care, companionship, meal prep, mobility support, and more — all in the comfort of home.",
    sections: [
      "In-home care services allow your loved one to receive professional support while staying in their own home. PSW Direct offers a full range of services including personal care, companionship, household support, and specialized care for conditions like dementia.",
      "Our in-home care is flexible — book by the hour, choose your schedule, and adjust as needs change. No contracts, no minimum commitments, and transparent pricing from $40/hr.",
    ],
    faqs: [
      { question: "What in-home care services are available?", answer: "Services include personal care (bathing, dressing), companionship, meal preparation, medication reminders, mobility assistance, doctor escorts, overnight care, and dementia support." },
      { question: "How is in-home care different from a nursing home?", answer: "In-home care provides one-on-one attention in familiar surroundings at a fraction of the cost. Your loved one maintains their independence and routine." },
    ],
  },
  "psw-services-in": {
    heroDesc: "Find qualified personal support worker services in your area. Vetted PSWs for personal care, companionship, mobility support, and specialized care needs.",
    sections: [
      "PSW services cover a wide range of in-home support including personal care, companionship, meal preparation, medication reminders, mobility assistance, and specialized care for dementia and post-surgery recovery.",
      "All PSW Direct caregivers are credential-verified with police background checks, government ID verification, and valid PSW certificates. Book online with transparent pricing starting at $40/hr.",
    ],
    faqs: [
      { question: "What PSW services are available?", answer: "PSW Direct offers personal care, companionship, mobility support, doctor escorts, overnight care, dementia care, post-surgery support, and hospital discharge care." },
      { question: "How do I book PSW services?", answer: "Visit pswdirect.ca, enter your location, select your service type and schedule, and submit a request online; the visit is confirmed only after a suitable caregiver accepts. A vetted PSW will be matched to your area." },
    ],
  },
  "home-care-in": {
    heroDesc: "Professional home care services from vetted personal support workers. Book online with no contracts and transparent pricing starting at $40/hr.",
    sections: [
      "Home care services help your loved one maintain independence and quality of life in the comfort of their own home. PSW Direct provides vetted caregivers for personal care, companionship, meal preparation, and more.",
      "Whether you need a few hours of support or full-day care, PSW Direct offers flexible scheduling with no contracts and no minimum commitments. Request your preferred time online; coverage, timing and a suitable caregiver are confirmed only after a caregiver accepts.",
    ],
    faqs: [
      { question: "What does home care include?", answer: "Home care includes personal care (bathing, dressing), companionship, meal preparation, medication reminders, mobility assistance, light housekeeping, and specialized care." },
      { question: "How much does home care cost?", answer: "Home care through PSW Direct starts at $40/hr — significantly less than traditional agencies. No contracts, no hidden fees." },
    ],
  },
  "private-home-care-in": {
    heroDesc: "Private home care without the agency markup. PSW Direct connects you directly with vetted personal support workers for affordable, contract-free home care.",
    sections: [
      "Private home care eliminates the agency middleman, giving you direct access to qualified caregivers at transparent rates. PSW Direct's PSWs are individually vetted with credential verification and police checks.",
      "Services include personal care, companionship, meal preparation, medication reminders, mobility support, doctor escorts, and specialized care for dementia and post-surgery recovery.",
    ],
    faqs: [
      { question: "What is private home care?", answer: "Private home care means hiring a caregiver directly rather than through a traditional agency. PSW Direct facilitates this connection with vetted PSWs at $40/hr." },
      { question: "Is private home care safe?", answer: "Yes. PSW Direct verifies every PSW's credentials, government ID, and police background check. GPS tracking is active during every shift for additional safety." },
    ],
  },
};

const AdditionalCityServicePage = ({ city, service, serviceLabel, slug }: Props) => {
  const canonicalUrl = `${SITE_URL}/${slug}`;
  const content = serviceContent[service] || serviceContent["in-home-care-services"]!;
  const nearby = getNearbyCities(city).slice(0, 5);
  const title = `${serviceLabel} in ${city} | PSW Direct`;
  const rate = seoStartingRate(service);
  const description = `${serviceLabel} in ${city}, Ontario. Vetted personal support workers. Book online from $${rate}/hr — no contracts.`;

  const faqs = content.faqs.map((f) => ({
    question: f.question.replace(/your area/g, city),
    answer: f.answer,
  }));

  return (
    <>
      <Helmet>
        <title>{title}</title>
        <meta name="description" content={description} />
        <link rel="canonical" href={canonicalUrl} />
        <meta property="og:title" content={title} />
        <meta property="og:description" content={description} />
        <meta property="og:url" content={canonicalUrl} />
        <meta property="og:type" content="website" />
        <meta property="og:image" content={OG_IMAGE} />
        <script type="application/ld+json">
          {JSON.stringify(buildBreadcrumbList([
            { name: "Home", url: SITE_URL },
            { name: "Home Care Ontario", url: `${SITE_URL}/home-care-ontario` },
            { name: `${serviceLabel} in ${city}`, url: canonicalUrl },
          ]))}
        </script>
        <script type="application/ld+json">
          {JSON.stringify({
            "@context": "https://schema.org",
            "@type": "MedicalBusiness",
            name: "PSW Direct",
            description: `${serviceLabel} in ${city}, Ontario`,
            url: SITE_URL,
            telephone: BUSINESS_CONTACT.phoneInternational,
            priceRange: "$40-$50",
            areaServed: { "@type": "City", name: city, containedInPlace: { "@type": "AdministrativeArea", name: "Ontario" } },
            serviceType: [serviceLabel, "Home Care", "Personal Support Worker"],
            availableChannel: { "@type": "ServiceChannel", serviceUrl: `${SITE_URL}`, serviceType: "Online booking" },
            offers: { "@type": "Offer", priceCurrency: "CAD", price: String(seoStartingRate(service)), priceSpecification: { "@type": "UnitPriceSpecification", unitText: "hour" } },
          })}
        </script>
        <script type="application/ld+json">
          {JSON.stringify(buildFAQSchema(faqs))}
        </script>
      </Helmet>

      <div className="min-h-screen bg-background">
        <header className="sticky top-0 z-50 bg-background/95 backdrop-blur-sm border-b border-border">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between h-20">
              <Link to="/" className="flex items-center gap-3">
                <img src={logo} alt="PSW Direct Logo" className="h-12 w-auto" />
                <span className="text-sm font-semibold text-foreground tracking-wide">PSW Direct</span>
              </Link>
              <a href={`tel:${BUSINESS_CONTACT.phoneRaw}`} className="inline-flex items-center gap-2 text-foreground font-semibold hover:text-primary transition-colors">
                <Phone className="w-4 h-4" />
                <span className="hidden sm:inline">{BUSINESS_CONTACT.phone}</span>
              </a>
            </div>
          </div>
        </header>
        <Breadcrumbs city={city} service={{ name: serviceLabel, href: `/${slug}` }} />

        {/* Hero */}
        <section className="px-4 py-12 md:py-20 max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 bg-primary/10 text-primary rounded-full px-4 py-2 text-sm font-medium mb-6">
            <MapPin className="w-4 h-4" />
            {city}, Ontario
          </div>
          <h1 className="text-3xl md:text-5xl font-bold text-foreground mb-6 leading-tight">
            {serviceLabel} in {city}
          </h1>
          <p className="text-lg text-muted-foreground leading-relaxed max-w-3xl mx-auto mb-8">
            {content.heroDesc}
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <a href="https://pswdirect.ca/">
              <Button size="lg" className="text-lg px-8 py-6 w-full sm:w-auto">
                Request Home Care Online — No Contracts
              </Button>
            </a>
            <a href={`tel:${BUSINESS_CONTACT.phoneRaw}`}>
              <Button variant="outline" size="lg" className="text-lg px-8 py-6 w-full sm:w-auto">
                <Phone className="w-5 h-5 mr-2" /> Call Now
              </Button>
            </a>
          </div>
        </section>

        {/* Trust signals */}
        <section className="bg-muted/50 px-4 py-10 border-y border-border">
          <div className="max-w-4xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
            <div>
              <p className="text-primary text-2xl font-bold">${rate}/hr</p>
              <p className="text-xs text-muted-foreground mt-1">Starting rate</p>
            </div>
            <div>
              <p className="text-primary text-2xl font-bold">By request</p>
              <p className="text-xs text-muted-foreground mt-1">Availability</p>
            </div>
            <div>
              <p className="text-primary text-2xl font-bold">Vetted</p>
              <p className="text-xs text-muted-foreground mt-1">Background checked</p>
            </div>
            <div>
              <p className="text-primary text-2xl font-bold">No Contract</p>
              <p className="text-xs text-muted-foreground mt-1">Cancellations are non-refundable</p>
            </div>
          </div>
        </section>

        {/* Content sections */}
        <section className="px-4 py-12 max-w-4xl mx-auto">
          <h2 className="text-2xl font-bold text-foreground mb-4">
            What is {serviceLabel} in {city}?
          </h2>
          {content.sections.map((text, i) => (
            <p key={i} className="text-muted-foreground leading-relaxed mb-4">{text}</p>
          ))}

          <h2 className="text-2xl font-bold text-foreground mt-10 mb-4">
            Why Choose PSW Direct in {city}
          </h2>
          <ul className="space-y-3">
            {[
              "Vetted PSWs with verified credentials and police checks",
              `Address coverage confirmed during booking in ${city}`,
              `Transparent pricing from $${rate}/hr — no agency markup`,
              "No contracts, no minimum commitments",
              "GPS tracking and care documentation on every shift",
              "Request Care Online",
              "Request-based booking — confirmed when a caregiver accepts",
              "Available across 50+ Ontario communities",
            ].map((item, i) => (
              <li key={i} className="flex items-start gap-3">
                <CheckCircle className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                <span className="text-muted-foreground">{item}</span>
              </li>
            ))}
          </ul>
        </section>

        {/* How Our Home Care Works */}
        <section className="bg-muted/50 px-4 py-12 border-y border-border">
          <div className="max-w-4xl mx-auto">
            <h2 className="text-2xl font-bold text-foreground mb-8 text-center">
              How Our Home Care Works
            </h2>
            <div className="grid md:grid-cols-3 gap-8">
              {[
                { step: "1", title: "Book Online", desc: `Visit pswdirect.ca and tell us what care you need in ${city}. Select your service type, date, and time then submit your request online.` },
                { step: "2", title: "Caregiver Acceptance", desc: `A vetted personal support worker in the ${city} area accepts your request. You can view their profile, credentials, and experience.` },
                { step: "3", title: "Visit Confirmed", desc: "The visit is confirmed only after a suitable caregiver accepts. GPS tracking is active during every shift, and a care sheet is documented after each visit." },
              ].map(({ step, title: t, desc }) => (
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

        {/* FAQs */}
        <section className="bg-muted/50 px-4 py-12 border-y border-border">
          <div className="max-w-4xl mx-auto">
            <h2 className="text-2xl font-bold text-foreground mb-6 text-center">
              Frequently Asked Questions
            </h2>
            <div className="space-y-6">
              {faqs.map((faq, i) => (
                <div key={i}>
                  <h3 className="font-semibold text-foreground mb-2">{faq.question}</h3>
                  <p className="text-muted-foreground text-sm leading-relaxed">{faq.answer}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Nearby areas */}
        {nearby.length > 0 && (
          <section className="px-4 py-12 max-w-4xl mx-auto">
            <h2 className="text-2xl font-bold text-foreground mb-4 text-center">
              Areas We Serve Near {city}
            </h2>
            <p className="text-muted-foreground text-center mb-6">
              Looking for {serviceLabel.toLowerCase()} in nearby areas? We also serve {nearby.join(", ")}, and surrounding regions.
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              {nearby.map((n) => {
                const nSlug = n.toLowerCase().replace(/[^a-z0-9]+/g, "-");
                return (
                  <Link key={n} to={`/home-care-${nSlug}`} className="bg-card rounded-lg px-4 py-2 border border-border hover:border-primary text-sm font-medium text-foreground transition-colors">
                    Home Care in {n}
                  </Link>
                );
              })}
            </div>
          </section>
        )}

        {/* Bottom CTA */}
        <section className="px-4 py-12 max-w-3xl mx-auto text-center">
          <h2 className="text-2xl font-bold text-foreground mb-4">
            Book {serviceLabel} in {city} Today
          </h2>
          <p className="text-muted-foreground mb-8">
            Request care online. No contracts; visits are confirmed only after a suitable caregiver accepts.
          </p>
          <a href="https://pswdirect.ca/">
            <Button size="lg" className="text-lg px-8 py-6">
              Book Home Care Now <ArrowRight className="w-5 h-5 ml-2" />
            </Button>
          </a>
        </section>

        <LocalAuthorityContent
          city={city}
          service={service}
          serviceLabel={serviceLabel}
          canonicalUrl={canonicalUrl}
        />

        <RelatedServiceLinks
          city={city}
          currentServiceKey={service}
          currentServiceLabel={serviceLabel}
        />

        <ServingYourArea city={city} />
        <InlineLinkParagraph city={city} service={serviceLabel} />
        <TrustSignals city={city} service={serviceLabel} />
        <CityInternalLinks city={city} />
        <SEOInternalLinks compact />

        <footer className="bg-secondary text-secondary-foreground py-8 px-4">
          <div className="max-w-4xl mx-auto text-center">
            <div className="flex items-center justify-center gap-3 mb-4">
              <img src={logo} alt="PSW Direct Logo" className="h-8 w-auto" />
              <span className="font-semibold">PSW Direct</span>
            </div>
            <p className="text-sm opacity-80 mb-2">{serviceLabel} in {city}, Ontario</p>
            <p className="text-xs opacity-60">© {new Date().getFullYear()} PSW Direct. All Rights Reserved. | PHIPA Compliant</p>
          </div>
        </footer>
      </div>
    </>
  );
};

export default AdditionalCityServicePage;
