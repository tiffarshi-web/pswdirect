import HighConvertLandingPage, { type HighConvertPageConfig } from "./HighConvertLandingPage";

const configs: Record<string, HighConvertPageConfig> = {
  "urgent-caregiver-services": {
    slug: "urgent-caregiver-services",
    title: "Urgent Caregiver Services Ontario | Short-Notice Requests | PSW Direct",
    description: "Need a caregiver urgently in Ontario? PSW Direct accepts requests for vetted personal support workers for emergency and urgent home care needs. From $40/hr.",
    headline: "Urgent Caregiver Services — Request-Based Scheduling",
    subheadline: "Submit an urgent home care request with your preferred time. Timing is not guaranteed; coverage, timing and a suitable caregiver are confirmed only after a caregiver accepts. No contracts.",
    breadcrumbTrail: [
      { name: "Home Care", url: "/home-care" },
      { name: "Urgent Caregiver Services", url: "/urgent-caregiver-services" },
    ],
    faqs: [
      { question: "How fast can I get an urgent caregiver?", answer: "Same-day care is not guaranteed; a visit is confirmed only when a suitable caregiver accepts the request. Book online with your address and timing, and wait for confirmation before relying on the visit." },
      { question: "What counts as urgent care?", answer: "Urgent care includes sudden illness, caregiver burnout, unexpected hospital discharge, fall recovery, family emergencies, and other situations where a family needs non-clinical help at short notice. For a medical emergency, call 911." },
      { question: "Is urgent care more expensive?", answer: "Home care is $40/hour in 2-hour increments. Requests marked ASAP may include a rush surcharge; the full total and taxes are shown before you submit." },
    ],
  },
  "hospital-discharge-care-ontario": {
    slug: "hospital-discharge-care-ontario",
    title: "Hospital Discharge Care Ontario | Post-Hospital PSW | PSW Direct",
    description: "Hospital discharge care across Ontario. Vetted PSWs help with pickup from hospital and daily non-clinical support at home. $50/hour plus applicable HST; timing confirmed when a caregiver accepts.",
    headline: "Hospital Discharge Care Across Ontario",
    subheadline: "Transitioning from hospital to home safely requires professional support. PSW Direct provides vetted personal support workers across Ontario for hospital pickup and non-clinical daily support at home. Same-day timing is not guaranteed.",
    breadcrumbTrail: [
      { name: "Home Care", url: "/home-care" },
      { name: "Hospital Discharge Care", url: "/hospital-discharge-care-ontario" },
    ],
    faqs: [
      { question: "What is hospital discharge care?", answer: "Hospital discharge care includes help following discharge instructions, medication reminders, personal care, meal preparation, and ongoing recovery support at home." },
      { question: "Is hospital discharge care available across Ontario?", answer: "PSW Direct serves Ontario only. Coverage for your exact address and caregiver acceptance are confirmed during booking." },
      { question: "Can I book discharge care for the same day?", answer: "Same-day care is not guaranteed; a visit is confirmed only when a suitable caregiver accepts the request." },
    ],
  },
};

export const UrgentCaregiverPage = () => <HighConvertLandingPage config={configs["urgent-caregiver-services"]} />;
export const HospitalDischargeCareOntarioPage = () => <HighConvertLandingPage config={configs["hospital-discharge-care-ontario"]} />;
