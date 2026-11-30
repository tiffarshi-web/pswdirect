import HighConvertLandingPage, { type HighConvertPageConfig } from "./HighConvertLandingPage";

const config: HighConvertPageConfig = {
  city: "Toronto",
  slug: "home-care-toronto",
  title: "Home Care in Toronto — Request a PSW | PSW Direct",
  description: "Book vetted home care in Toronto. PSW Direct connects families with personal support workers for senior care, companionship, doctor escorts & more; home care $40/hour, doctor escort $50/hour plus HST. Timing confirmed when a caregiver accepts.",
  headline: "Home Care in Toronto — Request a PSW",
  subheadline: "by-request home care across Toronto and the GTA. No contracts. Vetted PSWs for personal care, companionship, and doctor escorts.",
  breadcrumbTrail: [
    { name: "Home Care Ontario", url: "/home-care-ontario" },
    { name: "Home Care Toronto", url: "/home-care-toronto" },
  ],
  faqs: [
    { question: "How fast can I get home care in Toronto?", answer: "You can request a preferred time, including same day, but it is not guaranteed. Coverage, timing and a suitable caregiver are confirmed only after a caregiver accepts." },
    { question: "How much does home care cost in Toronto?", answer: "Home care through PSW Direct in Toronto starts at $40/hr for personal care and companionship. Doctor escort starts at $50/hour plus HST. No agency fees or hidden charges." },
    { question: "Do I need a contract for home care in Toronto?", answer: "No. PSW Direct is completely contract-free. Pay by the hour, book when you need care; cancellations are non-refundable." },
    { question: "Can I book home care for my parent in Toronto?", answer: "Yes. Select 'Someone Else' during booking, enter their Toronto address, and a vetted PSW will arrive at their location." },
    { question: "What areas in Toronto do you serve?", answer: "PSW Direct covers all of Toronto including North York, Scarborough, Etobicoke, East York, and the surrounding GTA communities." },
    { question: "Are Toronto PSWs vetted?", answer: "Every PSW serving Toronto is credential-verified, police-checked, and reviewed before activation." },
  ],
};

const HomeCareTorontoLandingPage = () => <HighConvertLandingPage config={config} />;
export default HomeCareTorontoLandingPage;
