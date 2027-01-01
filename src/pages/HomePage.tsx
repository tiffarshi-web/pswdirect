import { useState, useEffect } from "react";
import { Helmet } from "react-helmet-async";
import { GuestBookingFlow } from "@/components/client/GuestBookingFlow";
import { PriceEstimatorModal } from "@/components/client/PriceEstimatorModal";
import { useNavigate, Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Shield, Clock, Heart, Users, UserCircle, Menu, X, Phone, DollarSign, Star } from "lucide-react";
import { useSupabaseAuth } from "@/hooks/useSupabaseAuth";
import { fetchOfficeNumber, DEFAULT_OFFICE_NUMBER } from "@/lib/messageTemplates";
import { SITE_URL, OG_IMAGE } from "@/lib/seoUtils";
import SEOInternalLinks from "@/components/seo/SEOInternalLinks";
import { BUSINESS_CONTACT } from "@/lib/contactConfig";
import { isSitemapEligiblePath } from "@/lib/seoEligibilityManifest";

import logo from "@/assets/logo.png";
const HomePage = () => {
  const {
    isAuthenticated,
    user
  } = useSupabaseAuth();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [officeNumber, setOfficeNumber] = useState(DEFAULT_OFFICE_NUMBER);
  const [estimatorOpen, setEstimatorOpen] = useState(false);

  // Fetch office number from database
  useEffect(() => {
    fetchOfficeNumber().then(setOfficeNumber);
  }, []);

  // If logged in as client, pass their info
  const clientInfo = isAuthenticated && user ? {
    name: user.email?.split("@")[0] || "",
    email: user.email || "",
    phone: ""
  } : null;
  const handleBack = () => {
    if (isAuthenticated) {
      navigate("/client");
    }
  };
  const handleClientPortalClick = () => {
    if (isAuthenticated) {
      navigate("/client");
    } else {
      navigate("/client-login");
    }
  };
  const scrollToAbout = () => {
    const aboutSection = document.getElementById("about-us");
    if (aboutSection) {
      aboutSection.scrollIntoView({
        behavior: "smooth"
      });
    }
    setMobileMenuOpen(false);
  };
  const scrollToBooking = () => {
    window.scrollTo({
      top: 0,
      behavior: "smooth"
    });
    setMobileMenuOpen(false);
  };
  const homeCareServiceSchema = {
    "@context": "https://schema.org",
    "@type": "HomeHealthService",
    "@id": `${SITE_URL}/#home-health-service`,
    name: "PSW Direct",
    alternateName: ["PSW Direct Home Care", "PSA Direct"],
    description: "In-home personal support for Ontario families. Address coverage, caregiver suitability and schedules must be confirmed.",
    url: SITE_URL,
    telephone: "+1-249-288-4787",
    priceRange: "$40/hour",
    serviceType: [
      "Private Home Care",
      "In-Home Caregiver",
      "Senior Home Care",
      "Home Care Services",
      "Personal Support Worker",
      "Companionship Care",
      "Dementia Care",
      "Respite Care",
    ],
    provider: {
      "@type": "Organization",
      "@id": `${SITE_URL}/#organization`,
      name: "PSW Direct",
      url: SITE_URL,
      logo: OG_IMAGE,
    },
  };

  const localBusinessSchema = {
    "@context": "https://schema.org",
    "@type": "HealthService",
    "@id": `${SITE_URL}/#local-business`,
    name: "PSW Direct",
    description: "Personal support at home for Ontario families, subject to address coverage and caregiver acceptance.",
    url: SITE_URL,
    telephone: "+1-249-288-4787",
    priceRange: "$40/hour",
    serviceType: ["Private Home Care", "Home Care Services", "In-Home Caregiver", "Senior Home Care"],
    address: {
      "@type": "PostalAddress",
      streetAddress: "239 Grove St E",
      addressLocality: "Barrie",
      addressRegion: "Ontario",
      addressCountry: "CA",
    },
  };

  return <>
    <Helmet>
      <title>Home Care Services in Ontario | Book In-Home Care Online | PSW Direct</title>
      <meta name="description" content="Request in-home PSW care for a parent or loved one in Ontario from $40/hour. Call or book online; address coverage and caregiver availability must be confirmed." />
      <link rel="canonical" href={SITE_URL} />
      <meta property="og:title" content="Home Care Services in Ontario | Book In-Home Care Online | PSW Direct" />
      <meta property="og:description" content="Request in-home PSW care for a parent or loved one in Ontario from $40/hour. Call or book online; address coverage and caregiver availability must be confirmed." />
      <meta property="og:url" content={SITE_URL} />
      <meta property="og:type" content="website" />
      <meta property="og:image" content={OG_IMAGE} />
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content="Home Care Services in Ontario | Book In-Home Care Online | PSW Direct" />
      <meta name="twitter:description" content="Request in-home PSW care for a parent or loved one in Ontario from $40/hour. Call or book online; address coverage and caregiver availability must be confirmed." />
      <meta name="twitter:image" content={OG_IMAGE} />
      <script type="application/ld+json">
        {JSON.stringify(homeCareServiceSchema)}
      </script>
      <script type="application/ld+json">
        {JSON.stringify(localBusinessSchema)}
      </script>
    </Helmet>
    <div className="min-h-screen bg-background">
      {/* Professional Header */}
      <header className="sticky top-0 z-50 bg-background/95 backdrop-blur-sm border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-20 md:h-32">
            {/* Logo - Left */}
            <Link to="/" className="flex-shrink-0">
              <img src={logo} alt="PSW Direct Logo" className="h-[34px] sm:h-[50px] md:h-40 w-auto" />
            </Link>

            {/* Navigation - Center (Desktop) */}
            <nav className="hidden md:flex items-center justify-center flex-1 gap-16 px-8">
              <button onClick={scrollToBooking} className="text-lg text-foreground font-medium hover:text-primary transition-colors whitespace-nowrap">
                Book Care
              </button>
              <button onClick={scrollToAbout} className="text-lg text-muted-foreground hover:text-foreground transition-colors whitespace-nowrap">
                About Us
              </button>
              <Link to="/faq" className="text-lg text-muted-foreground hover:text-foreground transition-colors whitespace-nowrap">
                FAQ
              </Link>
              <Link to="/join-team" className="text-lg text-muted-foreground hover:text-foreground transition-colors whitespace-nowrap">
                Join Our Team
              </Link>
              {isAuthenticated && user?.role === "admin" && <Link to="/admin" className="text-lg text-muted-foreground hover:text-foreground transition-colors whitespace-nowrap">
                  Dashboard
                </Link>}
              <Link to="/psw-login" className="text-lg text-muted-foreground hover:text-foreground transition-colors whitespace-nowrap">
                PSW Login
              </Link>
            </nav>

            {/* Right side - Client Portal & Mobile Menu */}
            <div className="flex items-center gap-4">
              <Button variant="outline" size="default" onClick={handleClientPortalClick} className="hidden sm:flex gap-2 text-base px-5 py-2">
                <UserCircle className="w-5 h-5" />
                Client Login
              </Button>
              
              {/* Mobile menu button */}
              <Button variant="ghost" size="icon" className="md:hidden h-14 w-14" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
                {mobileMenuOpen ? <X className="w-8 h-8" /> : <Menu className="w-8 h-8" />}
              </Button>
            </div>
          </div>

          {/* Mobile Navigation */}
          {mobileMenuOpen && <div className="md:hidden py-4 border-t border-border animate-fade-in">
              <nav className="flex flex-col gap-4">
                <button onClick={scrollToBooking} className="text-left text-foreground font-medium py-2">
                  Book Care
                </button>
                <button onClick={scrollToAbout} className="text-left text-muted-foreground py-2">
                  About Us
                </button>
                <Link to="/faq" className="text-muted-foreground py-2" onClick={() => setMobileMenuOpen(false)}>
                  FAQ
                </Link>
                <Link to="/join-team" className="text-muted-foreground py-2" onClick={() => setMobileMenuOpen(false)}>
                  Join Our Team
                </Link>
                {isAuthenticated && user?.email === "tiffarshi@gmail.com" && <Link to="/admin" className="text-muted-foreground py-2" onClick={() => setMobileMenuOpen(false)}>
                    Dashboard
                  </Link>}
                <Link to="/psw-login" className="text-muted-foreground py-2" onClick={() => setMobileMenuOpen(false)}>
                  PSW Login
                </Link>
                <Button variant="outline" onClick={() => {
              handleClientPortalClick();
              setMobileMenuOpen(false);
            }} className="gap-2 w-full justify-center">
                  <UserCircle className="w-4 h-4" />
                  {isAuthenticated ? "My Care" : "Client Portal"}
                </Button>
              </nav>
            </div>}
        </div>
      </header>

      {/* Call Banner */}
      <div className="text-center py-2 bg-muted/50 border-b border-border">
        <div className="flex flex-col sm:flex-row items-center justify-center gap-2 sm:gap-4">
          <a href={BUSINESS_CONTACT.phoneTel} className="inline-flex items-center gap-2 text-foreground font-semibold text-lg hover:text-primary transition-colors">
            <Phone className="w-5 h-5" />
            Call: {BUSINESS_CONTACT.phone}
          </a>
          <span className="hidden sm:inline text-muted-foreground">—</span>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setEstimatorOpen(true)}
            className="gap-1.5 text-sm font-semibold border-foreground/30 text-foreground hover:bg-muted"
          >
            <DollarSign className="w-4 h-4" />
            Get Instant Price Estimate
          </Button>
          <span className="hidden sm:inline text-muted-foreground">—</span>
          <a href="https://g.page/r/CfuKfStrS_hoEAE/review" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-sm font-semibold text-foreground hover:text-primary hover:underline transition-colors py-1.5 px-1">
            <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
            4.9 Google Reviews
          </a>
        </div>
        <p className="text-sm text-muted-foreground mt-1">Support is available 24 hours a day, 7 days a week.</p>
        <p className="hidden md:block text-primary font-bold text-base mt-1">Request care at your Ontario address. Coverage and a suitable caregiver must be confirmed.</p>
      </div>

      {/* Price Estimator Modal */}
      <PriceEstimatorModal open={estimatorOpen} onOpenChange={setEstimatorOpen} />

      {/* Main Content - Booking Flow */}
      <main id="booking" className="px-4 py-8 pb-4 max-w-2xl mx-auto">
        <div className="text-center mb-6">
          <h1 className="text-2xl font-bold text-foreground mb-2">
            In-Home Care for Ontario Families
          </h1>
          <p className="text-lg text-primary font-medium mb-4">
            Private Home Care at $40/Hour, in 2-Hour Increments
          </p>
        </div>
        
        <p className="text-muted-foreground text-sm text-center mb-5">Request personal care, companionship or daily living support for your loved one. <Link to="/home-care-ontario" className="text-primary hover:underline">Plan in-home care</Link>. Coverage and caregiver acceptance must be confirmed. Hoping to use Blue Cross or Veterans Affairs benefits? Call us before you book; your plan decides what it covers.</p>
        <GuestBookingFlow onBack={handleBack} existingClient={clientInfo} />

        {/* Mobile-only estimate button below booking flow */}
        <div className="md:hidden mt-4 text-center">
          <Button
            variant="outline"
            size="lg"
            onClick={() => setEstimatorOpen(true)}
            className="w-full gap-2 font-semibold border-foreground/30 text-foreground hover:bg-muted"
          >
            <DollarSign className="w-4 h-4" />
            Get Instant Price Estimate
          </Button>
        </div>

        {/* Mobile-only: moved descriptive text below actions */}
        <p className="md:hidden text-primary font-bold text-sm text-center mt-4">
          Request care at your Ontario address. Coverage and a suitable caregiver must be confirmed.
        </p>
        <p className="md:hidden text-muted-foreground text-sm text-center mt-2">
          Home Care / Private Home Care Ontario · Request Online · No Contracts · Hire by the Hour
        </p>
      </main>

      {/* PSW on Demand Banner */}
      <div className="text-center px-4 py-6 bg-muted/50 border-y border-border">
        <h3 className="text-xl font-bold text-foreground">
          Personal support at home, planned around your loved one’s needs
        </h3>
      </div>

      {/* Pricing Overview */}
      <div className="text-center px-4 pt-8 pb-4 bg-background">
        <div className="flex flex-wrap justify-center gap-4 max-w-3xl mx-auto">
          <div className="bg-card rounded-xl p-5 shadow-card border border-border flex-1 min-w-[200px]">
            <h4 className="font-semibold text-foreground text-lg">Home Service</h4>
            <p className="text-primary text-2xl font-bold mt-1">$40/hour</p>
            <p className="text-muted-foreground text-sm mt-1">in two-hour increments</p>
          </div>
          <div className="bg-card rounded-xl p-5 shadow-card border border-border flex-1 min-w-[200px]">
            <h4 className="font-semibold text-foreground text-lg">Doctor Escort</h4>
            <a href={BUSINESS_CONTACT.phoneTel} className="inline-block text-primary text-lg font-bold mt-1 hover:underline">Call {BUSINESS_CONTACT.phone}</a>
            <p className="text-muted-foreground text-sm mt-1">to confirm current availability</p>
          </div>
          <div className="bg-card rounded-xl p-5 shadow-card border border-border flex-1 min-w-[200px]">
            <h4 className="font-semibold text-foreground text-lg">Hospital Discharge</h4>
            <a href={BUSINESS_CONTACT.phoneTel} className="inline-block text-primary text-lg font-bold mt-1 hover:underline">Call {BUSINESS_CONTACT.phone}</a>
            <p className="text-muted-foreground text-sm mt-1">to confirm current availability</p>
          </div>
        </div>
      </div>

      {/* SEO Content Section */}
      <section className="bg-background px-4 py-12">
        <div className="max-w-4xl mx-auto space-y-8">
          <div className="text-center">
            <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-4">
              Help with Everyday Life at Home
            </h2>
            <p className="text-muted-foreground leading-relaxed">
              Arrange personal care, companionship and daily living support for a parent, partner or loved one. Home care is $40 per hour in two-hour increments; suitability, address coverage and the requested schedule must be confirmed.
            </p>
          </div>

          <div className="bg-card rounded-xl p-6 shadow-card border border-border">
            <h3 className="text-xl font-semibold text-foreground mb-3">
              Start with Your Care Address
            </h3>
            <p className="text-muted-foreground leading-relaxed">
              Tell us where care is needed, including building access and mobility requirements. Ontario bookings are open, but that is not a promise of service at every address. Call the office to discuss your location or enter it in your care request.
            </p>
          </div>

          <div className="bg-card rounded-xl p-6 shadow-card border border-border">
            <h3 className="text-xl font-semibold text-foreground mb-3">
              Confirm the Tasks and Schedule
            </h3>
            <p className="text-muted-foreground leading-relaxed">
              Share the daily care routine, equipment, preferred language and hours. A nearby caregiver listing does not establish shift availability. Wait for a suitable caregiver to accept before relying on the visit; same-day, overnight and continuous coverage are not guaranteed.
            </p>
          </div>

          <div className="bg-card rounded-xl p-6 shadow-card border border-border">
            <h3 className="text-xl font-semibold text-foreground mb-3">
              Common Reasons Families Book a PSW
            </h3>
            <ul className="text-muted-foreground space-y-2 list-disc list-inside leading-relaxed">
              <li>In-home personal support worker for senior care and companionship</li>
              <li>Personal care assistance and mobility support</li>
              <li>Everyday, non-medical help at home after a hospital stay</li>
              <li>Short-term home care for family caregivers needing relief</li>
            </ul>
          </div>

          <div className="text-center">
            <p className="text-muted-foreground leading-relaxed font-medium">
              Plan personal support with PSW Direct. Call with your care needs or request care online, then confirm caregiver acceptance before the visit.
            </p>
          </div>
        </div>
      </section>

      {/* Service Areas */}
      <div className="text-center px-4 pt-8 pb-4 bg-background">
        <h3 className="text-xl font-bold text-foreground mb-3">
          Planning Care for a Loved One?
        </h3>
        <p className="text-muted-foreground max-w-2xl mx-auto leading-relaxed">
          Learn about personal support at home, what to include in a request, and how address coverage and caregiver suitability are assessed.
        </p>
      </div>

      {/* Logo Divider */}
      <div className="flex justify-center pb-12 bg-background">
        <div className="p-8 rounded-2xl bg-[hsl(220,30%,95%)] border border-[hsl(220,40%,85%)]">
          <img src={logo} alt="PSW Direct Logo" className="h-56 w-auto" />
        </div>
      </div>

      {/* Internal Links for Crawlability */}
      <SEOInternalLinks />

      {/* About Us Section */}
      <section id="about-us" className="bg-muted/50 py-16 px-4">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-foreground mb-4">
              About PSW Direct
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              We began with a simple mission: to provide premium, safe, and compassionate care 
              that keeps our loved ones where they belong—at home.
            </p>
          </div>

          {/* Mission Statement */}
          <div className="bg-card rounded-2xl p-8 shadow-card mb-8">
            <h3 className="text-xl font-semibold text-foreground mb-4 flex items-center gap-2">
              <Heart className="w-6 h-6 text-primary" />
              Our Mission
            </h3>
            <p className="text-muted-foreground leading-relaxed">
              Based in Barrie, we are redefining home care by combining top-tier professional 
              vetting with easy-to-use technology. As we expand across Ontario, our commitment 
              remains the same: high-quality care, total transparency, and peace of mind for 
              every family. Whether you need companionship, personal care or help with daily 
              routines, you can call us to talk it through.
            </p>
          </div>

          {/* Features Grid */}
          <div className="grid md:grid-cols-3 gap-6">
            <div className="bg-card rounded-xl p-6 shadow-card">
              <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                <Shield className="w-6 h-6 text-primary" />
              </div>
              <h4 className="font-semibold text-foreground mb-2">Vetted & Verified PSWs</h4>
              <p className="text-sm text-muted-foreground">
                All in-home personal support workers are screened and credential verified before being approved. Book a PSW near me with confidence — home care near me has never been easier.
              </p>
            </div>

            <div className="bg-card rounded-xl p-6 shadow-card">
              <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                <Clock className="w-6 h-6 text-primary" />
              </div>
              <h4 className="font-semibold text-foreground mb-2">Submit a Care Request</h4>
              <p className="text-sm text-muted-foreground">
                Choose your service, enter your exact address and submit a care request; exact-address coverage and suitability are checked, and the visit is confirmed only after a suitable caregiver accepts. No long-term contracts. Customer support is available 24/7, separate from care scheduling.
              </p>
            </div>

            <div className="bg-card rounded-xl p-6 shadow-card">
              <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                <Users className="w-6 h-6 text-primary" />
              </div>
              <h4 className="font-semibold text-foreground mb-2">Transparent & Affordable Pricing</h4>
              <p className="text-sm text-muted-foreground">
                PSW Direct home care is $40 per hour in two-hour increments. Doctor escort and hospital discharge help are separate. Call the office to confirm current availability.
              </p>
            </div>
          </div>

          {/* Service Area */}
          <div className="mt-8 p-6 bg-card rounded-xl shadow-card text-center">
            <p className="text-muted-foreground">
              <strong className="text-foreground">Ontario care requests are open.</strong>{" "}
              Address coverage and caregiver acceptance must be confirmed.
            </p>
          </div>
        </div>
      </section>

      {/* SEO Content Block — below fold, not visually dominant */}
      <section className="px-4 py-10 bg-muted/20 border-t border-border">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-lg font-semibold text-muted-foreground mb-3">
            Home Care Services in Ontario
          </h2>
          <p className="text-sm text-muted-foreground leading-relaxed mb-3">
            PSW Direct connects Ontario families with personal support workers for personal care,
            elderly care, and in-home support. Whether you need assistance after a hospital discharge,
            help with daily living, or senior care at home, our platform connects you with qualified
            caregivers, subject to suitability and availability.
          </p>
          <p className="text-sm text-muted-foreground/70 leading-relaxed">
            Families searching for home care near me, private home care Ontario, senior home care,
            in-home care services, or elderly care at home trust PSW Direct for affordable, contract-free
            personal support at $40/hour in two-hour increments, subject to address coverage and caregiver acceptance.
          </p>
          <div className="flex flex-wrap gap-x-4 gap-y-1 mt-4">
            <Link to="/home-care-ontario" className="text-xs text-primary hover:underline">Home Care Services in Ontario</Link>
            <Link to="/private-home-care-ontario" className="text-xs text-primary hover:underline">Private Home Care Near You</Link>
            <Link to="/home-care-near-me" className="text-xs text-primary hover:underline">Book In-Home Care</Link>
            <Link to="/senior-home-care" className="text-xs text-primary hover:underline">Senior Home Care</Link>
            <Link to="/in-home-care-services" className="text-xs text-primary hover:underline">In-Home Care Services</Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-secondary text-secondary-foreground py-8 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <div className="flex items-center justify-center gap-3 mb-4">
            <img src={logo} alt="PSW Direct Logo" className="h-8 w-auto" />
            <span className="font-semibold">PSW Direct</span>
          </div>
          <p className="text-sm opacity-80 mb-2">
            PSW Direct · Ontario care requests · Address coverage and availability must be confirmed.
          </p>
          <p className="text-sm opacity-80 mb-2">
            <Link to="/private-home-care-ontario" className="hover:underline hover:opacity-100">
              Home Care / Private Home Care Services
            </Link>
            {" · "}
            <Link to="/guides/how-to-hire-a-personal-support-worker" className="hover:underline hover:opacity-100">
              Choosing a PSW
            </Link>
            {" · "}
            <Link to="/home-care-ontario" className="hover:underline hover:opacity-100">
              Home Care Ontario
            </Link>
          </p>

          {/* Home-Care Planning */}
          <div className="mb-4">
            <p className="text-xs font-semibold opacity-70 mb-2">Home-Care Planning</p>
            <div className="flex flex-wrap justify-center gap-x-3 gap-y-1">
              {[
                { label: "Barrie", slug: "barrie" },
                { label: "Toronto", slug: "toronto" },
                { label: "Vaughan", slug: "vaughan" },
                { label: "Richmond Hill", slug: "richmond-hill" },
                { label: "Newmarket", slug: "newmarket" },
                { label: "Mississauga", slug: "mississauga" },
                { label: "Oshawa", slug: "oshawa" },
                { label: "Brampton", slug: "brampton" },
                { label: "Markham", slug: "markham" },
              ].filter((c) => isSitemapEligiblePath(`/home-care-${c.slug}`)).map((c) => (
                <Link key={c.slug} to={`/home-care-${c.slug}`} className="text-xs opacity-60 hover:opacity-90 hover:underline">
                  {c.label}
                </Link>
              ))}
            </div>
            <Link to="/home-care-ontario" className="text-xs opacity-50 hover:opacity-80 hover:underline mt-1 inline-block">
              Plan Home Care →
            </Link>
          </div>

          <p className="text-xs opacity-60 mb-4">
            © 2026 PSW Direct. All Rights Reserved. | PHIPA Compliant
          </p>
          {/* Subtle PSA Login link */}
          <p className="text-xs opacity-50">
            <Link to="/psw-login" className="hover:opacity-80 hover:underline">
              Caregiver Login
            </Link>
            {" · "}
            <Link to="/ontario-psw-locations" className="hover:opacity-80 hover:underline">
              Ontario PSW Locations
            </Link>
            {" · "}
            <Link to="/languages" className="hover:opacity-80 hover:underline">
              Languages
            </Link>
            {" · "}
            <Link to="/cities" className="hover:opacity-80 hover:underline">
              Cities
            </Link>
          </p>
        </div>
      </footer>
    </div>
  </>;
};
export default HomePage;