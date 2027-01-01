// Shared SEO helpers used across multiple SEO page components

export const langName = (code: string) => {
  const map: Record<string, string> = {
    en: "English", fr: "French", es: "Spanish", pt: "Portuguese",
    zh: "Chinese", hi: "Hindi", ar: "Arabic", tl: "Tagalog",
    ta: "Tamil", ur: "Urdu", pa: "Punjabi", bn: "Bengali",
    ko: "Korean", ja: "Japanese", de: "German", it: "Italian",
    ru: "Russian", pl: "Polish", uk: "Ukrainian", so: "Somali",
    am: "Amharic", sw: "Swahili", ha: "Hausa", yo: "Yoruba",
    ig: "Igbo", tw: "Twi", fa: "Farsi", tr: "Turkish",
    vi: "Vietnamese", th: "Thai", el: "Greek", nl: "Dutch",
    ro: "Romanian", hu: "Hungarian", cs: "Czech", hr: "Croatian",
    sr: "Serbian", bg: "Bulgarian", he: "Hebrew", km: "Khmer",
    my: "Burmese", ne: "Nepali", si: "Sinhala", ml: "Malayalam",
    te: "Telugu", kn: "Kannada", gu: "Gujarati", mr: "Marathi",
  };
  return map[code] || code;
};

/**
 * Build FAQPage JSON-LD for city/service pages
 */
export const buildFAQSchema = (faqs: { question: string; answer: string }[]) => ({
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faqs.map((faq) => ({
    "@type": "Question",
    name: faq.question,
    acceptedAnswer: {
      "@type": "Answer",
      text: faq.answer,
    },
  })),
});

/**
 * Generate city-specific FAQ items
 */
export const getCityFAQs = (city: string) => [
  {
    question: `What does a Personal Support Worker do in ${city}?`,
    answer: `A Personal Support Worker (PSW) in ${city} provides in-home care services including personal hygiene assistance, mobility support, companionship, meal preparation and medication reminders. All PSW Direct caregivers serving ${city} are credential-verified and police-checked.`,
  },
  {
    question: `How much does home care cost in ${city}?`,
    answer: `Home care through PSW Direct in ${city} starts at $40 per hour for personal care and companionship visits. Home care is booked in two-hour increments. Doctor escort and hospital discharge help are separate. Call the office to confirm current availability. There are no contracts, agency fees, or hidden charges.`,
  },
  {
    question: `Can I book overnight PSW care in ${city}?`,
    answer: `You can request overnight or extended visits in ${city} for non-clinical help. Neither availability, a caregiver who stays awake nor continuous coverage is guaranteed, and each shift must be confirmed by a suitable caregiver accepting it. In an emergency, call 911.`,
  },
  {
    question: `Can I request extended dementia-related support in ${city}?`,
    answer: `You can request non-clinical dementia-related daily support in ${city}, such as routines, companionship and personal care, including longer or overnight visits. Suitability is checked for each request, each shift is confirmed only after a caregiver accepts, and continuous coverage is not guaranteed. Customer support is available 24/7.`,
  },
  {
    question: `How do I book a Personal Support Worker in ${city}?`,
    answer: `1) Visit PSWDIRECT.CA and submit a request with your exact ${city} address, care needs and preferred time, 2) we check address coverage and suitability, 3) your visit is confirmed only after a suitable caregiver accepts. No contracts required; cancellations are non-refundable.`,
  },
];

/**
 * Generate service-specific FAQ items
 */
export const getServiceFAQs = (serviceLabel: string, city: string) => [
  {
    question: `What is ${serviceLabel.toLowerCase()} and who needs it?`,
    answer: `${serviceLabel} involves professional in-home support provided by a trained Personal Support Worker. It is ideal for seniors, individuals recovering from surgery, or anyone needing assistance with daily living activities in ${city}.`,
  },
  {
    question: `How much does ${serviceLabel.toLowerCase()} cost in ${city}?`,
    answer: `Home care in ${city} is $40 per hour in two-hour increments. Doctor escort and hospital discharge help are separate. Call the office to confirm current availability. Your final total is shown before you submit. Availability is not guaranteed; a visit is confirmed only if a suitable caregiver accepts.`,
  },
  {
    question: `Can I book ${serviceLabel.toLowerCase()} for my parent in ${city}?`,
    answer: `Yes, you can request ${serviceLabel.toLowerCase()} for a family member in ${city} through PSW Direct. Simply visit PSWDIRECT.CA, select "Someone Else," and provide the care details. The visit is confirmed only after a suitable caregiver accepts. All PSWs are vetted and police-checked.`,
  },
];

/**
 * SEO footer links (coverage, directory, join team)
 */
export const seoFooterLinks = [
  { to: "/psw-directory", label: "PSW Directory" },
  { to: "/coverage", label: "Coverage Map" },
  { to: "/join-team", label: "Become a PSW" },
  { to: "/guides", label: "Care Guides" },
  { to: "/ontario-psw-locations", label: "Ontario PSW Locations" },
];
