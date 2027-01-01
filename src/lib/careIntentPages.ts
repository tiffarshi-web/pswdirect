import type { PlanningFAQ } from "./homeCarePlanning";
import { POST_SURGERY_SCOPE_NOTE } from "./officeConfirmedServices";

/**
 * Ontario pages for how families search for in-home care. Each page answers a
 * different question. Rules: non-clinical tasks only, $40/hour in 2-hour
 * increments, no availability, insurance, savings or local-staff claims.
 */
export interface CareIntentPageConfig {
  title: string;
  description: string;
  h1: string;
  intro: string;
  sections: { heading: string; paragraphs?: string[]; table?: { caption: string; head: string[]; rows: string[][] }; bullets?: string[]; source?: { label: string; href: string } }[];
  faqs: PlanningFAQ[];
  /** Information about care PSW Direct does not provide: no price, booking button or city links. */
  informationOnly?: { contactLabel: string; contactHref: string; note: string };
  /** City links: a local service family, the city home-care pages or the PSW city pages. */
  cityLinks?: { service: string; label: (city: string) => string };
  related: { to: string; label: string }[];
}

const HOME = { service: "home-care", label: (c: string) => `Home care in ${c}` };
const PSW = { service: "personal-support-worker", label: (c: string) => `Hire a PSW in ${c}` };
const SENIOR = { service: "aging-in-place", label: (c: string) => `Senior home care in ${c}` };
const AFTER_HOSPITAL = { service: "recovery-care", label: (c: string) => `Care after a hospital stay in ${c}` };
const SURGERY = { service: "post-surgery-care", label: (c: string) => `Post-surgery home care in ${c}` };
const COMPANION = { service: "companion-care", label: (c: string) => `Companion care in ${c}` };
const MOBILITY = { service: "mobility-assistance", label: (c: string) => `Help moving around at home in ${c}` };
const PERSONAL = { service: "personal-care-assistance", label: (c: string) => `Personal care in ${c}` };

const L = {
  private: { to: "/private-home-care-ontario", label: "Private home care in Ontario" },
  psw: { to: "/personal-support-worker", label: "Hire a personal support worker" },
  senior: { to: "/senior-home-care", label: "Senior home care" },
  parents: { to: "/help-for-elderly-parents-at-home", label: "Help for elderly parents at home" },
  alone: { to: "/care-for-seniors-living-alone", label: "Care for a parent living alone" },
  fall: { to: "/care-after-a-fall", label: "Care after a fall" },
  palliative: { to: "/palliative-care-at-home", label: "Palliative care at home: who provides it" },
  dementia: { to: "/dementia-care-ontario", label: "Dementia care at home" },
  respite: { to: "/respite-care-ontario", label: "Respite care for family caregivers" },
  hospital: { to: "/home-care-after-hospital-discharge", label: "Home care after hospital discharge" },
  surgery: { to: "/post-surgery-care-ontario", label: "Post-surgery home care" },
  overnight: { to: "/overnight-home-care", label: "Overnight home care requests" },
  companion: { to: "/companionship-for-seniors", label: "Companionship for seniors" },
  bathing: { to: "/help-with-bathing-elderly", label: "Help with bathing and dressing" },
  cost: { to: "/home-care-cost-ontario", label: "Home care costs per hour" },
  pswCost: { to: "/psw-hourly-rate", label: "PSW cost per hour in Ontario" },
  insurance: { to: "/is-home-care-covered-by-insurance", label: "Questions to ask about coverage" },
  tasks: { to: "/in-home-care-services", label: "What a visit can include" },
  pickup: { to: "/hospital-discharge-care", label: "Help on hospital discharge day: what to ask" },
  directory: { to: "/psw-directory", label: "Browse approved PSWs" },
  signs: { to: "/guides/signs-your-parent-needs-home-care", label: "Signs a parent may need help" },
  hire: { to: "/guides/how-to-hire-a-personal-support-worker", label: "How to hire a PSW" },
  checklist: { to: "/guides/hospital-discharge-checklist", label: "Hospital discharge checklist" },
};

const ONTARIO_HOME_CARE = { label: "Ontario government: home and community care", href: "https://www.ontario.ca/page/home-community-care" };
const ONTARIO_PALLIATIVE = { label: "Ontario government: palliative and end-of-life care", href: "https://www.ontario.ca/page/palliative-and-end-life-care" };
const OHAH_REFERRAL = { label: "Ontario Health atHome: making a referral", href: "https://www.ontariohealthathome.ca/making-a-referral/" };

export const CARE_INTENT_PAGES: Record<string, CareIntentPageConfig> = {
  // ---------- Private home care and "near me" ----------
  "private-home-care-near-me": {
    title: "Private Home Care Near Me: How to Compare | PSW Direct",
    description: "Comparing private home care near you in Ontario? Check the minimum visit, hourly rate, tax and who confirms the caregiver. PSW Direct is $40/hour.",
    h1: "Private Home Care Near You: What to Compare",
    intro: "Search results for private home care can look alike. The differences show up in the details: the shortest visit you can book, what the hourly rate leaves out, and who tells you that a caregiver is really coming to your address.",
    sections: [
      { heading: "Five things to ask any provider", bullets: ["What is the shortest visit, and is it the same every day of the week?", "Is tax included in the hourly rate, and are there rush or travel fees?", "What happens if I cancel or need to change the time?", "How are caregivers screened before they are approved?", "How will I be told that someone has accepted the visit?"] },
      { heading: "How PSW Direct answers them", paragraphs: ["Home care is $40/hour with a 2-hour minimum, booked in 2-hour increments. Any applicable tax or rush fee appears in your total before you submit. Cancellations are non-refundable.", "Caregivers complete a police check and credential review before approval. A visit is confirmed only when a caregiver accepts it, and we do not promise that every address or time can be filled."] },
      { heading: "Near you means near your door", paragraphs: ["A city name in a search result is not proof of coverage. Enter the exact care address, including the unit number and entry instructions, so travel can be checked for that home."] },
    ],
    faqs: [
      { q: "How do I check whether you cover my address?", a: "Enter the care address in the booking form or call us. Coverage is confirmed for that address and time when a suitable caregiver accepts." },
      { q: "Is the closest caregiver always assigned?", a: "No. Distance matters, but so do the tasks, the schedule, language or gender preferences and who accepts the request." },
      { q: "What if nobody accepts?", a: "Then the visit is not confirmed. Keep another plan in place until you see the confirmation, and call us to talk about other dates or hours." },
    ],
    cityLinks: HOME,
    related: [L.private, L.cost, L.hire, L.directory],
  },
  "private-home-care-ontario": {
    title: "Private Home Care in Ontario: $40/hour PSW Visits | PSW Direct",
    description: "Private home care in Ontario you book yourself, for you or a parent in another city. $40/hour in 2-hour increments. Your address is confirmed first.",
    h1: "Private Home Care in Ontario",
    intro: "Private home care means you choose the tasks, the days and the hours, and pay for the visits yourself. You do not need a referral. PSW Direct takes your request and confirms it once a suitable personal support worker accepts.",
    sections: [
      { heading: "When families choose private care", bullets: ["They need help now while an assessment for public home care is under way", "Public visits cover some tasks, but not evenings, meals or company", "They want to pick the time of day instead of being given a window", "A family caregiver needs planned time off"] },
      { heading: "What you are paying for", paragraphs: ["The rate covers a personal support worker's time in the home, doing the non-clinical tasks agreed in the booking. Two hours is the shortest home-care visit, so the smallest booking is $80 before any applicable tax. A four-hour visit is $160.", "It does not cover nursing, wound care, medication management or rehabilitation. Doctor escort and hospital pickup are not part of a home-care visit. Call the office to confirm whether they are currently available."] },
      { heading: "Private and public home care can work together", paragraphs: ["If you qualify, the Ontario government pays for home care arranged through Ontario Health atHome. You can also pay for your own care through a private company. If you use both, share the public visit times so the two do not overlap."],
        table: { caption: "Publicly funded care is arranged by Ontario Health atHome, not by PSW Direct.", head: ["Compare", "Private visit with PSW Direct", "Publicly funded home care"], rows: [
          ["How it starts", "You send a request. No referral is needed", "A referral, which family can make with the person's consent"],
          ["Who sets the hours", "You do, in 2-hour increments", "A care coordinator, after an assessment"],
          ["Who pays", "You do", "The Ontario government, if the person qualifies"],
          ["What it can include", "Non-clinical personal care, meals and company", "Personal support and, depending on the assessment, nursing or therapy"],
          ["When it is certain", "When a caregiver accepts the visit", "When the care coordinator confirms the plan"],
        ] }, source: ONTARIO_HOME_CARE },
      { heading: "Booking for a parent in another city", paragraphs: ["Many people who book do not live with the person receiving care. You can arrange the visit, set the tasks and read the care sheet afterwards. Have these ready:"], bullets: ["The full care address, buzzer or lockbox instructions and where to park", "A phone number for your parent and one for someone nearby", "A short list of tasks in order of importance", "Written instructions from the hospital, pharmacy or care team, if there are any"] },
      { heading: "Coverage differs from place to place", paragraphs: ["Bookings are open in Ontario, but that is not a promise of service at every address. Smaller and more remote communities can involve longer travel, so offer more than one possible date."] },
    ],
    faqs: [
      { q: "Do I need a doctor's referral for private home care?", a: "No. You can request a visit yourself, or for a parent, partner or relative." },
      { q: "Do I have to sign up for a set number of hours?", a: "No long-term contract is required. You book visits in 2-hour increments. Cancellations are non-refundable, so check the date and time before you submit." },
      { q: "Will I know the total before I book?", a: "Yes. The rate, any applicable tax and the total are shown before you submit. Requests marked ASAP may include a rush fee, which is also shown." },
      { q: "Can I pay for my parent's care from another city?", a: "Yes. The person who books can be different from the person receiving care. Enter your parent's details and care address in the request." },
      { q: "Can visits be arranged outside Ontario?", a: "Not at this time. Bookings are open for Ontario addresses only." },
    ],
    cityLinks: { service: "home-care", label: c => `Private home care in ${c}` },
    related: [L.cost, L.tasks, L.senior, L.respite, L.psw, L.parents],
  },
  "private-caregiver": {
    title: "Hire a Private Caregiver in Ontario: What to Know | PSW Direct",
    description: "Hiring a private caregiver yourself or booking through a service? See what you take on either way. PSW Direct visits are $40/hour in 2-hour increments.",
    h1: "Hiring a Private Caregiver in Ontario",
    intro: "You can hire a caregiver on your own or book visits through a service. Both can work. The difference is who handles screening, scheduling, payment and the day someone is sick.",
    sections: [
      { heading: "If you hire someone directly", bullets: ["You check references, training and police checks yourself", "You agree on pay, hours and time off, and may have duties as an employer", "You find a replacement when they are ill or away", "You decide how visits are recorded and shared with the family"] },
      { heading: "If you book through PSW Direct", bullets: ["Caregivers go through a police check and credential review before approval", "You pay $40/hour for the visits you book, in 2-hour increments", "The visit is recorded in a care sheet", "Each visit still needs a caregiver to accept it, so no visit is guaranteed"] },
      { heading: "If seeing the same person matters", paragraphs: ["Say so in your request. A familiar face helps, particularly with personal care or memory loss. It depends on that caregiver's schedule and is not something we can promise."] },
    ],
    faqs: [
      { q: "Is a private caregiver the same as a PSW?", a: "Not always. \"Caregiver\" can mean anyone who helps, including family. A personal support worker has completed training to help with daily living and personal care." },
      { q: "Can a private caregiver give medication?", a: "PSW Direct caregivers can remind someone to take medication they manage themselves. They do not administer or change medication." },
      { q: "Can I meet the caregiver first?", a: "You can call us with questions before booking. For a first visit, plan to be home for the start so you can go through the routine together." },
    ],
    cityLinks: PSW,
    related: [L.hire, L.private, L.directory, L.cost],
  },
  "psw-near-me": {
    title: "PSW Near Me: Hire a PSW for Home Care in Ontario | PSW Direct",
    description: "Looking for a PSW near you for a parent or partner? See how a request is matched and confirmed at your address. $40/hour in 2-hour increments.",
    h1: "Find a PSW Near You in Ontario",
    intro: "This page is for families who want to hire a PSW, not for job seekers. Tell us the address, the tasks and the time, and your request goes to approved personal support workers who can reach you.",
    sections: [
      { heading: "How a PSW is found for your address", bullets: ["You enter the care address, tasks, date and hours", "Eligible caregivers within reach see the request with the general area only", "A caregiver accepts, and only then is your visit confirmed", "The accepted caregiver receives the exact address and your instructions"] },
      { heading: "What the profiles tell you, and what they do not", paragraphs: ["The directory shows approved caregivers by first name, city and languages. It helps you see who works with PSW Direct in your area. It is not a live calendar, and a profile does not mean that person is free on your date."] },
      { heading: "What approval does and does not tell you", paragraphs: ["Before approval, caregivers complete a police check and credential review. That is a check of documents. It does not certify a specialist skill such as dementia training, and it does not tell you how someone handles a particular transfer. Put the experience that matters to you in the request."] },
      { heading: "Before you cancel your other plans", bullets: ["The visit shows a caregiver has accepted, not only that it was submitted", "The date, start time and address are exactly right", "The task that worries you most is written in the request", "Someone can be reached by phone for the whole visit"] },
      { heading: "Looking for PSW work instead?", paragraphs: ["Caregivers who want to join PSW Direct should use the PSW sign-up page. The booking form is for people who need care."] },
    ],
    faqs: [
      { q: "How quickly can a PSW come?", a: "You can ask for any date, including today, but short-notice visits are not guaranteed. The visit is confirmed when a caregiver accepts." },
      { q: "Can I ask for a PSW who speaks our language?", a: "Yes, add a language preference. We try to match it, but it is not guaranteed. The language pages show where a language is currently listed." },
      { q: "How much does a PSW cost?", a: "Home care is $40/hour, booked in 2-hour increments. Any applicable tax and the total are shown before you submit." },
    ],
    cityLinks: PSW,
    related: [L.directory, L.psw, { to: "/languages", label: "PSW languages in Ontario" }, L.private],
  },
  "personal-support-worker-near-me": {
    title: "Personal Support Worker Near Me: First Visit Guide | PSW Direct",
    description: "Booking a personal support worker near you for the first time? What to prepare, what to expect and how the visit is confirmed. $40/hour in Ontario.",
    h1: "A Personal Support Worker Near You: Planning the First Visit",
    intro: "Letting someone new into the house is a big step. A little preparation makes the first visit calmer for the person receiving care and more useful for you.",
    sections: [
      { heading: "The day before", bullets: ["Check that your booking shows an accepted caregiver", "Write down the routine and put the most important task first", "Set out clothing, towels, supplies and any equipment that is normally used", "Tell your loved one who is coming, when, and what they will help with"] },
      { heading: "During the first visit", paragraphs: ["Show the caregiver the bathroom, kitchen, exits and emergency contacts. Let your loved one explain what they like to do for themselves. Personal care always needs their consent, even when a family member has booked it."] },
      { heading: "Afterwards", paragraphs: ["Read the care sheet and ask your loved one how it felt. Use what you learned to change the task list, the time of day or the length of the next visit."] },
    ],
    faqs: [
      { q: "What should I do if the first visit does not go well?", a: "Call us and explain what happened. For the next visit you can change the tasks, timing or preferences." },
      { q: "Should a family member be there?", a: "It helps for the first visit, especially if the person has memory loss or finds change difficult. It is not required if entry and contacts are arranged." },
      { q: "What can a personal support worker not do?", a: "PSWs do not provide nursing, wound care, medication management or rehabilitation. In an emergency, call 911." },
    ],
    cityLinks: PSW,
    related: [L.tasks, { to: "/psw-near-me", label: "How a PSW near you is matched" }, L.bathing, L.hire],
  },
  "home-care-near-me": {
    title: "Home Care Near Me: Check Your Ontario Address | PSW Direct",
    description: "Find out how home care near you is confirmed for your exact Ontario address, what to include and what to do if it is not covered. $40/hour.",
    h1: "Home Care Near You in Ontario",
    intro: "The honest answer to \"is there home care near me?\" depends on your street, your hours and the tasks. Here is how to get a clear answer for your address, and where else to look if we cannot help.",
    sections: [
      { heading: "Get a clear answer for your address", bullets: ["Use the address where the care will happen, not your own if you live elsewhere", "Include the unit, buzzer, parking and any stairs", "Offer a second date or a wider time window if you can", "List the tasks, equipment and transfers so the fit can be checked"] },
      { heading: "Choose your city for local planning notes", paragraphs: ["City pages below cover practical points such as rural access, shared households and nearby communities. They do not mean a caregiver is based there. Your address still has to be confirmed."] },
      { heading: "If we cannot cover your address", paragraphs: ["Contact Ontario Health atHome to ask about publicly funded home care and local community services such as meal delivery, friendly visiting and adult day programs. Anyone can make a referral with the person's consent."], source: { label: "Ontario Health atHome: making a referral", href: "https://ontariohealthathome.ca/making-a-referral/" } },
    ],
    faqs: [
      { q: "Is home care available in my town?", a: "Requests are accepted from Ontario addresses, but a page for your town is not a promise of service. Coverage is confirmed when a caregiver accepts your request." },
      { q: "Is support open late?", a: "Customer support is available 24 hours a day, 7 days a week. That is help with your request, not a guarantee of a care visit at any hour." },
      { q: "What is the shortest visit?", a: "Two hours. Home care is $40/hour and booked in 2-hour increments." },
    ],
    cityLinks: HOME,
    related: [{ to: "/cities", label: "All Ontario city pages" }, L.private, L.senior, L.cost],
  },
  "caregiver-near-me": {
    title: "Caregiver Near Me: Questions to Ask First | PSW Direct",
    description: "Looking for a caregiver near you in Ontario? Questions to ask before someone comes into the home, and how PSW Direct answers them. $40/hour.",
    h1: "Finding a Caregiver Near You: Questions to Ask First",
    intro: "Being close by is a good start. Being right for the person matters more. These questions help you judge whether a caregiver suits your family before you rely on them.",
    sections: [
      { heading: "About the caregiver", bullets: ["Have they helped with these tasks before, such as transfers or bathing?", "Are they comfortable with pets, stairs or smokers in the home?", "Which language do they use most comfortably?", "What will they do if the person says no to help?"] },
      { heading: "About the arrangement", bullets: ["Who confirms the visit, and how will you hear about changes?", "Who is reachable during the visit, and who takes over at the end?", "Where will notes be kept so the family can read them?"] },
      { heading: "How PSW Direct handles this", paragraphs: ["Caregivers complete a police check and credential review before approval. You list tasks, equipment and preferences in the request, and a caregiver decides whether they can accept. After the visit, the care sheet records what was done."] },
    ],
    faqs: [
      { q: "Can I book a caregiver for a few hours a week?", a: "Yes. Visits start at 2 hours and there is no long-term contract. Each visit is confirmed separately." },
      { q: "Can a caregiver drive my parent to appointments?", a: "Do not plan on it. Driving is not part of a home-care visit. Call the office to ask whether doctor escort is currently available, and arrange the ride another way until it is confirmed." },
      { q: "Are caregivers trained in dementia care?", a: "We do not claim specialist dementia training for every caregiver. Describe the person's needs so the fit can be considered before anyone accepts." },
    ],
    cityLinks: PSW,
    related: [{ to: "/private-caregiver", label: "Hiring a private caregiver" }, L.companion, L.dementia, L.hire],
  },
  "personal-support-worker": {
    title: "Personal Support Worker at Home in Ontario: Hire a PSW | PSW Direct",
    description: "Hire a personal support worker to help at home in Ontario. What a PSW does, what a two-hour visit looks like and how it is confirmed. $40/hour.",
    h1: "Hire a Personal Support Worker for Help at Home",
    intro: "A personal support worker, or PSW, helps with the parts of daily life that illness, age or injury have made harder. You can hire one through PSW Direct for a single visit or for regular visits.",
    sections: [
      { heading: "What a PSW can help with", bullets: ["Bathing, grooming, dressing and using the bathroom", "Moving around the home with familiar aids", "Preparing meals and light, care-related tidying", "Reminders for medication the person takes themselves", "Company and a familiar routine"] },
      { heading: "What a two-hour visit at home can look like", bullets: ["First 15 minutes: hello, read the notes, check how the night went", "Next hour: wash, dress and get settled in a favourite chair", "Next half hour: breakfast or lunch, dishes and a reminder to take medication", "Last 15 minutes: tidy up, put the phone and water within reach, and record the visit"] },
      { heading: "Hands-on help, or someone close by", paragraphs: ["\"Needs help with bathing\" can mean a steady arm in the shower or just a person in the next room. Say which one it is, because it affects who is suitable.", "Then describe the home, so the first visit starts well:"], bullets: ["Bathroom: tub or walk-in shower, grab bars, bath chair", "Transfers: how the person gets out of bed and off the toilet now, and who helps", "Stairs, pets, smoking and where supplies are kept", "What they like to do without help, so nobody takes it over"] },
      { heading: "What needs someone else", paragraphs: ["Nursing, wound care, injections, medication changes and rehabilitation exercises belong with a regulated health professional. If you are not sure which you need, read our guide to the difference between a PSW and a nurse."] },
      { heading: "How PSWs are screened", paragraphs: ["Before approval, caregivers complete a police check and credential review. Screening is not a promise about any one visit, so tell us about transfers, equipment or behaviour that calls for specific experience."] },
    ],
    faqs: [
      { q: "What is the minimum booking for a PSW?", a: "Two hours. Home care is $40/hour, booked in 2-hour increments, so the shortest visit is $80 before any applicable tax." },
      { q: "Do I need a PSW, a companion or a cleaner?", a: "Choose a PSW when someone needs hands-on help with washing, dressing or moving around. Company and light, care-related tidying can be part of the same visit. For a deep clean, hire a cleaning service." },
      { q: "Can one PSW help with lifting?", a: "It depends on the person, the equipment and the written transfer instructions. Some transfers need two people or a lift. Describe this before you book." },
      { q: "Can a PSW come with us to the doctor?", a: "That is called doctor escort, and it is not part of a home-care visit. Call the office to confirm whether it is currently available before you count on it." },
    ],
    cityLinks: PSW,
    related: [{ to: "/guides/psw-vs-nurse-difference", label: "PSW or nurse: which do you need?" }, L.directory, L.bathing, L.pswCost],
  },
  "caregiver-services": {
    title: "Caregiver Services in Ontario: Who Does What | PSW Direct",
    description: "Family caregiver, companion, PSW or nurse? See which kind of caregiver fits your situation, and what PSW Direct offers at $40/hour in Ontario.",
    h1: "Caregiver Services in Ontario: Who Does What",
    intro: "\"Caregiver\" covers a lot of different people. Knowing who does what saves you from booking the wrong kind of help.",
    sections: [
      { heading: "The main kinds of help", bullets: ["Family caregiver: a relative or friend who gives unpaid care, often every day", "Companion: company, conversation, meals and light tasks", "Personal support worker: hands-on help with washing, dressing, mobility and daily routines", "Nurse: assessment, wound care, injections and medication, arranged through the health system or a nursing provider"] },
      { heading: "What PSW Direct offers", paragraphs: ["Our home-care visits cover the middle two: companionship and personal support, in the same visit if you need both. The rate is the same, $40/hour in 2-hour increments."] },
      { heading: "Supporting the family caregiver", paragraphs: ["If a relative already does most of the work, the most useful service may be a few planned hours off. A respite visit follows their routine so they can rest without rearranging everything."] },
    ],
    faqs: [
      { q: "Can one visit include companionship and personal care?", a: "Yes. List every task you would like and put the essential ones first, so they fit within the hours you book." },
      { q: "Do you provide nurses for home visits?", a: "This page covers non-clinical home care only. For nursing at home, ask the hospital team, your family doctor or Ontario Health atHome." },
      { q: "Is there a contract?", a: "No long-term contract. Cancellations are non-refundable, so confirm your dates before submitting." },
    ],
    cityLinks: PSW,
    related: [L.palliative, L.companion, L.respite, L.psw, L.tasks],
  },
  "in-home-care": {
    title: "What Is In-Home Care? What Happens in a Visit | PSW Direct",
    description: "In-home care explained: what happens during a 2-hour or 4-hour visit, what stays with the family and what it costs. $40/hour in Ontario.",
    h1: "In-Home Care: What Happens During a Visit",
    intro: "In-home care is practical help in the place where someone already lives. If you have never booked it, it helps to picture what fits into a visit.",
    sections: [
      { heading: "A 2-hour morning visit might include", bullets: ["Help getting up, washing and dressing at the person's own pace", "Breakfast and a reminder for medication they take themselves", "Dishes, making the bed and a tidy bathroom"] },
      { heading: "A 4-hour visit leaves room for", bullets: ["A shower day without rushing", "Lunch together, and something prepared for later", "The client's laundry", "Conversation, music, cards or a walk around the house"] },
      { heading: "What stays with the family", paragraphs: ["Someone still needs to be the main contact, keep supplies in the house and arrange help between visits. A visit covers only the agreed hours. It does not mean the person is safe to be alone the rest of the time."] },
    ],
    faqs: [
      { q: "How much would two visits a week cost?", a: "Two 2-hour visits come to $160 a week, and two 4-hour visits come to $320, before any applicable tax. Your total is shown before you submit." },
      { q: "Can the visit be shorter than two hours?", a: "No. Home care is booked in 2-hour increments. Group several small tasks into one visit to make good use of the time." },
      { q: "What if needs change partway through?", a: "The caregiver works within the agreed tasks and hours. Call us about changing future visits, and call 911 in an emergency." },
    ],
    cityLinks: HOME,
    related: [L.tasks, L.senior, L.cost, L.private],
  },
  "in-home-care-ontario": {
    title: "In-Home Care in Ontario: Public and Private Options | PSW Direct",
    description: "How in-home care works in Ontario: who arranges publicly funded care, when families pay privately and how to combine both. Private visits $40/hour.",
    h1: "In-Home Care in Ontario: Your Public and Private Options",
    intro: "Ontario families usually have two routes to help at home. One is publicly funded and based on an assessment. The other is care you pay for yourself. Many use both.",
    sections: [
      { heading: "Publicly funded home care", paragraphs: ["Ontario Health atHome assesses needs, decides who is eligible and builds a care plan. If the person qualifies, the Ontario government pays. Services can include nursing, personal support and therapy, depending on the assessment."], source: ONTARIO_HOME_CARE },
      { heading: "Private home care", paragraphs: ["You decide the tasks and hours and pay for them. No assessment is needed to request a visit from PSW Direct. It covers non-clinical help only, so nursing and therapy still come from the care team."] },
      { heading: "Using both without confusion", bullets: ["Keep one calendar that shows every visit", "Decide which visits cover washing, meals or company", "Give both the same written instructions", "Name one family contact for all providers"] },
    ],
    faqs: [
      { q: "How do I ask for publicly funded home care?", a: "Call Ontario Health atHome at 1-833-515-1234. You can call for yourself, or for someone else with their consent." },
      { q: "Do I have to wait for the assessment before booking privately?", a: "No. You can request private visits at any time and adjust them once you know which public services are approved." },
      { q: "Does OHIP pay for PSW Direct visits?", a: "No. PSW Direct visits are paid privately. Publicly funded care is arranged through Ontario Health atHome." },
    ],
    cityLinks: HOME,
    related: [L.palliative, L.private, L.insurance, L.hospital, L.cost],
  },
  "in-home-care-services": {
    title: "In-Home Care Services: What a PSW Visit Includes | PSW Direct",
    description: "The full list of in-home care tasks you can request in Ontario, what is not included and which services are priced separately. $40/hour.",
    h1: "In-Home Care Services: What You Can Request",
    intro: "Use this list to build your request. Pick the tasks that matter most and check the limits, so the visit matches what your loved one needs.",
    sections: [
      { heading: "Included in a home-care visit", bullets: ["Personal care: bathing, grooming, dressing and toileting", "Mobility: getting up, moving between rooms and using familiar aids", "Meals: preparing food and following written dietary instructions", "Light housekeeping: dishes, the client's laundry and tidying their living space", "Companionship: conversation, hobbies and company at meals", "Reminders for medication the client takes themselves"] },
      { heading: "Ask the office first", bullets: ["Doctor escort: someone to go with a person to a medical appointment", "Hospital discharge help: support on the day someone leaves hospital"], paragraphs: ["These are not part of a home-care visit. Call the office to confirm whether they are currently available before you make plans."] },
      { heading: "Not included", bullets: ["Nursing, injections, wound care and medication management", "Rehabilitation exercises and clinical assessment", "Deep cleaning, repairs, yard work and heavy lifting", "Emergency response"] },
    ],
    faqs: [
      { q: "How many tasks fit in one visit?", a: "It depends on the person's pace. A shower, dressing and breakfast can fill two hours. Put the essential tasks first and add time if the list is long." },
      { q: "Can I change the tasks after booking?", a: "Call us as early as possible. The caregiver accepted the visit based on the original tasks, so changes need to be checked." },
      { q: "Do you do grocery shopping or errands?", a: "Plan home care around tasks inside the home. Call before booking if you need something outside it, and we will tell you whether it can be requested." },
    ],
    cityLinks: HOME,
    related: [L.bathing, L.companion, L.pickup, { to: "/doctor-escort-service", label: "Doctor escort service" }, L.cost],
  },

  // ---------- Senior and elder care ----------
  "senior-home-care": {
    title: "Senior Home Care in Ontario: Plan the Right Hours | PSW Direct",
    description: "Senior home care in Ontario: match visit times to the hard parts of the day, start small and review. $40/hour in 2-hour increments.",
    h1: "Senior Home Care in Ontario",
    intro: "Good senior home care starts with the day your parent already has. Find the two or three points where things go wrong, then put help there.",
    sections: [
      { heading: "Match the visit to the hard part of the day", bullets: ["Morning: washing, dressing and breakfast", "Midday: a proper lunch, company and light tidying", "Evening: supper, changing for bed and preparing for the night", "Once a week: a longer visit for a shower, laundry and fresh sheets"] },
      { heading: "Start small and review", paragraphs: ["Begin with one or two visits a week. After two weeks, read the care sheets together and ask what helped. It is easier to add hours to something that works than to rescue a plan that felt like too much."] },
      { heading: "Know when home care is not enough", paragraphs: ["Frequent falls, wandering, weight loss or confusion about medication need a conversation with the family doctor or Ontario Health atHome. Visits can support someone at home, but they do not show that living alone is safe."] },
    ],
    faqs: [
      { q: "How much does senior home care cost per week?", a: "At $40/hour, two 2-hour visits cost $160 a week and five cost $400, before any applicable tax." },
      { q: "Can the visits be at the same time each week?", a: "You can request the same day and time. Each visit is confirmed separately, so a fixed pattern is not guaranteed until caregivers accept." },
      { q: "Can you help a couple in the same home?", a: "Describe both people's needs in the request so the hours and the fit can be checked. Do not assume a visit for one person covers full care for two." },
    ],
    cityLinks: SENIOR,
    related: [L.parents, { to: "/elderly-care-at-home", label: "Sample elderly care plans" }, L.dementia, L.companion, L.cost],
  },
  "senior-home-care-near-me": {
    title: "Senior Home Care Near Me: Your First Two Weeks | PSW Direct",
    description: "Starting senior home care near you in Ontario? A simple plan for the first two weeks, from the first call to the first review. $40/hour.",
    h1: "Senior Home Care Near You: The First Two Weeks",
    intro: "Many families start looking after a scare or a hard month. This plan breaks the start into steps you can manage while everything else is going on.",
    sections: [
      { heading: "Days 1 to 3: decide what matters most", bullets: ["Ask your parent what they find hardest", "Write down three tasks and the best time of day for each", "Check whether any public home-care visits are already in place"] },
      { heading: "Days 4 to 7: book and confirm", bullets: ["Request a first visit of 2 or 4 hours at the exact care address", "Wait until a caregiver has accepted before changing other plans", "Prepare the notes, contacts and supplies"] },
      { heading: "Week 2: look at how it went", paragraphs: ["Read the care sheet, talk to your parent and change one thing at a time. If the visit felt rushed, add hours. If the time was wrong, move it before you add more visits."] },
    ],
    faqs: [
      { q: "What if my parent lives somewhere rural?", a: "Give the civic address, directions and driveway details. Longer travel can make a visit harder to fill, so offer flexible dates." },
      { q: "Who can book for my parent?", a: "You can, as long as your parent agrees to the help. Personal care always needs their consent at the time." },
      { q: "Can you start this week?", a: "You can request it. Timing is confirmed only when a suitable caregiver accepts." },
    ],
    cityLinks: SENIOR,
    related: [{ to: "/elderly-care-at-home", label: "Sample elderly care plans" }, L.senior, L.signs, L.parents, { to: "/home-care-near-me", label: "Check home care at your address" }],
  },
  "senior-care-near-me": {
    title: "Senior Care Near Me: Compare Your Ontario Options | PSW Direct",
    description: "Home care, adult day programs, retirement home or long-term care? A plain comparison for Ontario families, and where PSW visits fit.",
    h1: "Senior Care Near You: Comparing Your Options",
    intro: "Senior care can mean a two-hour visit or a move to a new home. Before you choose a provider, it helps to know which type of care you are looking for.",
    sections: [
      { heading: "Common types of senior care in Ontario", bullets: ["Home care: someone comes to the person's own home for set hours", "Adult day programs: activities, meals and company outside the home", "Retirement homes: private rental living with some services, paid by the resident", "Long-term care homes: 24-hour nursing and personal care, with placement through Ontario Health atHome"], source: { label: "Ontario government: guide to programs and services for seniors", href: "https://www.ontario.ca/document/guide-programs-and-services-seniors/support-services-home-and-community" } },
      { heading: "When home care is a good fit", paragraphs: ["Home care suits someone who can manage part of the day alone, or who has family nearby, and needs reliable help with certain tasks. It can also fill the gap while you wait for another service."] },
      { heading: "When to look at something else", paragraphs: ["If your parent needs someone with them at all times or has complex medical needs, visits alone may not be enough. Ask a care coordinator to assess what is safe."] },
    ],
    faqs: [
      { q: "Does PSW Direct run a retirement home or day program?", a: "No. We arrange home-care visits in the person's own home." },
      { q: "Can a PSW visit someone in a retirement home?", a: "Ask the residence about its rules for outside caregivers, then include its name, address and sign-in instructions in your request." },
      { q: "Is home care cheaper than a retirement home?", a: "It depends on the hours. A few visits a week and round-the-clock help are very different budgets. Multiply the hours by $40 and compare the total with a written quote." },
    ],
    cityLinks: SENIOR,
    related: [L.senior, L.cost, L.companion, L.signs],
  },
  "elderly-care-at-home": {
    title: "Elderly Care at Home: Sample Weekly Plans and Costs | PSW Direct",
    description: "Three sample elderly care plans for home, with weekly costs at $40/hour. See what 4, 8 and 12 hours a week can cover in Ontario.",
    h1: "Elderly Care at Home: Sample Plans and Costs",
    intro: "It is hard to picture \"a few hours a week\" until you see it written down. These examples show what different amounts of elderly care can cover. Change them to suit your family.",
    sections: [
      { heading: "4 hours a week: $160", bullets: ["Tuesday, 2 hours: shower, fresh clothes and breakfast", "Friday, 2 hours: lunch, laundry and company"] },
      { heading: "8 hours a week: $320", bullets: ["Monday and Thursday, 2 hours each: morning routine and breakfast", "Saturday, 4 hours: a longer visit so a family caregiver can go out"] },
      { heading: "12 hours a week: $480", bullets: ["Three weekday mornings, 2 hours each: washing, dressing and meals", "Three evenings, 2 hours each: supper and getting ready for bed"] },
      { heading: "About these numbers", paragraphs: ["They are examples, not quotes. They use the $40/hour home-care rate before any applicable tax. A plan like this is a set of separate visits, and each one needs a caregiver to accept it."] },
    ],
    faqs: [
      { q: "Which plan should we start with?", a: "Start with the smallest one that covers your biggest worry. You can add visits once you know how your parent feels about the help." },
      { q: "Is elderly care at home possible with dementia?", a: "Non-clinical help with routines, meals and personal care can be requested. Describe supervision needs, and ask the care team whether time alone between visits is safe." },
      { q: "Are weekend visits more expensive?", a: "The home-care rate is $40/hour. Your total is shown before you submit, including any rush fee on requests marked ASAP." },
    ],
    cityLinks: SENIOR,
    related: [L.senior, L.cost, L.respite, L.dementia],
  },
  "care-for-seniors-living-alone": {
    title: "Care for an Elderly Parent Living Alone in Ontario | PSW Direct",
    description: "Worried about a parent who lives alone? Plan PSW visits around the risky parts of the day, and cover the hours between. $40/hour in Ontario.",
    h1: "Care for an Elderly Parent Living Alone",
    intro: "When a parent lives alone, the worry is usually about the hours nobody sees. Regular visits give those hours some shape, and give you someone who notices how they are managing.",
    sections: [
      { heading: "Work out what you are really worried about", bullets: ["Food: is the fridge full of old containers, or nearly empty?", "Washing: have showers become rare because getting in feels risky?", "Medication: are the packs finished on the right days?", "Company: how many days pass without a real conversation?", "Nights: do they get up often, and is the way to the bathroom lit?"] },
      { heading: "Find the longest gap in the week", paragraphs: ["Take one normal week and mark every time someone sees or speaks to your parent: a neighbour, a daughter's call, a delivery. Then look at the longest stretch with nothing in it. For many families it is not a weekday. It is Saturday evening to Monday morning. Put a visit inside that gap instead of beside a day when family is already there."] },
      { heading: "Match each worry to a visit", paragraphs: ["Put the visit where the problem is. If showers are the concern, book mornings. If supper is being skipped, book late afternoon. Two 2-hour visits a week cost $160 before any applicable tax, and can cover a shower, two meals, laundry and some company."] },
      { heading: "What visits cannot replace", table: { caption: "A visit and the rest of the plan do different jobs.", head: ["Need", "During a visit", "Also needed"], rows: [
          ["Proper meals", "Lunch is cooked and shared", "Groceries or meal delivery on other days"],
          ["Someone noticing changes", "The visit is recorded in a care sheet", "A family member who reads it and follows up"],
          ["Medication on time", "A reminder at that time of day", "Pharmacy packaging or another daily prompt"],
        ] }, bullets: ["An emergency button or another way to call for help", "Supervision through the night or between visits", "A home-safety or medical assessment"] },
      { heading: "Cover the hours in between", bullets: ["Agree on a daily phone call, and what happens if it is not answered", "Give a neighbour a key and your number", "Decide who is called first, second and third", "Write down what the caregiver should do if nobody answers the door, and put it in the booking"] },
      { heading: "When living alone may no longer be working", paragraphs: ["Repeated falls, getting lost, leaving the stove on or losing weight are reasons to ask for an assessment, not just more visits. Talk to the family doctor, or call Ontario Health atHome at 1-833-515-1234. Anyone can make a referral with the person's consent."], source: OHAH_REFERRAL },
    ],
    faqs: [
      { q: "My parent says they are fine. What can I do?", a: "Suggest help with one task instead of \"care\". A few hours for laundry and lunch is often easier to accept, and it lets them get to know someone." },
      { q: "Will the caregiver call me if something is wrong?", a: "Give a contact number and say what you want to hear about. Caregivers record the visit and report concerns to the family. In an emergency they should call 911." },
      { q: "Can someone check in every day?", a: "You can request daily visits. The shortest is two hours, and each one is confirmed separately when a caregiver accepts." },
      { q: "Can I book a 15-minute check?", a: "No. The shortest home-care visit is two hours. For a quick daily check, ask local community agencies about friendly visiting or phone check-in programs." },
      { q: "Does a PSW visit mean it is safe for my parent to live alone?", a: "No. A visit helps during the hours it covers. Whether someone can safely live alone is a question for their doctor or a care coordinator." },
    ],
    cityLinks: COMPANION,
    related: [L.parents, L.companion, L.fall, L.signs, L.bathing, L.senior],
  },
  "help-for-elderly-parents-at-home": {
    title: "Help for My Elderly Parent at Home: Where to Start | PSW Direct",
    description: "Need help for an elderly parent at home? How to raise it, what to ask for first and how to book a PSW in Ontario. $40/hour, 2-hour minimum.",
    h1: "Help for Your Elderly Parent at Home: Where to Start",
    intro: "You have noticed things. The same sweater three days running, a burnt pot, a missed appointment. You do not have to solve everything this week. Start with one conversation and one task.",
    sections: [
      { heading: "How to raise it", bullets: ["Pick a calm moment, not right after a fall or an argument", "Say what you have seen, not what you fear", "Ask what they would like to stop doing themselves", "Offer a trial visit, not a permanent change"] },
      { heading: "Good first tasks", paragraphs: ["Choose something useful that does not feel like losing control: lunch and dishes, laundry, or a shower with someone nearby. Once your parent knows the caregiver, more personal help is easier to discuss."] },
      { heading: "If they say no", paragraphs: ["An adult who understands the choice can turn down help. Leave the door open, ask a doctor or friend they trust to bring it up, and get advice if you are worried about their safety. Care is never forced during a visit."] },
      { heading: "Consent, and who decides", paragraphs: ["You can make the booking, but your parent should know about the visit and agree to the tasks. If they cannot make their own care decisions, the person with legal authority to do so needs to be involved."], bullets: ["Tell your parent who is coming, when and what for", "Agree on who to call if they say no to help that day", "Be there, or on the phone, for the start of the first visit"] },
    ],
    faqs: [
      { q: "What if my parent is embarrassed about bathing?", a: "Ask which parts they would like to do alone. You can choose a female or male caregiver preference when you book." },
      { q: "How do I pay if my parent cannot use a computer?", a: "You can book and pay for them online, or call us for help with the request." },
      { q: "Is there free help for elderly parents in Ontario?", a: "If your parent qualifies, the Ontario government pays for home care arranged through Ontario Health atHome. Call 1-833-515-1234 to ask for an assessment." },
    ],
    cityLinks: SENIOR,
    related: [L.signs, { to: "/care-for-aging-parents", label: "Sharing care between siblings" }, L.alone, L.senior, L.bathing, L.dementia],
  },
  "care-for-aging-parents": {
    title: "Caring for Aging Parents: Sharing the Work | PSW Direct",
    description: "Caring for aging parents with siblings, a job and your own family? How to divide the work and where paid PSW hours help most. Ontario, $40/hour.",
    h1: "Caring for Aging Parents Without Doing It All Yourself",
    intro: "In most families, one person ends up carrying the load. Dividing the work openly, and paying for the parts nobody can cover, protects your parent and your relationships.",
    sections: [
      { heading: "List the work before you divide it", bullets: ["Hands-on: washing, meals, laundry and rides", "Planning: appointments, prescriptions and paperwork", "Money: bills, care costs and receipts", "Company: calls, visits and outings"] },
      { heading: "Match jobs to people", paragraphs: ["The brother or sister who lives far away can handle bookings, bills and phone calls. The one nearby may need hours off more than advice. Write down who does what, and look at it again every month or two."] },
      { heading: "Where paid hours help most", paragraphs: ["Use them for what causes the most strain: a morning routine before work, a shower day, or a regular afternoon off for the main caregiver. A shared plan also makes it easier to split the cost."] },
    ],
    faqs: [
      { q: "How can siblings split the cost of home care?", a: "Agree on the weekly hours first, then the share. Four hours a week is $160 before any applicable tax. One person places the booking and receives the receipt." },
      { q: "Can more than one family member get updates?", a: "Choose one main contact for the caregiver, and have that person share the visit notes with everyone else." },
      { q: "What if we disagree about how much help is needed?", a: "Ask for an assessment from the family doctor or Ontario Health atHome. An outside view is often easier for everyone to accept." },
    ],
    cityLinks: SENIOR,
    related: [L.respite, L.parents, L.senior, L.signs],
  },
  "help-with-elderly-parent-daily-care": {
    title: "Daily Care for an Elderly Parent: A Routine Checklist | PSW Direct",
    description: "A morning, midday and evening checklist for an elderly parent's daily care, and which tasks a PSW can take on. $40/hour in Ontario.",
    h1: "Daily Care for an Elderly Parent: A Routine You Can Share",
    intro: "A written routine is the most useful thing you can hand to anyone who helps. It keeps the day steady for your parent and saves you from explaining it again each time.",
    sections: [
      { heading: "Morning", bullets: ["Time they like to wake, and who opens the curtains", "Washing, teeth, hearing aids and glasses", "Clothes they choose themselves", "Breakfast, and a reminder for medication they take themselves"] },
      { heading: "Midday", bullets: ["Lunch and a drink within reach", "Rest, a phone call or a favourite programme", "Bathroom prompts, if they help", "One small chore done together"] },
      { heading: "Evening", bullets: ["Supper and dishes", "Changing for bed, and what stays on the night table", "Lights, locks and a clear path to the bathroom"] },
      { heading: "Mark who does each part", paragraphs: ["Beside each line, write \"self\", \"family\" or \"visit\". The lines marked \"visit\" are your booking request. If two parts of the day need help, you may need two separate 2-hour visits."] },
    ],
    faqs: [
      { q: "Can a PSW come twice a day?", a: "You can request two visits in a day. Each is at least two hours and is confirmed separately." },
      { q: "Should the routine include things my parent can do?", a: "Yes. Mark them clearly, so the caregiver leaves room for your parent to keep doing them." },
      { q: "Can a PSW manage my parent's pills?", a: "No. They can give a reminder for medication your parent takes themselves. Ask the pharmacy about blister packs if doses are being missed." },
    ],
    cityLinks: PERSONAL,
    related: [L.tasks, L.bathing, L.senior, L.dementia],
  },
  "support-for-seniors-at-home": {
    title: "Support for Seniors at Home: Small Changes First | PSW Direct",
    description: "Practical support for seniors at home in Ontario, from community programs to PSW visits. What to try first and when to add hours. $40/hour.",
    h1: "Support for Seniors Who Want to Stay at Home",
    intro: "Staying at home rarely depends on one big service. It is usually several small supports that add up: a meal here, a visit there, and a safer bathroom.",
    sections: [
      { heading: "Supports worth checking first", bullets: ["Meal delivery and friendly visiting through local community agencies", "Adult day programs for company and activity", "A home-safety check by an occupational therapist", "Blister packs or delivery from the pharmacy"], source: { label: "Ontario government: support services at home and in the community", href: "https://www.ontario.ca/document/guide-programs-and-services-seniors/support-services-home-and-community" } },
      { heading: "Where a PSW visit fits", paragraphs: ["Use visits for the things programs do not cover: hands-on help with washing and dressing, a cooked meal eaten with someone, or a tidy kitchen at the end of the day."] },
      { heading: "Signs it is time to add hours", bullets: ["New bruises, unsteadiness or avoiding the stairs", "Clothes that no longer fit", "Missed bills, appointments or medication", "A family caregiver who is not sleeping"] },
    ],
    faqs: [
      { q: "Are community programs free?", a: "Some are free and some charge a co-payment. Ontario Health atHome can tell you what is offered in your area and whether your parent is eligible." },
      { q: "Can PSW visits be combined with meal delivery?", a: "Yes. A visit can be timed to help with serving, eating and cleaning up." },
      { q: "Do you offer 24-hour support?", a: "Our customer support line is open 24 hours a day, 7 days a week. Care visits are booked for set hours and are not guaranteed around the clock." },
    ],
    cityLinks: COMPANION,
    related: [L.senior, L.companion, L.signs, L.parents],
  },

  // ---------- After hospital and surgery ----------
  "home-care-after-hospital-discharge": {
    title: "Home Care After Hospital Discharge in Ontario | PSW Direct",
    description: "Care after hospital discharge: what to arrange before going home, help for the first days and who to ask. Home care is $40/hour in 2-hour increments.",
    h1: "Home Care After Hospital Discharge",
    intro: "Discharge often comes with a day's notice or less. This page helps you decide what to arrange, in what order, and what a home-care visit can and cannot cover.",
    sections: [
      { heading: "Before leaving the hospital, ask", bullets: ["What can they do alone, and what do they need help with?", "What are the limits on lifting, stairs, bathing and food?", "What equipment is needed, and when will it arrive?", "Has publicly funded home care been ordered, and when does it start?", "Who do we call with questions after hours?"] },
      { heading: "What you can request, and what to ask about", bullets: ["Once they are home: Home Care at $40/hour in 2-hour increments, for washing, dressing, meals and moving around", "On the day itself: call the office to confirm whether discharge help is currently available. Arrange the ride home separately"] },
      { heading: "The first three days at home", paragraphs: ["Plan for more help than you think you need, then cut back. Mornings and shower days are usually hardest. Wait until a caregiver has accepted before you tell the hospital that help is in place."] },
      { heading: "Discharge times move, so plan for it", bullets: ["Ask the unit for a likely time and what could delay it", "If the time is uncertain, request the first home visit for the next morning", "Do not agree to a discharge that depends on a visit nobody has accepted", "Tell us about new equipment, such as a walker or commode, before the visit"] },
    ],
    faqs: [
      { q: "Can I book before the discharge date is certain?", a: "You can, but cancellations are non-refundable. Ask the unit how firm the date is, and call us if you are unsure how to time the request." },
      { q: "Can a PSW change dressings or manage new medication?", a: "No. PSWs do not provide wound treatment or clinical care. Dressings and medication management are for the regulated care team, so ask the hospital who will do these at home." },
      { q: "Is care after hospital free in Ontario?", a: "If the person qualifies, publicly funded home care can be arranged through Ontario Health atHome. Ask the hospital team before discharge. PSW Direct visits are paid privately." },
      { q: "When should we call 911 instead of waiting for a visit?", a: "For new chest pain, trouble breathing, sudden confusion or heavy bleeding, call 911. A PSW visit is help with daily tasks, not medical monitoring." },
    ],
    cityLinks: AFTER_HOSPITAL,
    related: [L.checklist, L.surgery, L.pickup, { to: "/care-for-elderly-after-hospital", label: "Care for an elderly parent after hospital" }],
  },
  "post-hospital-care": {
    title: "Post-Hospital Care at Home: A Week-by-Week Plan | PSW Direct",
    description: "Plan post-hospital care at home in Ontario: what help is useful in week one, week two and after. Non-clinical PSW visits at $40/hour.",
    h1: "Post-Hospital Care at Home, Week by Week",
    intro: "Recovery does not move in a straight line, and neither does the help you need. This outline shows how families often adjust everyday support after a hospital stay.",
    sections: [
      { heading: "Week one: cover the basics", bullets: ["Help with washing, dressing and getting to the bathroom", "Simple meals and drinks within reach", "Clear floors, good lighting and a chair that is easy to get out of"] },
      { heading: "Week two: find the pattern", bullets: ["Note which times of day are still hard", "Keep the visits that help and drop the ones that do not", "Decide who will go along to follow-up appointments"] },
      { heading: "After that: decide what stays", paragraphs: ["Some people need no more help. Others find that a weekly visit is worth keeping. If things are getting worse instead of better, call the care team. A PSW can describe what they saw, but cannot assess recovery."] },
    ],
    faqs: [
      { q: "How long will we need help after hospital?", a: "Only the care team can speak to recovery. Book a short period first, then add visits if they are still useful." },
      { q: "What should the caregiver know?", a: "Share the written discharge instructions, equipment details, food restrictions and who to call with concerns." },
      { q: "Can a PSW come to the follow-up appointment?", a: "Call the office to ask whether doctor escort is currently available. Until it is confirmed, plan for family or a friend to go." },
    ],
    cityLinks: AFTER_HOSPITAL,
    related: [L.hospital, L.surgery, L.checklist, { to: "/doctor-escort-service", label: "Doctor escort service" }],
  },
  "care-for-elderly-after-hospital": {
    title: "Care for an Elderly Parent After Hospital | PSW Direct",
    description: "Bringing an elderly parent home from hospital? What often changes after a stay, how to set up the house and how to book a PSW. $40/hour.",
    h1: "Caring for an Elderly Parent After Hospital",
    intro: "Older adults often come home weaker than they went in, even when the illness is treated. Plan for the person who is coming home today, not the one who left last week.",
    sections: [
      { heading: "What families often notice", bullets: ["Less strength for stairs, chairs and the bathroom", "Poor appetite and more sleep during the day", "New confusion about time, place or medication", "Worry about being alone"] },
      { heading: "New confusion needs a call", paragraphs: ["If your parent is suddenly more confused than usual, contact the care team or call 911 if it seems urgent. Do not wait for the next PSW visit. It is a medical question, not a home-care one."] },
      { heading: "Set up the house", bullets: ["Put the bed, bathroom and a chair on one floor if you can", "Clear rugs, cords and clutter from the walking path", "Keep water, phone, glasses and a light within reach", "Post the discharge sheet and phone numbers on the fridge"] },
    ],
    faqs: [
      { q: "Can someone stay with my parent the first night?", a: "You can request overnight hours. Neither availability nor a caregiver who stays awake is guaranteed, so arrange for family or a friend to be there until a caregiver has accepted." },
      { q: "My parent refuses help. What now?", a: "Offer one task for one week, such as breakfast and dressing. If you do not think they are safe, talk to the hospital's discharge planner before they leave." },
      { q: "Can the visits stop when my parent is stronger?", a: "Yes. There is no long-term contract. Only book the visits you expect to use, because cancellations are non-refundable." },
    ],
    cityLinks: AFTER_HOSPITAL,
    related: [L.hospital, L.parents, L.overnight, L.checklist],
  },
  "psw-after-surgery": {
    title: "PSW After Surgery: What to Set Up Before the Day | PSW Direct",
    description: "Having surgery in Ontario? Plan PSW help at home before the operation: what to ask the surgeon, what to prepare and what to book. $40/hour.",
    h1: "A PSW After Surgery: Plan It Before the Operation",
    intro: "If your surgery is scheduled, you have an advantage: you can arrange help while you still feel well. An hour of planning now makes the first days home much easier.",
    sections: [
      { heading: "Ask the surgical team", bullets: ["How long will I need someone with me?", "When can I shower, lift, bend, drive and climb stairs?", "What equipment should be in the house before I get home?", "Who looks after the dressing, and who do I call about pain?"] },
      { heading: "Prepare the week before", bullets: ["Freeze meals in single portions", "Move daily items to waist height", "Set out loose clothing and slip-on shoes", "Practise with any crutches, walker or raised seat"] },
      { heading: "What to book", paragraphs: [POST_SURGERY_SCOPE_NOTE, "Request home-care visits for washing, dressing, meals and light tidying in the first days. If you need someone with you for a full day or night, say so clearly, and arrange a friend or relative as backup until it is confirmed."] },
    ],
    faqs: [
      { q: "Can a PSW take me home after surgery?", a: "Do not plan on it. Call the office to confirm whether discharge-day help is currently available, and ask your clinic who is allowed to accompany you." },
      { q: "Will the PSW look after my wound or dressing?", a: "No. PSWs do not provide wound treatment or clinical care. Ask the surgical team who changes the dressing, how often, and who to call if it looks different." },
      { q: "Can a PSW help with exercises after surgery?", a: "No. Exercises and rehabilitation are directed by your physiotherapist or surgeon." },
      { q: "What if the surgery date moves?", a: "Call us as soon as you know. Cancellations are non-refundable, so avoid booking too far ahead if the date may change." },
    ],
    cityLinks: SURGERY,
    related: [L.surgery, L.hospital, L.pickup, L.overnight],
  },

  // ---------- Overnight ----------
  "care-after-a-fall": {
    title: "Care After a Fall: Help at Home for a Senior | PSW Direct",
    description: "A parent has had a fall? What to do first, which everyday tasks a PSW can take over at home and what to leave to the doctor. $40/hour in Ontario.",
    h1: "Care After a Fall: Help at Home for an Older Adult",
    intro: "A fall shakes the whole family, even when nothing is broken. Get medical advice first. Then look at the ordinary tasks that suddenly feel risky, and decide who will be there for them.",
    sections: [
      { heading: "First, get medical help", paragraphs: ["If the person cannot get up, may be badly hurt or you are not sure, call 911. PSW Direct is not an emergency service.", "Even without pain, public health advice is to see a doctor after a fall, because an injury may not be obvious. Tell the doctor how it happened, including any dizziness beforehand and what medication they take."], source: { label: "Eastern Ontario Health Unit: if you fall", href: "https://eohu.ca/en/my-health/if-you-fall" } },
      { heading: "Tasks that often get harder", bullets: ["Stepping in and out of the bath or shower", "Bending for socks, shoes and laundry", "Carrying a kettle, a plate or a basket while walking", "Getting up from a low chair, bed or toilet", "Going down the hall at night", "Going out at all, because confidence is gone"] },
      { heading: "How a PSW visit can help", paragraphs: ["Having someone there at the hardest moments can make the day easier. Nobody can promise there will not be another fall."], bullets: ["Being close by during a shower, washing and dressing", "Walking alongside while the person uses the aid they were given", "Making meals and carrying what needs carrying", "Keeping the usual path clear of shoes, cords and clutter", "Company, so moving around does not become something to avoid"] },
      { heading: "When they are afraid of falling again", paragraphs: ["Many people quietly do less after a fall. They skip the shower, stop using the stairs and sit for longer. Moving less can make walking harder over time, so ask the doctor or physiotherapist what is safe to keep doing.", "Then ask which one task frightens them most. Having someone close by for that task can help them carry on with it."] },
      { heading: "What to leave to someone else", bullets: ["Checking for injuries or deciding whether walking is safe: a doctor or nurse", "Exercises, walking aids and transfer methods: a physiotherapist", "Grab bars, rails and changes to the home: an occupational therapist and an installer"] },
      { heading: "Tell us this when you book", bullets: ["When and where the fall happened, and what the doctor said", "What they can do alone now, compared with last month", "The walker, cane or other aid they use, and any transfer instructions", "Whether one person can safely help them stand", "Who to call if they are dizzy, in new pain or fall again"] },
    ],
    faqs: [
      { q: "How soon after a fall can someone come?", a: "You can request any date, but short-notice visits are not guaranteed. Wait until a caregiver has accepted, and have family or a neighbour stay until then if the person should not be alone." },
      { q: "Can someone stay the first few nights?", a: "You can request overnight hours at the home-care rate. Neither availability nor a caregiver who stays awake is guaranteed. Each night is confirmed separately, so have family or a friend ready as backup." },
      { q: "My parent is still in hospital after a fall. Where do I start?", a: "Ask the hospital team what help is needed at home and whether publicly funded home care has been ordered. Then use our page on home care after hospital discharge to plan the first days at home." },
      { q: "How many hours should we book?", a: "Start with the riskiest task. A morning visit of two hours can cover a shower, dressing and breakfast, for $80 before any applicable tax. Cut back when the person is steady again and the doctor agrees." },
      { q: "Can a PSW teach strength or balance exercises?", a: "No. Ask the doctor about physiotherapy or a local falls-prevention program." },
      { q: "What happens if someone falls during a visit?", a: "If the person may be hurt or cannot get up, the caregiver should call 911 and then the contact you named, and should not lift them. Give a number that will be answered for the whole visit." },
    ],
    cityLinks: MOBILITY,
    related: [L.hospital, L.alone, L.bathing, L.overnight, L.signs, L.cost],
  },
  "overnight-home-care": {
    title: "Overnight Caregiver Requests in Ontario, $40/hour | PSW Direct",
    description: "How to ask for an overnight caregiver at home in Ontario, what to clarify and what it costs. Availability and awake coverage are not guaranteed.",
    h1: "Overnight Home Care Requests in Ontario",
    intro: "You can request a personal support worker for overnight hours. Neither overnight availability nor a caregiver who stays awake is guaranteed. Use this page to decide what to ask for, and keep a backup until a night is confirmed.",
    sections: [
      { heading: "Why families ask for overnight help", bullets: ["Someone needs a hand to the bathroom during the night", "A parent with memory loss is up and unsettled after dark", "The first nights after hospital or surgery feel risky", "The family caregiver has not slept properly in weeks"] },
      { heading: "Keep a log for three nights first", paragraphs: ["Write down the time, what woke the person and what helped. The pattern may show that you need something smaller than a full night."], table: { caption: "A first step to try or ask about, not medical advice.", head: ["What the log shows", "A first step"], rows: [
          ["Trouble getting to bed, then sleeps well", "Request an evening visit instead of a night"],
          ["One or two trips to the bathroom", "Ask the doctor about the cause, and about lighting or a commode"],
          ["Up and walking, unsure what time it is", "Ask for a health assessment, and tell us about any risk of leaving the house before you request"],
          ["You are awake all night and cannot recover", "Book a daytime rest block while you ask about nights"],
          ["Pain, breathing trouble or equipment alarms", "Call the clinical team. This is not PSW work"],
        ] } },
      { heading: "Say exactly what the night involves", bullets: ["Start and end times, and who is there at each end", "Whether the person would be unsafe if the caregiver rested", "How often the person usually gets up, and what help they need", "Where the caregiver will sit, and which lights and doors matter", "Who to call at 3 a.m."] },
      { heading: "What overnight care costs", paragraphs: ["Overnight hours use the home-care rate of $40/hour in 2-hour increments. An 8-hour night is $320 and a 10-hour night is $400, before any applicable tax. A rush fee may apply to requests marked ASAP. Your total is shown before you submit."] },
      { heading: "The limits", paragraphs: ["This is non-clinical help, not nursing or medical monitoring. It does not guarantee that a fall or wandering will be prevented. If the person needs constant supervision, ask the care team what is safe."] },
    ],
    faqs: [
      { q: "Will the caregiver stay awake all night?", a: "We do not guarantee it. If someone must be awake for the person to be safe, call the office before you request, and ask the care team what other help is available." },
      { q: "Can I book several nights in a row?", a: "You can request them. Each night is confirmed separately, and it may not be the same caregiver." },
      { q: "Can I get someone tonight?", a: "You can ask, but same-day overnight visits are not guaranteed. Call us and keep another plan in place." },
      { q: "Is overnight care the same as 24-hour care?", a: "No. Overnight care covers one night. Longer coverage is requested as several shifts, and each needs a caregiver to accept it." },
    ],
    cityLinks: HOME,
    related: [L.respite, L.dementia, L.fall, L.hospital, { to: "/24-hour-home-care", label: "Requesting longer coverage" }, L.cost],
  },

  // ---------- Companionship and daily living ----------
  "companionship-for-seniors": {
    title: "Companionship for Seniors at Home in Ontario | PSW Direct",
    description: "Companion visits for a senior at home: conversation, shared meals, hobbies and light help. How to plan a good visit. $40/hour in Ontario.",
    h1: "Companionship for Seniors at Home",
    intro: "Company is a real need, not a luxury. A companion visit gives an older adult someone to talk to and something to look forward to, with light help along the way.",
    sections: [
      { heading: "What a good visit can look like", bullets: ["Coffee and the newspaper, then making lunch together", "Cards, music, knitting or old photos", "Help with a video call to grandchildren", "Watering plants, folding laundry or sorting a drawer"] },
      { heading: "Build the visit around one interest", table: { caption: "Tell us the interest and leave what is needed within reach.", head: ["If they enjoy", "A visit might be", "Have ready"], rows: [
          ["Cooking", "Making a familiar recipe and eating it together", "Ingredients and the recipe"],
          ["Family stories", "Sorting a box of photos and writing names on the back", "Photos, a pencil and good light"],
          ["Cards or puzzles", "A game at their pace, with tea halfway", "Large-print cards and a clear table"],
          ["Quiet", "Sitting together with the paper and few questions", "Nothing. Tell us they prefer silence"],
        ] } },
      { heading: "Help the visit go well", bullets: ["Share a few topics they love, and any to avoid", "Mention hearing, vision and the best place to sit", "Say if they tire easily or need quiet time", "Tell them the visitor's name and why they are coming"] },
      { heading: "Adding practical help", paragraphs: ["You can combine company with meals, light tidying, medication reminders or personal care in the same visit. The rate does not change. Outings and rides are not automatically part of a companion visit, so call first if that is what you have in mind."] },
      { heading: "When it may be more than loneliness", paragraphs: ["A low mood that lasts, not eating, giving up things they loved or talk of not wanting to go on should go to a doctor. In a crisis, call or text 9-8-8, or call 911. A companion visit is not treatment or supervision."], source: { label: "9-8-8 Suicide Crisis Helpline", href: "https://988.ca/" } },
    ],
    faqs: [
      { q: "How often should a companion visit?", a: "Once a week is a good start. A regular day gives the person something to look forward to. Add visits if they are enjoying them." },
      { q: "Is the companion a trained PSW?", a: "Companion visits are provided by personal support workers approved by PSW Direct." },
      { q: "Can a companion watch over someone with dementia?", a: "They can offer company and familiar activities. That is not clinical supervision. Describe any wandering or safety concerns before you book." },
    ],
    cityLinks: COMPANION,
    related: [L.senior, L.respite, L.dementia, L.alone],
  },
  "help-with-bathing-elderly": {
    title: "Help Bathing an Elderly Parent at Home | PSW Direct",
    description: "Help with bathing an elderly parent: how to prepare the bathroom, keep dignity and book a PSW for shower days. $40/hour in Ontario.",
    h1: "Help With Bathing and Dressing an Elderly Parent",
    intro: "Bathing is one of the hardest things to help a parent with. It is slippery, it is private, and it changes how you are with each other. Handing it to a trained helper can be a relief for both of you.",
    sections: [
      { heading: "Get the bathroom ready", bullets: ["A non-slip mat and a stable bath chair or bench", "Grab bars that are fixed to the wall, not suction cups", "Towels, clean clothes and soap within reach", "A warm room and good light"] },
      { heading: "Keep dignity at the centre", bullets: ["Let them wash the parts they can reach", "Explain each step before it happens", "Keep a towel over the shoulders or lap", "Stop if they say stop"] },
      { heading: "You do not need a full shower every day", paragraphs: ["Many families plan one or two shower days a week and a simple wash at the sink on the others. A 2-hour visit usually leaves time for the shower, getting dressed and breakfast without rushing."] },
    ],
    faqs: [
      { q: "My mother refuses to bathe. What can help?", a: "Try a different time of day, a warmer room or a wash at the sink. Pain, fear of falling and memory loss are common reasons, so mention it to her doctor. A caregiver will not force it." },
      { q: "Can I request a female caregiver?", a: "Yes, choose a gender preference when you book. It is a preference and depends on who can accept." },
      { q: "Can a PSW help after a skin wound or surgery?", a: "They can help with ordinary washing within written instructions. Wound care and dressing changes belong to a nurse." },
    ],
    cityLinks: PERSONAL,
    related: [L.tasks, L.parents, L.senior, L.dementia],
  },

  // ---------- Cost ----------
  "home-care-cost-ontario": {
    title: "Home Care Costs Per Hour in Ontario (Examples) | PSW Direct",
    description: "Home care costs per hour in Ontario with PSW Direct: $40/hour in 2-hour increments. Weekly and monthly examples, and what is priced separately.",
    h1: "Home Care Costs Per Hour in Ontario",
    intro: "PSW Direct home care is $40/hour, booked in 2-hour increments. Here is what that means for a week or a month, and what can change the total.",
    sections: [
      { heading: "What common bookings cost", bullets: ["One 2-hour visit: $80", "One 4-hour visit: $160", "Two 2-hour visits a week: $160 a week, about $690 a month", "Five 2-hour visits a week: $400 a week, about $1,730 a month", "An 8-hour overnight request: $320"] },
      { heading: "What can change the total", bullets: ["Applicable tax, shown before you submit", "A rush fee if you mark the request ASAP", "Extra hours, because home care is booked in 2-hour increments"] },
      { heading: "Help outside the home", paragraphs: ["Home-care prices cover visits in the home. Going with someone to a medical appointment, or help on the day they leave hospital, is not part of that price. Call the office to confirm whether it is currently available and what it would cost before you add it to a budget."] },
      { heading: "Ways to use fewer hours well", bullets: ["Group small tasks into one visit", "Put the visit at the hardest time of day", "Ask Ontario Health atHome what publicly funded help you qualify for", "Check community programs for meals and company"], source: ONTARIO_HOME_CARE },
    ],
    faqs: [
      { q: "Is there a sign-up fee?", a: "No sign-up fee is charged for home care. You pay for the visits you book." },
      { q: "What do other providers charge?", a: "Rates, minimum visits and extra fees vary. Ask each provider for a written total for the same tasks and hours, including tax, and compare those." },
      { q: "What happens if I cancel?", a: "Cancellations are non-refundable. Check the date, address and hours before you submit." },
      { q: "How are the monthly examples worked out?", a: "They use an average of 4.33 weeks a month at $40/hour, rounded, before any applicable tax." },
      { q: "How much is 20 hours of home care a week?", a: "At $40/hour, 20 hours is $800 a week before any applicable tax." },
      { q: "Can I claim home care on my taxes?", a: "We cannot tell you whether a claim will be accepted. Ask the Canada Revenue Agency or a tax professional about your situation, and keep your receipts." },
    ],
    cityLinks: HOME,
    related: [L.pswCost, { to: "/elderly-care-at-home", label: "Sample weekly plans" }, L.insurance, L.private],
  },
  "psw-hourly-rate": {
    title: "PSW Cost Per Hour in Ontario: What Families Pay | PSW Direct",
    description: "How much is a PSW per hour in Ontario? PSW Direct is $40/hour for home care, 2-hour minimum. What the rate includes and how to work out your week.",
    h1: "How Much Does a PSW Cost Per Hour in Ontario?",
    intro: "Through PSW Direct, a personal support worker for home care costs $40/hour with a 2-hour minimum. Other providers set their own rates. This page covers what you pay as a client, not what a PSW earns.",
    sections: [
      { heading: "PSW rates by service", table: { caption: "Rates for new bookings. The booking screen shows your final total.", head: ["Service", "Rate", "What the PSW is there to do"], rows: [
          ["Home care", "$40/hour in 2-hour increments", "Personal care, meals, company and light care-related tidying"],
          ["Doctor escort", "Call the office", "Go with someone to a medical appointment. Availability must be confirmed"],
          ["Hospital discharge", "Call the office", "Help on the day someone leaves hospital. Availability must be confirmed"],
        ] } },
      { heading: "The hourly rate includes", bullets: ["The caregiver's time for the agreed non-clinical tasks", "Personal care, companionship, meals and light housekeeping at one rate", "A care sheet that records the visit", "Customer support, 24 hours a day, 7 days a week"] },
      { heading: "The hourly rate does not include", bullets: ["Applicable tax, shown separately", "A rush fee on requests marked ASAP", "Supplies such as gloves, continence products or groceries", "Doctor escort and hospital discharge help. Call the office to confirm availability"] },
      { heading: "Work out your week", paragraphs: ["Hours per visit × visits per week × $40 = your weekly cost before any applicable tax. For a month, multiply by 4.33. For example, three 2-hour visits a week is 2 × 3 × $40 = $240 a week, or about $1,040 a month."] },
      { heading: "How much time to plan", bullets: ["Shower, dressing and breakfast: 2 hours", "Personal care plus lunch and laundry: 4 hours", "Time off for a family caregiver: the whole time you will be away, plus travel", "A night: 8 to 12 hours"] },
      { heading: "Comparing hourly rates", paragraphs: ["A lower rate can cost more if the minimum visit is longer. Ask each provider for the total for the same tasks and hours, with tax and fees included. If a visit is likely to run over, book the longer time from the start, because staying past the booked time may add to the cost."] },
    ],
    faqs: [
      { q: "What is the minimum number of hours?", a: "Two hours for home care, booked in 2-hour increments. The shortest visit is $80 before any applicable tax." },
      { q: "Is the rate the same for dementia care?", a: "Yes. Non-clinical help related to dementia is booked as home care at $40/hour." },
      { q: "Can I set a budget and work backwards?", a: "Yes. Divide your weekly budget by $40 to get the hours, then round down to an even number, because visits are booked in 2-hour increments." },
      { q: "When do I pay?", a: "You pay when you book. The visit is then confirmed once a suitable caregiver accepts it." },
      { q: "I am a PSW. Is this my pay rate?", a: "No, this is the client price. Information about working with PSW Direct is on the caregiver sign-up page." },
      { q: "Is a PSW cheaper than a nurse?", a: "They do different work, so the price is not the right test. If the need is clinical, a PSW visit does not replace a nurse." },
    ],
    cityLinks: PSW,
    related: [L.cost, L.psw, L.overnight, L.private, L.insurance],
  },
  "caregiver-cost-canada": {
    title: "Caregiver Cost in Canada: What Changes the Price | PSW Direct",
    description: "What affects the cost of a caregiver in Canada: training, minimum hours, nights and who employs them. PSW Direct Ontario visits are $40/hour.",
    h1: "Caregiver Cost in Canada: What Changes the Price",
    intro: "There is no single Canadian price for a caregiver. Each province runs home care differently, and providers set their own private rates. These are the factors that move the number.",
    sections: [
      { heading: "What affects the hourly price", bullets: ["The kind of help: companionship, personal care or nursing", "The minimum visit length", "Nights, holidays and short notice", "Travel to rural or remote homes", "Whether you hire directly or book through a provider"] },
      { heading: "Costs people forget", bullets: ["Tax, where it applies", "Employer duties if you hire someone directly", "Supplies and equipment", "Backup when the caregiver is away"] },
      { heading: "The PSW Direct price in Ontario", paragraphs: ["We take bookings in Ontario only. Home care is $40/hour in 2-hour increments. We do not publish average prices for other provinces, because we do not have reliable figures for them."] },
    ],
    faqs: [
      { q: "Is home care free in Canada?", a: "Some publicly funded home care exists, and each province sets its own rules. In Ontario, it is arranged through Ontario Health atHome for people who qualify." },
      { q: "Is a live-in caregiver cheaper?", a: "It can lower the hourly cost, but it brings room, board, time off and employer duties. PSW Direct does not arrange live-in placements." },
      { q: "Does PSW Direct work outside Ontario?", a: "Not at this time." },
    ],
    cityLinks: HOME,
    related: [L.cost, { to: "/private-caregiver", label: "Hiring a private caregiver" }, { to: "/in-home-care-ontario", label: "Public and private care in Ontario" }, L.insurance],
  },
  "is-home-care-covered-by-insurance": {
    title: "Is Home Care Covered by Insurance in Ontario? | PSW Direct",
    description: "How to find out whether an Ontario health plan or benefit covers home care, and what to ask before booking. We do not promise coverage.",
    h1: "Is Home Care Covered by Insurance in Ontario?",
    intro: "Sometimes, but only your plan can tell you. PSW Direct cannot confirm coverage or promise that you will be paid back. Ask your plan these questions before you book.",
    sections: [
      { heading: "Questions for your insurer or benefits plan", bullets: ["Does my plan cover personal support at home, and is \"PSW\" the term it uses?", "Do I need a doctor's note or approval first?", "Is there a yearly limit, an hourly limit or a list of accepted providers?", "What must a receipt show?", "Do I pay first and claim later?"] },
      { heading: "Publicly funded home care is separate", paragraphs: ["If the person qualifies, the Ontario government pays for home care arranged by Ontario Health atHome. That is a different service from a private booking with PSW Direct."], source: ONTARIO_HOME_CARE },
      { heading: "Veterans", paragraphs: ["Eligibility for Veterans Affairs Canada programs is decided by Veterans Affairs Canada. Contact them about your own file and get any approval in writing before you count on it."] },
    ],
    faqs: [
      { q: "Will I get a receipt?", a: "Yes, you receive a record of the booking and payment. A receipt does not mean a plan will accept the claim." },
      { q: "Does OHIP cover private PSW visits?", a: "No. Private visits are paid by the family. OHIP-covered home care is arranged through Ontario Health atHome after an assessment." },
      { q: "Should I book before my plan replies?", a: "Only if you are comfortable paying the full cost yourself. Cancellations are non-refundable." },
    ],
    cityLinks: HOME,
    related: [L.cost, { to: "/in-home-care-ontario", label: "Public and private care in Ontario" }, L.private],
  },
  // ---------- Information only: care PSW Direct does not provide ----------
  "palliative-care-at-home": {
    title: "Palliative Care at Home in Ontario: Who to Call | PSW Direct",
    description: "How palliative care at home is arranged in Ontario, who provides it and what it costs. PSW Direct does not provide palliative care; here is who does.",
    h1: "Palliative Care at Home in Ontario: Where to Start",
    intro: "PSW Direct does not provide palliative, hospice or end-of-life care. If someone in your family is seriously ill and wants to be at home, this page explains who does provide that care in Ontario and how to ask for it.",
    informationOnly: { contactLabel: "Call Ontario Health atHome: 1-833-515-1234", contactHref: "tel:18335151234", note: "Ontario Health atHome is a public service and is separate from PSW Direct. In an emergency, call 911." },
    sections: [
      { heading: "What palliative care means", paragraphs: ["Palliative care is for people with a serious, life-limiting illness and for their families. It aims to relieve suffering and improve quality of life. It is not only for the last days: it can be given at any stage, often alongside treatment for the illness itself."], source: ONTARIO_PALLIATIVE },
      { heading: "Who to call first", bullets: ["The family doctor, nurse practitioner or specialist who already knows the illness", "Ontario Health atHome, 1-833-515-1234, which coordinates care at home and can refer to a residential hospice", "The hospital team, if the person is in hospital now. Ask before discharge what will be in place at home"], paragraphs: ["You can call Ontario Health atHome yourself. A referral can come from the patient, a family member or a friend, with the patient's consent."], source: OHAH_REFERRAL },
      { heading: "What a palliative team can bring to the home", bullets: ["Doctors, nurse practitioners and nurses who manage pain and other symptoms", "Personal support arranged through the care plan", "Help from pharmacy, physiotherapy and social services", "Emotional, spiritual and bereavement support for the family"], source: { label: "Ontario Health atHome: palliative care", href: "https://www.ontariohealthathome.ca/home-care/palliative-care/" } },
      { heading: "Questions to ask the care team", bullets: ["Which changes should we expect, and which ones should we call about?", "Who can give medication when a nurse is not here?", "How much help with washing and turning can we get through the public plan?", "Who do we phone at night and on weekends?", "What are the options if being at home stops working?"] },
      { heading: "What it costs", paragraphs: ["The Ontario government says patients do not pay for medically necessary palliative care services at home, in a hospice or in hospital. Ask your care coordinator what is included in your plan and what is not."], source: ONTARIO_PALLIATIVE },
      { heading: "Support for the family caregiver", paragraphs: ["The Ontario Caregiver Helpline is open 24 hours a day, 7 days a week at 1-833-416-2273. Your care coordinator can also tell you about respite, visiting volunteers and hospice day programs near you."], source: ONTARIO_PALLIATIVE },
      { heading: "Where PSW Direct fits, and where it does not", paragraphs: ["PSW Direct arranges private, non-clinical home-care visits, such as help with washing, meals, light tidying and company. We do not provide nursing, pain or symptom management, medication administration, hospice services or end-of-life care. The table shows who does what.", "If a palliative team is already involved, ask them first what help is missing. Then call us before you request a visit, so we can talk about whether ordinary home care is suitable. It never replaces the palliative team."],
        table: { caption: "A home-care visit is not part of a palliative care plan.", head: ["Need", "Palliative care team", "PSW Direct home-care visit"], rows: [
          ["Pain and other symptoms", "Assesses and treats them", "Does not assess or treat. Tells the family contact what was noticed"],
          ["Medication", "Prescribes it and arranges who gives it", "A reminder only, for medication the person takes themselves"],
          ["Wounds, catheters and pumps", "Nursing care", "Not provided"],
          ["Washing, meals and tidying", "Personal support may be in the care plan. Ask before you pay privately", "Everyday help, only if the team says it is suitable"],
          ["Emotional and bereavement support", "Counselling and spiritual care", "Company only, not counselling"],
        ] } },
    ],
    faqs: [
      { q: "Does PSW Direct provide palliative care?", a: "No. We arrange non-clinical home-care visits. Palliative care is provided by doctors, nurses and other professionals, and is arranged through a health care provider or Ontario Health atHome." },
      { q: "Can someone receive palliative care at home instead of in hospital?", a: "Yes, private homes are one of the places where palliative care is provided in Ontario. Whether it suits your family depends on the person's needs and the support at home, so discuss it with their doctor or care coordinator." },
      { q: "Is palliative care the same as hospice?", a: "Not exactly. Palliative care is a type of care that can be given at home, in hospital, in long-term care or in a hospice. A residential hospice is one of those places." },
      { q: "Who do we call if symptoms get worse at night?", a: "Call the after-hours number your palliative team gave you. If you do not have one, ask for it today. Call 911 in an emergency. PSW Direct cannot give medical advice." },
    ],
    related: [{ to: "/in-home-care-ontario", label: "Public and private home care in Ontario" }, { to: "/guides/psw-vs-nurse-difference", label: "PSW or nurse: what each one does" }, L.respite],
  },
};
