import HighConvertLandingPage, { type HighConvertPageConfig } from "./HighConvertLandingPage";

const ASK_FIRST = "PSW Direct visits are paid for privately. We cannot confirm coverage or repayment under any insurance or benefit plan, so ask your plan before you book.";

const SHARED_FAQS = [
  { question: "What should I ask my plan?", answer: "Ask whether it covers personal support at home, whether you need a doctor's note or approval first, what the limits are, and what a receipt must show." },
  { question: "What does home care cost?", answer: "Home care is $40/hour in 2-hour increments. Applicable tax and your total are shown before you submit." },
  { question: "What about Veterans Affairs Canada?", answer: "Veterans Affairs Canada decides what is covered. Ask about your own file, get any approval in writing, and call our office before you book." },
];

const page = (slug: string, name: string, title: string, headline: string, first: { question: string; answer: string }): HighConvertPageConfig => ({
  slug, headline,
  title: `${title} | PSW Direct`,
  description: `${headline}. ${ASK_FIRST}`,
  subheadline: ASK_FIRST,
  breadcrumbTrail: [{ name: "Home Care", url: "/home-care-ontario" }, { name, url: `/${slug}` }],
  faqs: [first, ...SHARED_FAQS],
});

const pages: Record<string, HighConvertPageConfig> = {
  "home-care-covered-by-insurance": { ...page("home-care-covered-by-insurance", "Insurance Coverage", "Home Care and Insurance in Ontario", "Home Care and Insurance: Ask Before You Book",
    { question: "Is home care covered by insurance?", answer: "It depends on the plan. Only your insurer can tell you whether a visit is covered and how much it would repay." }) },
  "blue-cross-home-care-coverage": { ...page("blue-cross-home-care-coverage", "Blue Cross", "Blue Cross and Home Care", "Blue Cross and Home Care: What to Ask",
    { question: "Does Blue Cross cover PSW visits?", answer: "Plans differ. Call Blue Cross with your policy number and ask about personal support at home. We cannot answer for your plan." }) },
  "home-care-direct-billing-ontario": { ...page("home-care-direct-billing-ontario", "Billing", "Home Care Billing in Ontario", "Home Care Billing: How Payment Works",
    { question: "Does PSW Direct bill my plan directly?", answer: "Do not assume it. Call the office before you book to ask how payment would work in your situation." }) },
  "private-home-care-insurance-claims": { ...page("private-home-care-insurance-claims", "Insurance Claims", "Private Home Care Insurance Claims", "Private Home Care Claims: Check First",
    { question: "Will my claim be accepted?", answer: "Your insurer decides. Ask what it needs on a receipt before the first visit, because we cannot promise that a claim will be accepted." }) },
};

export const insurancePageSlugs = Object.keys(pages);

const InsuranceSEOPage = ({ slug }: { slug: string }) => {
  const config = pages[slug];
  if (!config) return null;
  return <HighConvertLandingPage config={config} />;
};

export default InsuranceSEOPage;
