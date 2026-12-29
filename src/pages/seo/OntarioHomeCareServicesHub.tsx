import { DIRECTORY_SERVICES, openCities } from "@/lib/careIntents";
import CareNeedLinks from "@/components/seo/CareNeedLinks";
import { Helmet } from "react-helmet-async";
import { Link } from "react-router-dom";
import { Phone, Home } from "lucide-react";
import logo from "@/assets/logo.png";
import { SITE_URL, OG_IMAGE, buildBreadcrumbList } from "@/lib/seoUtils";
import { SEO_CITIES } from "@/lib/seoCityData";
import SEOInternalLinks from "@/components/seo/SEOInternalLinks";

const canonicalUrl = `${SITE_URL}/ontario-home-care-services`;
const title = "Ontario Home Care Services | All Cities & Services | PSW Direct";
const description = "Browse Ontario home care by need or city: senior care, dementia, respite, after hospital and companionship. $40/hour in 2-hour increments.";

const topCities = SEO_CITIES.slice(0, 20);

const OntarioHomeCareServicesHub = () => (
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
          { name: "Ontario Home Care Services", url: canonicalUrl },
        ]))}
      </script>
      <script type="application/ld+json">
        {JSON.stringify({
          "@context": "https://schema.org",
          "@type": "CollectionPage",
          name: title,
          description,
          url: canonicalUrl,
          publisher: { "@type": "Organization", name: "PSW Direct", url: SITE_URL },
        })}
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
            <a href="tel:2492884787" className="inline-flex items-center gap-2 text-foreground font-semibold hover:text-primary transition-colors">
              <Phone className="w-4 h-4" />
              <span className="hidden sm:inline">(249) 288-4787</span>
            </a>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="px-4 py-12 md:py-16 max-w-5xl mx-auto text-center">
        <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-6">
          Ontario Home Care Services Directory
        </h1>
        <p className="text-lg text-muted-foreground leading-relaxed max-w-3xl mx-auto">
          Browse home care by situation, need or city. Home care is $40/hour, booked in 2-hour increments.
          Coverage for your exact address is confirmed when a caregiver accepts.
        </p>
      </section>

      {/* City Pages */}
      <section className="bg-muted/50 px-4 py-12 border-y border-border">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-2xl font-bold text-foreground mb-6 text-center">Home Care by City</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
            {openCities("home-care", SEO_CITIES).map((city) => (
              <Link key={city.key} to={`/home-care-${city.key}`} className="bg-card rounded-lg p-3 text-center border border-border hover:border-primary hover:shadow-md transition-all text-sm font-medium text-foreground">
                {city.label}
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="px-4 py-12 max-w-5xl mx-auto"><CareNeedLinks heading="Find help by situation" /></section>

      {/* Needs by city */}
      <section className="bg-muted/50 px-4 py-12 border-y border-border">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-2xl font-bold text-foreground mb-6 text-center">Home Care by Need and City</h2>
          <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-6">
            {DIRECTORY_SERVICES.map(({ key, label }) => (
              <div key={key}>
                <h3 className="font-semibold text-foreground mb-3">{label}</h3>
                <div className="flex flex-wrap gap-2">
                  {openCities(key, topCities).slice(0, 8).map((city) => (
                    <Link key={city.key} to={`/${key}-${city.key}`} className="text-primary hover:underline text-xs">{city.label}</Link>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Quick Links */}
      <section className="bg-muted/50 px-4 py-8 border-y border-border">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-lg font-bold text-foreground mb-4">Quick Links</h2>
          <div className="flex flex-wrap justify-center gap-4">
            <Link to="/home-care-ontario" className="text-primary hover:underline text-sm">Home Care Ontario</Link>
            <Link to="/home-care-cost-ontario" className="text-primary hover:underline text-sm">Home Care Costs</Link>
            <Link to="/private-home-care-ontario" className="text-primary hover:underline text-sm">Private Home Care</Link>
            <Link to="/psw-directory" className="text-primary hover:underline text-sm">PSW Directory</Link>
            <Link to="/cities" className="text-primary hover:underline text-sm">All Cities</Link>
            <Link to="/languages" className="text-primary hover:underline text-sm">Languages</Link>
            <Link to="/coverage" className="text-primary hover:underline text-sm">Coverage Map</Link>
            <Link to="/home-care-ontario-map" className="text-primary hover:underline text-sm">Interactive Map</Link>
            <Link to="/guides" className="text-primary hover:underline text-sm">Care Guides</Link>
            <Link to="/same-day-home-care" className="text-primary hover:underline text-sm">Same-Day Care</Link>
            <Link to="/caregiver-near-me" className="text-primary hover:underline text-sm">Caregiver Near Me</Link>
            <Link to="/care-for-seniors-living-alone" className="text-primary hover:underline text-sm">Care for a Parent Living Alone</Link>
            <Link to="/care-after-a-fall" className="text-primary hover:underline text-sm">Care After a Fall</Link>
          </div>
        </div>
      </section>

      <SEOInternalLinks compact />

      <footer className="bg-secondary text-secondary-foreground py-8 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <div className="flex items-center justify-center gap-3 mb-4">
            <img src={logo} alt="PSW Direct Logo" className="h-8 w-auto" />
            <span className="font-semibold">PSW Direct</span>
          </div>
          <p className="text-sm opacity-80 mb-2">Taking home-care requests in Ontario.</p>
          <p className="text-xs opacity-60">© {new Date().getFullYear()} PSW Direct. All Rights Reserved. | PHIPA Compliant</p>
        </div>
      </footer>
    </div>
  </>
);

export default OntarioHomeCareServicesHub;
