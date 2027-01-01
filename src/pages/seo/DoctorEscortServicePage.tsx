import HighConvertLandingPage, { type HighConvertPageConfig } from "./HighConvertLandingPage";
import { OFFICE_CONFIRM_NOTE } from "@/lib/officeConfirmedServices";

const config: HighConvertPageConfig = {
  slug: "doctor-escort-service",
  officeConfirmed: true,
  title: "Doctor Escort in Ontario: What It Is, Who to Ask | PSW Direct",
  description: "A doctor escort goes with an older adult to a medical appointment and back. What to ask, what is not included and how to confirm current availability.",
  headline: "Doctor Escort Service in Ontario",
  subheadline: "A doctor escort is someone who goes with a person to a medical appointment, waits with them and comes home with them. Use this page to decide what you need before you call.",
  breadcrumbTrail: [
    { name: "Home Care Services", url: "/home-care-services" },
    { name: "Doctor Escort Service", url: "/doctor-escort-service" },
  ],
  faqs: [
    { question: "Can I book a doctor escort online?", answer: OFFICE_CONFIRM_NOTE },
    { question: "What should I ask about an escort visit?", answer: "Ask whether someone can go for your date and addresses, how long they can stay, what it will cost in total, and how you will know the visit is confirmed." },
    { question: "Is a vehicle included?", answer: "Do not assume it. Arrange the ride with family, a taxi or an accessible transit service, and ask the office what is possible when you call." },
    { question: "Can a PSW explain what the doctor said?", answer: "No. A PSW does not interpret medical advice. Ask the clinic for written instructions, or ask whether a family member can join by phone." },
    { question: "What if nobody is available for my date?", answer: "Ask the clinic about a phone or video appointment, a different time, or local volunteer drivers. Keep another plan until a visit has been confirmed." },
  ],
};

const DoctorEscortServicePage = () => <HighConvertLandingPage config={config} />;
export default DoctorEscortServicePage;
