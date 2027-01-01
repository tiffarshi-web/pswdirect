import { isSitemapEligiblePath } from "./seoEligibilityManifest";
import type { PlanningFAQ } from "./homeCarePlanning";

/**
 * Family search intents mapped to real PSW Direct services. Wording only: this
 * never opens a route. Every city link is checked against the eligibility manifest.
 */
export interface CareNeed {
  id: string;
  /** How a family describes the situation. */
  situation: string;
  help: string;
  /** Existing local service family, when there is one. */
  service?: string;
  hub: string;
  hubLabel: string;
  localLabel: (place: string) => string;
}

export const CARE_NEEDS: CareNeed[] = [
  {
    id: "senior", situation: "My parent needs regular help to stay at home",
    help: "Planned visits for washing, meals, light tidying and company around the routine they already have.",
    service: "aging-in-place", hub: "/senior-home-care", hubLabel: "Senior home care in Ontario",
    localLabel: c => `Senior home care in ${c}`,
  },
  {
    id: "dementia", situation: "Memory loss is making ordinary days harder",
    help: "Calm, non-clinical help with familiar routines, meals and personal care, planned with the family.",
    service: "memory-care", hub: "/dementia-care-ontario", hubLabel: "Dementia care at home in Ontario",
    localLabel: c => `Dementia care at home in ${c}`,
  },
  {
    id: "respite", situation: "I am the main caregiver and I need a break",
    help: "Someone follows your routine for agreed hours while you rest, work or go out.",
    service: "family-caregiver-relief", hub: "/respite-care-ontario", hubLabel: "Respite care in Ontario",
    localLabel: c => `Respite care in ${c}`,
  },
  {
    id: "hospital", situation: "Someone is coming home from hospital",
    help: "Help with washing, dressing, meals and getting settled during the first days back.",
    service: "recovery-care", hub: "/home-care-after-hospital-discharge", hubLabel: "Home care after hospital discharge",
    localLabel: c => `Home care after a hospital stay in ${c}`,
  },
  {
    id: "surgery", situation: "Everyday tasks are hard after surgery",
    help: "Everyday, non-medical help within the surgical team's written limits. PSWs do not provide wound treatment or clinical care.",
    service: "post-surgery-care", hub: "/post-surgery-care-ontario", hubLabel: "Post-surgery home care in Ontario",
    localLabel: c => `Post-surgery home care in ${c}`,
  },
  {
    id: "fall", situation: "There has been a fall and everyday tasks feel risky",
    help: "What to do first, and help with washing, meals and moving around once a doctor has checked them.",
    hub: "/care-after-a-fall", hubLabel: "Care after a fall",
    localLabel: () => "Care after a fall",
  },
  {
    id: "alone", situation: "My parent lives alone and I worry between visits",
    help: "Plan visits around the riskiest parts of the day, and a backup for the hours between.",
    hub: "/care-for-seniors-living-alone", hubLabel: "Care for a parent living alone",
    localLabel: () => "Care for a parent living alone",
  },
  {
    id: "companionship", situation: "Someone needs company during the day",
    help: "Conversation, a shared meal and familiar activities at home.",
    service: "companion-care", hub: "/companionship-for-seniors", hubLabel: "Companionship for seniors",
    localLabel: c => `Companion care for seniors in ${c}`,
  },
  {
    id: "personal", situation: "Washing and dressing have become difficult",
    help: "Respectful help with bathing, grooming, dressing and the bathroom.",
    service: "personal-care-assistance", hub: "/help-with-bathing-elderly", hubLabel: "Help with bathing and dressing",
    localLabel: c => `Personal care at home in ${c}`,
  },
  {
    id: "overnight", situation: "Nights are the hardest part",
    help: "Overnight hours can be requested. Neither availability nor a caregiver who stays awake is guaranteed.",
    hub: "/overnight-home-care", hubLabel: "Overnight home care requests",
    localLabel: () => "Overnight home care requests in Ontario",
  },
];

/** Best open page for a need: the city's own service page, otherwise the Ontario page. */
export function careNeedLink(need: CareNeed, cityKey?: string, cityName?: string): { to: string; label: string } {
  const local = need.service && cityKey ? `/${need.service}-${cityKey}` : null;
  return local && cityName && isSitemapEligiblePath(local)
    ? { to: local, label: need.localLabel(cityName) }
    : { to: need.hub, label: need.hubLabel };
}

export interface LocalServiceCopy {
  heading: (city: string) => string;
  title: (city: string) => string;
  description: (city: string) => string;
  lead: string;
  situations: string[];
  /** Discharge-related pages may name verified local hospitals. */
  afterHospital?: boolean;
  faqs?: (city: string) => PlanningFAQ[];
}

const FIT = "$40/hour in 2-hour increments. Address and caregiver confirmed first.";

/** Search wording for the reviewed standard-care city pages. Topics without an entry keep their reviewed label. */
export const LOCAL_SERVICE_COPY: Record<string, LocalServiceCopy> = {
  "aging-in-place": {
    heading: c => `Senior Home Care in ${c}`,
    title: c => `Senior Home Care in ${c}: Help for a Parent | PSW Direct`,
    description: c => `Help for an elderly parent at home in ${c}: washing, meals, light tidying and company. ${FIT}`,
    lead: "When a parent wants to stay in their own home, the right help is usually a few specific tasks on specific days. A personal support worker can take on the ones that have become tiring or unsafe to do alone.",
    situations: ["Meals are being skipped or the fridge is empty", "Showers have become less frequent because the bathroom feels risky", "Laundry, dishes and mail are piling up", "You are driving over most days just to check in"],
    faqs: c => [{ q: `How many hours of senior home care should we start with in ${c}?`, a: "Start with the task that worries you most and book one or two visits a week around it. Two hours is the shortest home-care visit. Review the visit notes with your parent after the first two weeks, then add or remove hours." }],
  },
  "memory-care": {
    heading: c => `Dementia Care at Home in ${c}`,
    title: c => `Dementia Care at Home in ${c} | PSW Direct`,
    description: c => `Non-clinical dementia care at home in ${c}: familiar routines, meals, personal care and company. ${FIT}`,
    lead: "Living with dementia at home often depends on keeping the day familiar. A visit can cover meals, washing, dressing and company at the times of day that are hardest for the person and for you.",
    situations: ["Mornings or late afternoons have become difficult", "Meals, washing or changing clothes need gentle prompting", "Your loved one is unsettled when left without company", "You need time away and want the routine kept the same"],
    faqs: () => [{ q: "How should we introduce a new caregiver to someone with dementia?", a: "Plan to be there for the first part of the first visit. Use the person's preferred name, keep to their usual order of doing things, and leave a one-page note with what calms them, what upsets them and who to call." }],
  },
  "family-caregiver-relief": {
    heading: c => `Respite Care in ${c} for Family Caregivers`,
    title: c => `Respite Care in ${c} for Family Caregivers | PSW Direct`,
    description: c => `Respite care at home in ${c}: a PSW follows your routine while you rest, work or go out. ${FIT}`,
    lead: "If you are the one who does the meals, the washing and the worrying, respite care gives you planned hours off. The caregiver follows the routine you write down, in the home your loved one already knows.",
    situations: ["You have not had an uninterrupted afternoon in weeks", "You have your own appointment, shift or family event", "You share a home with the person you care for and need to sleep", "A brother, sister or helper who usually covers is away"],
    faqs: () => [{ q: "How far ahead should we book respite?", a: "As early as you can, especially for a fixed date such as an appointment. A visit is confirmed only when a caregiver accepts, so keep a backup plan until you have that confirmation." }],
  },
  "recovery-care": {
    heading: c => `Home Care After a Hospital Stay in ${c}`,
    title: c => `Home Care After a Hospital Stay in ${c} | PSW Direct`,
    description: c => `Care after hospital discharge in ${c}: help with washing, dressing, meals and moving around at home. ${FIT}`,
    lead: "The first days home are when small tasks feel biggest. Once your loved one is back in the house, a personal support worker can help with washing, dressing, meals and getting around while the care team directs recovery.",
    situations: ["The person lives alone or their partner cannot lift or help", "The stairs, shower or bed are harder to manage than before", "There are new instructions about activity or food to follow", "You can be there some of the time, but not every day"],
    afterHospital: true,
  },
  "post-surgery-care": {
    heading: c => `Post-Surgery Home Care in ${c}`,
    title: c => `Post-Surgery Home Care in ${c} | PSW Direct`,
    description: c => `Non-clinical help at home after surgery in ${c}: dressing, washing, meals and moving around. ${FIT}`,
    lead: "After surgery, the hard part at home is often the ordinary things: socks, showers, lunch and getting up from a chair. A personal support worker can help with those tasks within the limits your surgical team wrote down.",
    situations: ["Lifting, bending or reaching is restricted for now", "You need a hand to wash and dress safely", "Preparing meals means standing longer than you should", "Your usual helper has to go back to work"],
    afterHospital: true,
    faqs: () => [{ q: "Will the caregiver look after the wound or change dressings?", a: "No. PSWs do not provide wound treatment or clinical care. Before you go home, ask the surgical team who will look after the wound and who to call about it. A PSW visit covers everyday tasks such as washing, dressing and meals." }],
  },
  "companion-care": {
    heading: c => `Companion Care for Seniors in ${c}`,
    title: c => `Companion Care for Seniors in ${c} | PSW Direct`,
    description: c => `Companionship for a senior at home in ${c}: conversation, shared meals and familiar hobbies. ${FIT}`,
    lead: "Some people do not need much hands-on help. They need someone to talk to, eat with and enjoy the day with. A companion visit can also include light tasks such as making lunch or tidying the kitchen.",
    situations: ["A parent has stopped going out or seeing friends", "Meals are lonely and easy to skip", "Family lives too far away to visit during the week", "You would like a second pair of eyes on how they are managing"],
  },
  "personal-care-assistance": {
    heading: c => `Personal Care at Home in ${c}`,
    title: c => `Personal Care at Home in ${c}: Bathing, Dressing | PSW Direct`,
    description: c => `Help with bathing, dressing, grooming and toileting at home in ${c}. ${FIT}`,
    lead: "Needing help to wash or dress is personal, and it works best when the person stays in charge of how it is done. Tell us their routine, what they can do themselves and what they would like help with.",
    situations: ["Getting in and out of the bath or shower no longer feels safe", "Buttons, socks and shoes take too long or cause pain", "Getting to the bathroom in time has become a worry", "The person would rather not have family help with washing"],
    faqs: () => [{ q: "Can we ask for a female or male caregiver?", a: "Yes, you can choose a gender preference when you book. It is treated as a preference, so check who has accepted before the visit." }],
  },
};

/** Natural link wording for a local service page, falling back to its reviewed label. */
export const localServiceLinkLabel = (service: string, label: string, city: string): string => {
  const need = CARE_NEEDS.find(n => n.service === service);
  return need ? need.localLabel(city) : label;
};

/** Questions families ask on city home-care pages, beyond the shared price and coverage answers. */
export const cityPrivateCareFAQs = (place: string): PlanningFAQ[] => [
  { q: `Is this private home care in ${place}?`, a: "Yes. Families book and pay PSW Direct for the visit. It is separate from publicly funded home care, which Ontario Health atHome arranges after an assessment. Some families use both, so tell us about any existing care visits." },
  { q: `Can I request overnight hours in ${place}?`, a: "Yes, overnight hours can be requested at the same home-care rate. Neither availability nor a caregiver who stays awake is guaranteed. Each night is confirmed separately when a caregiver accepts, so say what the night involves and keep a backup plan." },
];

/** Service families the Ontario directory pages link to. City links are filtered by the manifest. */
export const DIRECTORY_SERVICES: { key: string; label: string }[] = [
  { key: "aging-in-place", label: "Senior Home Care" },
  { key: "memory-care", label: "Dementia Care at Home" },
  { key: "family-caregiver-relief", label: "Respite Care" },
  { key: "recovery-care", label: "Care After a Hospital Stay" },
  { key: "post-surgery-care", label: "Post-Surgery Home Care" },
  { key: "companion-care", label: "Companion Care" },
  { key: "personal-care-assistance", label: "Personal Care" },
  { key: "mobility-assistance", label: "Mobility Assistance" },
  { key: "doctor-escort", label: "Doctor Escort (call first)" },
];

/** Keeps only cities whose page in the given family is open. */
export const openCities = <T extends { key: string }>(prefix: string, cities: T[]): T[] =>
  cities.filter(city => isSitemapEligiblePath(`/${prefix}-${city.key}`));
