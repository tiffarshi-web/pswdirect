import HighConvertLandingPage, { type HighConvertPageConfig } from "./HighConvertLandingPage";
import { OFFICE_CONFIRM_NOTE } from "@/lib/officeConfirmedServices";

const config: HighConvertPageConfig = {
  slug: "hospital-discharge-care",
  officeConfirmed: true,
  title: "Hospital Discharge Care: Plan the Day Home | PSW Direct",
  description: "Someone coming home from hospital in Ontario? What to settle before the discharge day, what a PSW does not do and how to confirm current availability.",
  headline: "Hospital Discharge Care: Planning the Day Home",
  subheadline: "The day someone leaves hospital needs a ride, a person at home and clear instructions. Use this page to see what is missing, then call the office to ask what is possible.",
  breadcrumbTrail: [
    { name: "Home Care Services", url: "/home-care-services" },
    { name: "Hospital Discharge Care", url: "/hospital-discharge-care" },
  ],
  faqs: [
    { question: "Can I book hospital discharge care online?", answer: OFFICE_CONFIRM_NOTE },
    { question: "Who arranges the ride home?", answer: "Plan the ride yourself unless the office has confirmed something else. Ask the hospital unit how the person should travel, because not everyone can sit in a car." },
    { question: "Does a PSW provide nursing or wound treatment after discharge?", answer: "No. PSWs do not provide wound treatment or clinical care. Ask the hospital who will change dressings, review medication and do the follow-up." },
    { question: "What can I request once the person is home?", answer: "You can request home care at $40/hour in 2-hour increments for washing, dressing, meals, light tidying and company. Each visit is confirmed only when a suitable caregiver accepts." },
    { question: "What if the discharge time changes?", answer: "It often does. Ask the unit what could delay it, and avoid requesting a visit for a time nobody has confirmed. Cancellations are non-refundable." },
  ],
};

const HospitalDischargeCarePage = () => <HighConvertLandingPage config={config} />;
export default HospitalDischargeCarePage;
