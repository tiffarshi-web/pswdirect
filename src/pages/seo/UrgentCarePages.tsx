import HighConvertLandingPage, { type HighConvertPageConfig } from "./HighConvertLandingPage";

const configs: Record<string, HighConvertPageConfig> = {
  "urgent-caregiver-services": {
    slug: "urgent-caregiver-services",
    title: "Urgent Caregiver Services Ontario | Short-Notice Requests | PSW Direct",
    description: "Need a caregiver urgently in Ontario? PSW Direct accepts short-notice requests for non-medical help at home. $40/hour in 2-hour increments; timing is not guaranteed.",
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
    officeConfirmed: true,
    title: "Leaving Hospital in Ontario: Who Arranges What | PSW Direct",
    description: "Leaving hospital in Ontario: what the hospital arranges, what Ontario Health atHome does, and what families plan themselves. Ask us what is available.",
    headline: "Leaving Hospital in Ontario: Who Arranges What",
    subheadline: "The hospital, publicly funded home care and your family each cover a different part of going home. Sort out who does what before you agree to a discharge time.",
    breadcrumbTrail: [
      { name: "Home Care Services", url: "/home-care-services" },
      { name: "Hospital Discharge in Ontario", url: "/hospital-discharge-care-ontario" },
    ],
    faqs: [
      { question: "What does the hospital team do?", answer: "They decide when the person can leave, give written instructions and explain follow-up. Ask for the discharge planner and say plainly what help is missing at home." },
      { question: "What is Ontario Health atHome?", answer: "It coordinates publicly funded home care for people who qualify. Ask the hospital whether a referral has been made, or call 1-833-515-1234." },
      { question: "What is left for the family?", answer: "Usually the ride home, groceries, someone there for the first night and help between visits. Write down who is doing each one." },
      { question: "Can PSW Direct help on the discharge day?", answer: "Call the office to confirm current availability and price. It is not currently offered for online booking, and PSWs do not provide nursing or wound treatment." },
    ],
  },
};

export const UrgentCaregiverPage = () => <HighConvertLandingPage config={configs["urgent-caregiver-services"]} />;
export const HospitalDischargeCareOntarioPage = () => <HighConvertLandingPage config={configs["hospital-discharge-care-ontario"]} />;
