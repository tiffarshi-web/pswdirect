/**
 * Deterministic content variation engine for city SEO pages.
 * Uses a simple hash of the city name to rotate wording, service order,
 * intro phrasing, trust signals, and FAQ answers so no two city pages
 * share identical copy.
 */

import { Heart, Users, Shield, Moon, Clock, Building2, Stethoscope, type LucideIcon } from "lucide-react";

/** Simple deterministic hash → 0-based index */
const cityHash = (city: string): number => {
  let h = 0;
  for (let i = 0; i < city.length; i++) h = ((h << 5) - h + city.charCodeAt(i)) | 0;
  return Math.abs(h);
};

const pick = <T>(arr: T[], city: string, offset = 0): T =>
  arr[(cityHash(city) + offset) % arr.length];

// ─── Intro paragraph variants ────────────────────────────────────────────

const introTemplates: ((city: string, nearby: string) => string)[] = [
  (c, n) =>
    `Families in ${c}${n} can request experienced personal support workers. Home care is $40/hour in two-hour increments with no contracts; each visit is confirmed only after a suitable caregiver accepts.`,
  (c, n) =>
    `Looking for reliable home care in ${c}? PSW Direct offers by-request private caregivers${n} for personal care, companionship, and post-hospital recovery. Flexible scheduling, transparent pricing, and verified PSWs — submit a request online and the visit is confirmed only after a suitable caregiver accepts.`,
  (c, n) =>
    `Families across ${c}${n} can request contract-free home care. Whether you need a few hours of companionship or longer visits, you can request vetted caregivers; each visit is confirmed only after a caregiver accepts.`,
  (c, n) =>
    `Need a personal support worker in ${c}? PSW Direct provides home care by request${n} without long-term commitments. From meal preparation to overnight shift requests (each confirmed separately), home care is $40/hour in two-hour increments.`,
  (c, n) =>
    `${c} families choose PSW Direct for flexible home care${n}. Request a verified caregiver online; visits are confirmed only after a caregiver accepts — no contracts, no hidden fees. Personal care, mobility help, medication reminders, and more.`,
];

export const getIntro = (city: string, nearbyAreas: string[]): string => {
  const nearby = nearbyAreas.length > 0 ? ` and surrounding areas like ${nearbyAreas.slice(0, 2).join(" and ")}` : "";
  return pick(introTemplates, city)(city, nearby);
};

// ─── Service cards with multiple description variants ─────────────────────

interface ServiceDef {
  icon: LucideIcon;
  title: string;
  descs: ((city: string) => string)[];
}

const allServices: ServiceDef[] = [
  {
    icon: Heart,
    title: "Personal Care",
    descs: [
      (c) => `Bathing, grooming, dressing, and hygiene assistance from trained PSWs in ${c}.`,
      (c) => `Compassionate personal care support in ${c} — including bathing, oral care, and dressing help.`,
      (c) => `Dignified hygiene and grooming assistance delivered by experienced caregivers across ${c}.`,
    ],
  },
  {
    icon: Users,
    title: "Companionship",
    descs: [
      (c) => `Friendly companionship, social engagement, and emotional support for seniors in ${c}.`,
      (c) => `Request companionship visits in ${c}. Conversation, activities, and company.`,
      (c) => `Caring companions in ${c} who provide genuine connection, light housekeeping, and daily engagement.`,
    ],
  },
  {
    icon: Stethoscope,
    title: "Medication Reminders",
    descs: [
      (c) => `Medication reminders from caregivers in ${c}; PSWs do not administer medication.`,
      (c) => `Request reminders to take medication on schedule in ${c}; PSWs prompt but do not manage medication.`,
      (c) => `Medication reminders for ${c} residents; PSWs prompt but do not manage or administer medication.`,
    ],
  },
  {
    icon: Shield,
    title: "Mobility Assistance",
    descs: [
      (c) => `Help with transfers, walking and wheelchair use in ${c}; PSWs cannot guarantee fall prevention.`,
      (c) => `Helping ${c} residents move safely at home — transfers and repositioning (no guarantee against falls).`,
      (c) => `Trained mobility support in ${c}: sit-to-stand, walking assistance, and safe wheelchair transfers.`,
    ],
  },
  {
    icon: Building2,
    title: "Post-Hospital Care",
    descs: [
      (c) => `Recovery support after surgery or hospital discharge in ${c}. Mobility help, medication reminders, meals and rest support (non-clinical).`,
      (c) => `Request non-clinical help at home after a hospital stay in ${c}.`,
      (c) => `${c} families can request non-clinical post-discharge help — meal prep and mobility help.`,
    ],
  },
  {
    icon: Moon,
    title: "Overnight Home Care",
    descs: [
      (c) => `Overnight shifts can be requested in ${c} for non-clinical help such as bathroom assistance; each shift is confirmed separately.`,
      (c) => `Request overnight help in ${c} with repositioning and bathroom trips; each shift is confirmed separately.`,
      (c) => `Request overnight support in ${c}; a shift is confirmed only when a suitable caregiver accepts, and continuous coverage is not guaranteed.`,
    ],
  },
  {
    icon: Clock,
    title: "24-Hour Home Care",
    descs: [
      (c) => `Extended personal support worker visits can be requested in ${c}. Flexible scheduling, no long-term contracts.`,
      (c) => `Longer days in ${c} can be requested as separate shifts; each is confirmed only after a suitable caregiver accepts.`,
      (c) => `Searching for 24-hour care in ${c}? You can request extended or overnight shifts; each is confirmed separately and continuous coverage is not guaranteed.`,
    ],
  },
  {
    icon: Heart,
    title: "Meal Preparation",
    descs: [
      (c) => `Nutritious meal planning and preparation tailored to dietary needs for clients in ${c}.`,
      (c) => `Home-cooked meal preparation in ${c} following the allergies and preferences you share.`,
      (c) => `Daily meal prep and light kitchen cleanup from trusted PSWs serving ${c} families.`,
    ],
  },
];

export interface ServiceCard {
  icon: LucideIcon;
  title: string;
  desc: string;
}

/** Returns 6 services in a city-unique order with varied descriptions */
export const getServices = (city: string): ServiceCard[] => {
  const h = cityHash(city);
  // Deterministic shuffle using hash
  const shuffled = [...allServices].sort((a, b) => {
    const ha = cityHash(city + a.title);
    const hb = cityHash(city + b.title);
    return ha - hb;
  });
  return shuffled.slice(0, 6).map((s, i) => ({
    icon: s.icon,
    title: s.title,
    desc: s.descs[(h + i) % s.descs.length](city),
  }));
};

// ─── "Why Choose" section variants ────────────────────────────────────────

interface WhyItem { title: string; desc: string; }

const whyVariants: ((city: string) => WhyItem[])[] = [
  (c) => [
    { title: "Request Care Online", desc: `Select your service, choose a time, and request a verified caregiver in ${c}; timing is confirmed when a caregiver accepts.` },
    { title: "No Long-Term Contracts", desc: `Pay only for the hours you need. No long-term commitments in ${c}; cancellations are non-refundable.` },
    { title: "Verified Caregivers", desc: `Every PSW in ${c} is background-checked, certified, and vetted before they join our platform.` },
    { title: "Request-Based Scheduling", desc: `Request the date and hours you need, including same day (not guaranteed); a visit is confirmed only when a caregiver accepts.` },
  ],
  (c) => [
    { title: "Transparent Pricing", desc: `Home care in ${c} is $40/hour in two-hour increments; your total is shown before you submit.` },
    { title: "Caregiver Acceptance", desc: `Exact-address coverage and suitability in ${c} are checked; a visit is confirmed only after a suitable caregiver accepts.` },
    { title: "Two-Hour Increments", desc: `Request visits in two-hour increments in ${c}; longer or overnight shifts are confirmed separately and continuous coverage is not guaranteed.` },
    { title: "Background-Checked PSWs", desc: `Police checks, certification verification, and identity validation for every caregiver in ${c}.` },
  ],
  (c) => [
    { title: "Clear Pricing", desc: `Home care in ${c} is $40/hour in two-hour increments; your total is shown before you submit.` },
    { title: "Online Requests", desc: `Submit a home care request in ${c} from your phone or computer any time; customer support is available 24/7.` },
    { title: "24/7 Customer Support", desc: `Customer support is available 24/7 for ${c} requests; this is not a guarantee of caregiver availability.` },
    { title: "Screened Before Approval", desc: `Caregivers complete a police check and credential review before they can accept requests in ${c}.` },
  ],
];

export const getWhyChoose = (city: string): WhyItem[] => pick(whyVariants, city)(city);

// ─── "Who This Is For" variants ───────────────────────────────────────────

const whoVariants: ((city: string) => string[])[] = [
  (c) => [
    `Seniors in ${c} who want to age safely at home`,
    `Families needing temporary or recurring care support`,
    `Patients recovering from surgery or hospital stays in ${c}`,
    `Busy professionals managing care for aging parents`,
  ],
  (c) => [
    `Elderly residents in ${c} requiring daily living assistance`,
    `${c} families seeking respite from full-time caregiving`,
    `Individuals home from ${c}-area hospitals who want non-clinical daily help`,
    `Adult children coordinating remote care for parents in ${c}`,
  ],
  (c) => [
    `${c} seniors who prefer in-home care over institutional facilities`,
    `Couples in ${c} where one partner needs mobility or personal care help`,
    `Post-operative patients in ${c} transitioning from hospital to home`,
    `Working families in ${c} who want to request help with a parent's routine`,
  ],
];

export const getWhoIsFor = (city: string): string[] => pick(whoVariants, city)(city);

// ─── "How It Works" step variations ───────────────────────────────────────

interface HowStep { step: string; title: string; desc: string; }

const howVariants: ((city: string) => HowStep[])[] = [
  (c) => [
    { step: "1", title: "Select Your Service", desc: `Choose from personal care, companionship, post-hospital support, or other services available in ${c}.` },
    { step: "2", title: "Pick Your Schedule", desc: `Select a date and time that works for you — the request is confirmed when a caregiver accepts.` },
    { step: "3", title: "Caregiver Accepts", desc: `A vetted PSW near ${c} must accept before the visit is confirmed.` },
  ],
  (c) => [
    { step: "1", title: "Tell Us What You Need", desc: `Describe the care required — meal prep, mobility help, overnight care, or full-day support in ${c}.` },
    { step: "2", title: "Choose Your Time", desc: `Request the time you need a caregiver in ${c}, in two-hour increments.` },
    { step: "3", title: "Visit Confirmed", desc: `Exact-address coverage and suitability in ${c} are checked; the visit is confirmed only after a suitable caregiver accepts.` },
  ],
  (c) => [
    { step: "1", title: "Browse Care Options", desc: `Explore home care services available in ${c} — from light companionship to extended shift requests.` },
    { step: "2", title: "Set Date & Duration", desc: `Request visits in two-hour increments in ${c}; longer shifts are confirmed separately. No contracts.` },
    { step: "3", title: "Visit Confirmed", desc: `Your address coverage and needs are checked, and the visit is confirmed only after a suitable caregiver accepts.` },
  ],
];

export const getHowItWorks = (city: string): HowStep[] => pick(howVariants, city)(city);

// ─── CTA section variants ────────────────────────────────────────────────

interface CtaCopy { heading: string; body: string; }

const ctaVariants: ((city: string) => CtaCopy)[] = [
  (c) => ({
    heading: `Ready to Request Home Care in ${c}?`,
    body: `Submit a home care request in ${c}. Address coverage and suitability are checked, and the visit is confirmed only after a suitable caregiver accepts. Home care is $40/hour in two-hour increments; 24/7 customer support.`,
  }),
  (c) => ({
    heading: `Start Your Care Journey in ${c}`,
    body: `Submit a home care request in ${c} online; the visit is confirmed only after a suitable caregiver accepts.`,
  }),
  (c) => ({
    heading: `${c} Home Care — Submit a Request`,
    body: `Submit a request in ${c}; exact-address coverage and care suitability are checked, and the visit is confirmed only after a suitable caregiver accepts. Customer support is available 24/7.`,
  }),
];

export const getCtaCopy = (city: string): CtaCopy => pick(ctaVariants, city)(city);

// ─── FAQ variations ──────────────────────────────────────────────────────

interface FAQ { question: string; answer: string; }

const faqSets: ((city: string) => FAQ[])[] = [
  (c) => [
    { question: `How much does home care cost in ${c}?`, answer: `Home care in ${c} is $40/hour in two-hour increments; doctor escort and hospital discharge are $50/hour plus HST. Your total is shown before you submit.` },
    { question: `What services are available in ${c}?`, answer: `We offer personal care, companionship, meal prep, medication reminders, mobility support, and non-clinical post-hospital help in ${c}. Overnight and extended shifts can be requested; each is confirmed separately.` },
    { question: `Can I book same-day care in ${c}?`, answer: `You can request a preferred time, including same day, but it is not guaranteed. Coverage, timing and a suitable caregiver are confirmed only after a caregiver accepts.` },
    { question: `Are your ${c} caregivers verified?`, answer: `Every PSW serving ${c} undergoes police background checks, certification verification, and identity validation before joining our platform.` },
    { question: `Do I need a contract for home care in ${c}?`, answer: `No. Submit requests as needed with no long-term commitments; cancellations are non-refundable.` },
  ],
  (c) => [
    { question: `What does home care in ${c} include?`, answer: `Home care in ${c} covers personal hygiene, meal preparation, companionship, mobility assistance, medication reminders and non-clinical help after surgery. Overnight shifts can be requested; each is confirmed separately.` },
    { question: `How quickly can I get a caregiver in ${c}?`, answer: `Timing depends on a suitable caregiver accepting the request; same-day care is not guaranteed. Address coverage is confirmed during booking.` },
    { question: `Is home care in ${c} covered by insurance?`, answer: `Visits are paid for privately. We cannot confirm insurance or benefit coverage, so ask your plan before booking in ${c}.` },
    { question: `How do I book a PSW in ${c}?`, answer: `Visit pswdirect.ca, select your service and schedule, and wait for a verified caregiver near ${c} to accept.` },
    { question: `What areas near ${c} do you serve?`, answer: `Requests from ${c} and surrounding communities are accepted; exact-address coverage is checked for each request.` },
  ],
  (c) => [
    { question: `How is home care priced in ${c}?`, answer: `Home care is $40/hour in two-hour increments; doctor escort and hospital discharge are $50/hour plus HST. Your total is shown before you submit.` },
    { question: `Can I book overnight care in ${c}?`, answer: `You can request overnight or extended shifts in ${c} for non-clinical help such as bathroom assistance. Each shift is confirmed separately after a suitable caregiver accepts, and continuous coverage is not guaranteed. In an emergency, call 911.` },
    { question: `What qualifications do your ${c} PSWs have?`, answer: `All caregivers hold valid PSW certification, current police checks, and are verified through our multi-step vetting process.` },
    { question: `Is there a minimum booking in ${c}?`, answer: `Home care visits are booked in two-hour increments. There are no long-term contracts.` },
    { question: `How do I pay for home care in ${c}?`, answer: `Secure online payment at booking. No cash needed. You'll receive a detailed receipt for every ${c} booking.` },
  ],
];

export const getFaqs = (city: string): FAQ[] => pick(faqSets, city)(city);

// ─── Meta description variants ───────────────────────────────────────────

const metaDescVariants: ((city: string) => string)[] = [
  (c) => `Affordable private home care in ${c}. Book verified personal support workers for companionship, personal care, and post-hospital recovery. From $40/hr, no contracts.`,
  (c) => `Trusted home care services in ${c}, Ontario. by-request PSWs for seniors, families, and post-surgery patients. Flexible hours.`,
  (c) => `Submit a request online; the visit is confirmed only after a suitable caregiver accepts. Verified caregivers, transparent pricing, no agency fees. Personal care and companionship; 24/7 customer support.`,
];

export const getMetaDescription = (city: string): string => pick(metaDescVariants, city)(city);
