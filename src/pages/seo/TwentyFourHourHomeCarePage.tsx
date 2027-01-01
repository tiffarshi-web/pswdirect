import HighConvertLandingPage, { type HighConvertPageConfig } from "./HighConvertLandingPage";

const config: HighConvertPageConfig = {
  slug: "24-hour-home-care",
  title: "24-Hour Home Care in Ontario | Extended PSW Shift Requests | PSW Direct",
  description: "24-hour home care across Ontario. Request extended in-home support across several PSW shifts; each shift is confirmed after a caregiver accepts. $40/hour in two-hour increments.",
  headline: "24-Hour Home Care in Ontario",
  subheadline: "Request extended non-clinical support from vetted PSWs across several shifts. Each shift is confirmed only after a suitable caregiver accepts; neither continuous nor awake overnight coverage is guaranteed.",
  breadcrumbTrail: [
    { name: "Home Care Services", url: "/home-care-services" },
    { name: "24-Hour Home Care", url: "/24-hour-home-care" },
  ],
  faqs: [
    { question: "What is 24-hour home care?", answer: "A 24-hour home care request asks for non-clinical support across a full day, usually split into two or three shifts. Each shift is confirmed only after a caregiver accepts." },
    { question: "How much does 24-hour home care cost in Ontario?", answer: "24-hour home care through PSW Direct is $40/hour, booked in two-hour increments. You see the total before you submit; there are no contracts and cancellations are non-refundable." },
    { question: "How is 24-hour care different from live-in care?", answer: "24-hour care requests use separate shifts, each confirmed when a caregiver accepts. PSW Direct does not promise a live-in arrangement, continuous coverage or a caregiver who stays awake." },
    { question: "Can I get 24-hour home care started today?", answer: "You can request it, but a same-day start is not guaranteed. Each shift is confirmed only when a suitable caregiver accepts, and continuous coverage depends on caregivers accepting every shift." },
    { question: "Do you provide 24-hour care for dementia?", answer: "You can request non-clinical dementia-related daily support such as routines and redirection. Suitability and each shift are confirmed only after a caregiver accepts." },
  ],
};

const TwentyFourHourHomeCarePage = () => <HighConvertLandingPage config={config} />;
export default TwentyFourHourHomeCarePage;
