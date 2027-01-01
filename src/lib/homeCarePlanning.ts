import { seoStartingRate } from "./seoDisplayPricing";
import { getCityProfile, type CityTopic } from "./cityProfiles";

export interface PlanningFAQ { q: string; a: string }

/** Reviewed task planning, not capability, availability or clinical claims. */
const TASK_PLANNING: Record<string, PlanningFAQ[]> = {
  "diabetes-care": [
    { q: "What daily help is included for someone with diabetes?", a: "Meal preparation following the written plan, reminders for medication the person takes themselves, and help with hygiene and routines. Share the care team's instructions before booking." },
    { q: "Can a PSW give insulin or check blood sugar results?", a: "No. Insulin administration, dose changes, interpreting readings and clinical foot care require a regulated professional. Tell us who to contact about concerns." },
  ],
  "copd-home-care": [
    { q: "How can a visit help someone with COPD?", a: "By taking on tiring tasks such as washing, dressing, light meals and tidying at a comfortable pace. Describe which tasks cause breathlessness when requesting care." },
    { q: "Will the caregiver manage oxygen?", a: "No. Oxygen setup, adjustment and monitoring, and breathing assessment, stay with the regulated care team and equipment supplier. Share any written oxygen safety rules for the home." },
  ],
  "arthritis-care": [
    { q: "What tasks can be covered for arthritis?", a: "Help with fasteners and footwear, meal preparation, opening packaging, laundry and light housekeeping. List the movements that are painful before the visit." },
    { q: "Does the visit include exercises or pain treatment?", a: "No. Exercise programmes, pain treatment and joint assessment remain with regulated professionals; the caregiver follows existing written instructions only." },
  ],
  "parkinsons-care": [
    { q: "What should we share for someone with Parkinson's?", a: "Medication timing from the pharmacy or care team, swallowing instructions, transfer needs and the times of day that are hardest. Allow extra time for unhurried routines." },
    { q: "Can a PSW adjust Parkinson's medication?", a: "No. Reminders cover medication the person takes themselves at the agreed times. Dose changes and symptom assessment remain with the prescriber and care team." },
  ],
  "multiple-sclerosis-care": [
    { q: "How do we plan visits around MS fatigue?", a: "Describe when energy is usually lowest, heat sensitivity and which tasks to prioritise. Shorter routines and a written plan help the caregiver follow the person's preferences." },
    { q: "Is clinical MS care included?", a: "No. Infusions, assessment and rehabilitation are outside this non-clinical service. Transfers follow the care team's existing instructions and must be confirmed as suitable." },
  ],
  "heart-failure-care": [
    { q: "What daily help suits someone with heart failure?", a: "Meal preparation following the written diet and fluid plan, medication reminders, and help with washing, dressing and household tasks that are tiring." },
    { q: "Will the caregiver monitor symptoms?", a: "No. Symptom assessment and medication changes stay with the care team. Share who to contact about concerns; call 911 in an emergency." },
  ],
  "companion-care": [
    { q: "What makes a companionship visit useful?", a: "Share the person's interests, preferred conversation topics, hearing or communication needs and usual mealtime routine. Agree on familiar activities they want to do, rather than assuming the visit includes outings or transport." },
    { q: "Can companionship replace supervision?", a: "A companion visit is not clinical supervision or a finding that someone can safely be left alone. Describe supervision concerns before requesting care and ask the care team about changing needs." },
  ],
  "personal-care-assistance": [
    { q: "What should we prepare for personal care?", a: "Explain bathing, dressing and toileting needs separately. List equipment, transfer requirements and the person's preferences about privacy and consent. Confirm that the caregiver can assist with the requested tasks." },
    { q: "What if my loved one declines help?", a: "Share how the person expresses consent or discomfort and who should be contacted if help is declined. Personal care must not be forced; agree on a respectful approach and alternatives before the visit." },
  ],
  "mobility-assistance": [
    { q: "Can one caregiver assist with transfers?", a: "That depends on the person's needs, equipment and existing transfer instructions. Describe the help required before booking; do not assume one caregiver can perform every transfer or operate unfamiliar equipment." },
    { q: "Does mobility help include rehabilitation?", a: "No. Support with familiar mobility aids follows the existing care plan. Assessment, exercise prescriptions, rehabilitation and changes to movement restrictions remain with regulated professionals." },
  ],
  "light-housekeeping-services": [
    { q: "Which household tasks should we list?", a: "Prioritize care-related work such as dishes after a meal, the client's laundry, bed making and tidying their main living space. Identify supplies and tasks that must be completed within the accepted visit." },
    { q: "Is this a whole-home cleaning service?", a: "No. This is light housekeeping within a personal support visit, not deep cleaning, heavy lifting, repairs or hazardous work. Explain the tasks so suitability can be confirmed." },
  ],
  "recovery-care": [
    { q: "How do we plan daily help during recovery?", a: "Start with washing, dressing, meals and everyday movement that the person needs help with. Provide discharge restrictions and equipment instructions from the care team, and plan support for the time between accepted visits." },
    { q: "Does recovery support include treatment or hospital pickup?", a: "No. PSWs do not provide wound treatment or clinical care. Nursing, medication management and rehabilitation stay with the care team, and recovery outcomes are not guaranteed. Hospital pickup is not part of a home-care visit; call the office to confirm whether it is currently available." },
  ],
  "memory-care": [
    { q: "What should families share about dementia-related routines?", a: "Describe familiar activities, how the person communicates comfort or distress, preferred names, mealtime routines and supervision concerns. Agree on consent, contact instructions and a family handover before relying on replacement support." },
    { q: "Are dementia specialist skills or continuous care included?", a: "No dementia-specialist qualification, clinical supervision, guaranteed safety or continuous coverage is promised. The individual caregiver's suitability must be confirmed for the daily tasks requested." },
  ],
  "family-caregiver-relief": [
    { q: "What belongs in a respite handover?", a: "List the agreed daily tasks, meals, communication preferences, care-team instructions and who is reachable during the visit. Confirm who resumes care at the end and wait for caregiver acceptance before leaving someone dependent on replacement support." },
    { q: "Can I stay home during a relief visit?", a: "You can request help while you rest at home or attend to other responsibilities. Explain who will be present and what the caregiver should do; the accepted visit covers only the agreed time and non-clinical tasks." },
  ],
  "medication-reminder-services": [
    { q: "What does a medication reminder cover?", a: "A prompt at the agreed time for medication the client takes themselves, within the existing care plan. Supply a current schedule from the pharmacy or care team and instructions for reporting concerns." },
    { q: "Can the caregiver change doses or manage medication?", a: "No. PSWs do not prescribe, change doses, manage medication or replace nursing medication administration. Clinical questions and changes must go to the appropriate regulated professional." },
  ],
  "bathing-assistance": [
    { q: "What bathroom details matter before a visit?", a: "Describe the bath or shower, grab bars, bathing chair and transfer equipment, along with the person's preferred washing routine. Have familiar supplies ready and confirm the caregiver's ability to assist." },
    { q: "Can bathing support include skin or wound treatment?", a: "No. Assistance with everyday washing is non-clinical and requires consent. Clinical skin assessment, wound care and treatment belong with a regulated professional." },
  ],
  "dressing-assistance": [
    { q: "How can we prepare for dressing help?", a: "Set out clothing the person has chosen and explain fasteners, adaptive clothing, painful movements and any discharge restrictions. Allow the person to do the parts they can manage at their own pace." },
    { q: "Can dressing help be requested with other daily tasks?", a: "Yes. Choose the relevant Home Care tasks, such as personal care, meals or companionship, and explain priorities. Suitability and the scope of the accepted visit must be confirmed." },
  ],
  "toileting-assistance": [
    { q: "What should we explain about bathroom routines?", a: "Share transfer needs, familiar equipment, continence products and the person's usual routine. Agree on privacy, supplies and how the person communicates that assistance is needed." },
    { q: "Are catheter procedures included?", a: "No. Daily hygiene and assistance with continence products are different from catheter procedures, clinical assessment or treatment, which require the appropriate regulated professional." },
  ],
  "aging-in-place": [
    { q: "Where should a family start with regular support?", a: "Identify daily tasks that have become difficult, such as washing, meals or keeping care areas tidy. Prioritize what a visit should cover and decide who helps between visits; a support visit does not establish that living alone is safe." },
    { q: "Are recurring visits or the same caregiver guaranteed?", a: "No. Each request depends on address coverage, suitability and caregiver acceptance. Share preferred routines and scheduling needs, but do not rely on continuity or future visits before they are confirmed." },
  ],
  "post-surgery-care": [
    { q: "What instructions are needed after surgery?", a: "Provide the surgical team's permitted activities, movement and lifting restrictions, dietary instructions and equipment needs. Request ordinary daily help within those limits; the PSW must not interpret or change clinical advice." },
    { q: "Is post-surgical home support a medical service?", a: "No. PSWs do not provide wound treatment or clinical care. Visits cover confirmed daily living tasks once at home, not nursing, medication management, rehabilitation or a guaranteed recovery. Hospital pickup is not included; call the office to confirm whether it is currently available." },
  ],
  "hip-replacement-recovery": [
    { q: "How do we prepare for help after hip replacement?", a: "Provide the surgeon's individual movement precautions and the therapist's transfer instructions. Explain seating, clothing and mobility equipment so the caregiver's suitability can be checked rather than assuming a standard technique." },
    { q: "Will the PSW direct rehabilitation?", a: "No. The regulated care team directs rehabilitation and recovery. The visit is for agreed daily activities within the supplied instructions, with no promised recovery timeline or specialist qualification. PSWs do not provide wound treatment or clinical care." },
  ],
  "knee-replacement-recovery": [
    { q: "What should we share after knee replacement?", a: "Explain weight-bearing restrictions, familiar mobility aids and which washing, dressing or meal tasks need help. Follow the individual discharge plan and confirm whether the caregiver can assist with transfers." },
    { q: "Does the visit include physiotherapy or pain treatment?", a: "No. Exercise progression, wound treatment, pain treatment and clinical decisions belong with regulated professionals. Medication reminders are only prompts for medication the client takes themselves under the existing care plan." },
  ],
  "stroke-recovery-care": [
    { q: "What information helps plan daily support after a stroke?", a: "Describe communication methods, transfer needs, familiar equipment and written dietary or swallowing instructions from the care team. Confirm the requested tasks and individual caregiver's suitability before relying on a visit." },
    { q: "Does a PSW assess swallowing or provide stroke rehabilitation?", a: "No. Swallowing assessment, rehabilitation and clinical monitoring are regulated care-team responsibilities. Home support follows the existing plan for agreed everyday tasks." },
  ],
};

export function servicePlanningFAQs(service: string): PlanningFAQ[] {
  return TASK_PLANNING[service] ?? [];
}

const lowerFirst = (text?: string) => text && text.charAt(0).toLowerCase() + text.slice(1);

/** Communication planning for actual daily tasks; never a fluency credential. */
export function languageTaskPlanning(service: string, language: string): string {
  const prompts: Record<string, string> = {
    "personal-care-assistance": "Explain how the person gives consent, declines help or asks for privacy. Separate washing, dressing and bathroom instructions rather than treating every personal-care task as interchangeable.",
    "companion-care": "Share familiar conversation topics, preferred activities and how the person signals that they would like quiet time. Shared language does not establish shared interests or replace supervision.",
    "bathing-assistance": "Agree on the words the person uses for water temperature, privacy, discomfort and stopping. Explain their washing preferences before touching or moving them; language agreement is not permission to proceed without consent.",
    "dressing-assistance": "Share the person's names for clothing, their choices and how they describe painful movements. Explain any written movement precautions and let them do the parts they can manage independently.",
    "toileting-assistance": "Discuss discreet words or signals for bathroom assistance and where familiar supplies are kept. Explain how the person requests privacy or reports discomfort without assuming they will ask directly.",
    "mobility-assistance": "Agree on short movement cues and a clear signal to stop. Supply the care team's transfer instructions and describe familiar equipment; a language match does not prove the caregiver can safely perform a transfer.",
    "light-housekeeping-services": "Name the care-related tasks, supplies and rooms involved. Explain household preferences and priorities for the accepted visit; shared language does not expand this into deep cleaning or hazardous work.",
    "medication-reminder-services": "Explain how the person prefers a reminder and provide the written schedule from the pharmacy or care team. Prompts are for medication the client takes themselves; do not ask the caregiver to translate clinical advice, change a dose or administer medication.",
    "family-caregiver-relief": "Write a handover with familiar words for comfort, meals, rest and asking for help. Confirm a reachable family contact and who resumes care when the accepted hours end; language preference is not a promise of specialist dementia skills.",
  };
  return `For a visit requested in ${language}, ${lowerFirst(prompts[service]) ?? "explain communication preferences, the agreed daily tasks and how consent or discomfort is expressed."} Confirm communication and task suitability with the accepting caregiver. Interpreting clinical advice remains outside this non-clinical visit.`;
}

/** Planning advice keyed to verified city-profile topics; states no local language facts. */
const LANGUAGE_LOCAL_PLANNING: Partial<Record<CityTopic, (city: string, language: string) => string>> = {
  "multigenerational-households": (city, language) => `If several generations share the home in ${city}, name one main contact who can answer the caregiver's questions, and say which family members speak ${language}, English or both.`,
  "commuter-community": (city, language) => `If the family will be at work or commuting from ${city} during the visit, leave a reachable number for someone who can speak with your loved one in ${language}.`,
  "bilingual-care": (city, language) => `Say which language your loved one wants for everyday conversation and which one written notes should use at the ${city} home. The two are not always the same as ${language}.`,
  "rural": (city) => `For a home outside the centre of ${city}, a language match may involve more travel. Offer more than one possible date and include clear directions.`,
  "northern-community": (city) => `Distances around ${city} can be long. Offer more than one possible date so a language match has a better chance of being considered.`,
  "seasonal-population": (city) => `If your loved one lives in ${city} for only part of the year, book for the home where the visit will happen.`,
  "university-town": (city, language) => `If a relative studying or working in ${city} is the family contact, confirm when they can be reached and whether they can speak ${language} with your loved one by phone.`,
  "aging-in-place": (city, language) => `For regular visits at a ${city} home, write the daily routine in both ${language} and English so any caregiver who accepts can follow it.`,
};

export function languageLocalPlanning(city: string, language: string): string[] {
  if (language === "English") return []; // notes assume a language other than English
  return (getCityProfile(city).topics ?? [])
    .flatMap(topic => LANGUAGE_LOCAL_PLANNING[topic]?.(city, language) ?? []).slice(0, 2);
}

export function homeCareFAQs(place: string): PlanningFAQ[] {
  return [
    { q: `How much does home care cost in ${place}?`, a: `Home care is $${seoStartingRate("home-care")}/hour, booked in 2-hour increments. Applicable taxes and your total are shown before you submit a booking. Requests marked ASAP may include a rush fee, which is included in that total. Doctor escort and hospital pickup are not part of a home-care visit; call the office to confirm whether they are currently available.` },
    { q: "How are coverage and a suitable caregiver confirmed?", a: "Share the exact care address, requested date and hours, tasks, equipment and communication needs. Address coverage, suitability and caregiver acceptance must be confirmed during booking; a page or nearby listing does not guarantee a visit." },
    { q: "Can I request regular care, respite or daily help after surgery?", a: "Select Home Care and the relevant personal-care, meal, companionship or respite tasks. Describe recovery restrictions or dementia-related routines as context. These are non-clinical visits, not nursing, wound care, medication management, rehabilitation or specialist treatment." },
    { q: "Does 24/7 support mean round-the-clock care?", a: "No. Customer support is available 24 hours a day, 7 days a week for questions about requests. Same-day, overnight and continuous care visits are not guaranteed; wait for confirmation before relying on replacement support." },
  ];
}

export function homeCareParent(service: string): { path: string; label: string } {
  if (service === "memory-care") return { path: "/dementia-care-ontario", label: "Dementia care at home in Ontario" };
  if (service === "family-caregiver-relief") return { path: "/respite-care-ontario", label: "Respite care in Ontario for family caregivers" };
  if (["post-surgery-care", "hip-replacement-recovery", "knee-replacement-recovery"].includes(service)) return { path: "/post-surgery-care-ontario", label: "Post-surgery home care in Ontario" };
  if (service === "recovery-care") return { path: "/home-care-after-hospital-discharge", label: "Home care after hospital discharge in Ontario" };
  if (service === "aging-in-place") return { path: "/senior-home-care", label: "Senior home care in Ontario" };
  if (service === "companion-care") return { path: "/companionship-for-seniors", label: "Companionship for seniors in Ontario" };
  if (["personal-care-assistance", "bathing-assistance", "dressing-assistance"].includes(service)) return { path: "/help-with-bathing-elderly", label: "Help with bathing and dressing an elderly parent" };
  return { path: "/home-care-ontario", label: "Home care and daily task planning in Ontario" };
}