import HighConvertLandingPage, { type HighConvertPageConfig } from "./HighConvertLandingPage";

const config: HighConvertPageConfig = {
  city: "Barrie",
  slug: "home-care-barrie",
  title: "Home Care in Barrie — Request a PSW | PSW Direct",
  description: "Book vetted home care in Barrie. PSW Direct connects families with personal support workers for senior care, companionship, and doctor escorts from $50/hour plus HST. Timing confirmed when a caregiver accepts.",
  headline: "Home Care in Barrie — Request a PSW",
  subheadline: "by-request home care in Barrie and Simcoe County. No contracts. Vetted PSWs for personal care, companionship, and doctor escorts.",
  breadcrumbTrail: [
    { name: "Home Care Ontario", url: "/home-care-ontario" },
    { name: "Home Care Barrie", url: "/home-care-barrie" },
  ],
  faqs: [
    { question: "How fast can I get home care in Barrie?", answer: "Same-day care is not guaranteed; a visit is confirmed only when a suitable caregiver accepts the request." },
    { question: "How much does home care cost in Barrie?", answer: "Home care through PSW Direct in Barrie starts at $40/hr for personal care and companionship. Doctor escort starts at $50/hour plus HST. No agency fees." },
    { question: "Do you serve areas around Barrie?", answer: "Yes. PSW Direct covers Barrie, Orillia, Innisfil, Angus, Wasaga Beach, Collingwood, and surrounding Simcoe County communities." },
    { question: "Can I book overnight care in Barrie?", answer: "Yes. PSW Direct provides overnight care, 24-hour care, and flexible scheduling in Barrie. Book the exact hours you need." },
    { question: "Do I need a contract?", answer: "No. All PSW Direct services are contract-free. Pay by the hour; cancellations are non-refundable." },
    { question: "Are Barrie PSWs vetted?", answer: "Every PSW serving Barrie is credential-verified, police-checked, and reviewed before being activated on the platform." },
  ],
};

const HomeCareBarrieLandingPage = () => <HighConvertLandingPage config={config} />;
export default HomeCareBarrieLandingPage;
