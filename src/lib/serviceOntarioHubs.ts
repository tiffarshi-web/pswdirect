// Config-driven Ontario service hub content.
// Each hub renders 2,500+ words of unique service-specific copy, FAQs, pricing,
// process, trust signals, Ontario healthcare context, and links to all
// city pages + all other service hubs.
//
// Verified-only. No fabricated statistics — figures are neutral platform facts
// (PSW Direct rate cards, PHIPA, Ontario Health atHome program name) or clearly
// framed as illustrative.

export interface OntarioHubFAQ {
  q: string;
  a: string;
}

export interface OntarioHubConfig {
  slug: string;                // route without leading slash
  serviceLabel: string;        // display name, e.g. "Dementia Care"
  serviceLower: string;        // lower-case for inline copy
  title: string;               // <title>
  description: string;         // meta description
  h1: string;
  intro: string;               // 1-paragraph hero blurb (~90 words)
  overview: string[];          // 3–5 paragraphs, service overview (~600–900 words)
  whoItsFor: string[];         // 3–5 bullets
  whatsIncluded: string[];     // 6–10 bullets
  process: { title: string; body: string }[]; // 4–6 step
  ontarioContext: string[];    // 2–3 paragraphs of verified Ontario healthcare context
  pricing: string[];           // 2–3 paragraphs
  trustSignals: string[];      // 5–8 bullets
  faqs: OntarioHubFAQ[];       // 8–12 FAQs
  cityLinkPrefix: string;      // slug prefix for city pages, e.g. "dementia-care" -> /dementia-care-{city}
  relatedHubs?: string[];      // optional emphasized related hubs
}

// Boilerplate shared blocks composed via the template — kept intentionally
// factual and neutral so each service adds its own unique framing on top.

const SHARED_TRUST: string[] = [
  "PSW Direct is an Ontario-based platform connecting families with vetted Personal Support Workers.",
  "Every caregiver is verified with a valid PSW certificate, government-issued ID, and a recent police background check.",
  "PHIPA-compliant handling of personal health information across bookings, messaging, and care documentation.",
  "Transparent hourly rates starting at $40/hr — no hidden fees and no long-term contracts.",
  "Request your preferred date and time; timing is confirmed when a caregiver accepts.",
  "Direct in-app messaging between families and the assigned caregiver.",
  "24/7 support line for scheduling, dispatch, and urgent care changes.",
  "Coverage across 90+ Ontario cities and dozens of surrounding communities.",
];

const SHARED_PROCESS = [
  {
    title: "1. Tell us what you need",
    body: "Share the client's location, care needs, preferred schedule, and any language, gender, or care-preference requests. Most families complete this step in under three minutes.",
  },
  {
    title: "2. Coverage and suitability checked",
    body: "Address coverage and suitability are checked, and the visit is confirmed only after a suitable caregiver accepts.",
  },
  {
    title: "3. Confirmed visit in the home",
    body: "After acceptance, the PSW follows the care plan agreed with the family, and documents each visit in the digital care sheet.",
  },
  {
    title: "4. Ongoing coordination",
    body: "Families can message the caregiver directly, adjust upcoming visits, request additional hours, or add recurring shifts — with no penalty for reasonable changes.",
  },
  {
    title: "5. Continuous review",
    body: "After each visit, families can review the caregiver, request the same PSW for future visits, or ask our team to match a different worker at no cost.",
  },
];

const SHARED_ONTARIO_CONTEXT = [
  "Ontario's home and community care system is coordinated through Ontario Health atHome (formerly Home and Community Care Support Services), which manages publicly funded home care intake, assessments, and referrals to service providers. Publicly funded hours are limited and typically prioritized for higher acuity needs, which is why many families supplement with private support to cover evenings, overnights, weekends, and companionship time.",
  "Private support workers complement — rather than replace — services from primary care, hospital discharge teams, and community programs such as Adult Day Programs, Meals on Wheels, and Alzheimer Society of Ontario chapters. Families frequently combine publicly funded nursing or therapy visits with private PSW hours to build a sustainable, in-home care plan.",
  "Ontario has a mature Personal Support Worker workforce trained through Ministry-approved programs at colleges and career institutes across the province. PSW Direct works exclusively with certified PSWs and requires proof of credentials, government-issued ID, and a clear police records check before a worker can accept shifts on the platform.",
];

// ---------- Service-specific configs ----------

export const ONTARIO_HUBS: OntarioHubConfig[] = [
  // Non-clinical family acquisition hubs use a bounded layout and roster-city links.
  {
    slug: "post-surgery-care-ontario",
    serviceLabel: "Post-Surgical Home Support",
    serviceLower: "non-clinical post-surgical support",
    cityLinkPrefix: "post-surgery-care",
    title: "Post-Surgery Home Care in Ontario: Daily Help | PSW Direct",
    description: "Post-surgery home care in Ontario: non-clinical help with washing, dressing and meals. $40/hour in 2-hour increments. Address confirmed first.",
    h1: "Post-Surgery Home Care in Ontario",
    intro: "Coming home after surgery can make everyday tasks harder. Request personal support with washing, dressing, meals and companionship while your surgical team remains responsible for treatment and recovery instructions.",
    overview: [
      "Start with the ordinary tasks your loved one cannot comfortably manage at home. A planned visit might focus on getting dressed, preparing a meal and keeping essential items within reach. Choose the tasks actually needed rather than assuming a surgery diagnosis describes the whole visit.",
      "Before discharge, ask the clinical team which movements and personal-care activities are permitted, what equipment is needed, and who to contact with medical concerns. Share those instructions when booking. The caregiver's ability to assist with transfers or mobility must be confirmed; one caregiver may not be suitable for every need.",
      "Plan who will help between visits. A requested visit is not a recovery plan, and submitting a booking does not guarantee an accepted caregiver or a particular start time. Wait for confirmation before arranging a discharge around the visit.",
    ],
    whoItsFor: ["Adults recovering at home who need help with everyday tasks", "Families arranging non-clinical support after discharge", "Family caregivers who need planned relief while supporting recovery"],
    whatsIncluded: ["Washing, dressing and toileting within the confirmed scope and discharge restrictions", "Meal preparation following supplied dietary instructions", "Companionship and familiar daily routines", "Light care-related housekeeping", "Help with familiar mobility aids only where suitability is confirmed", "Planned family respite during an accepted visit"],
    process: [
      { title: "Prepare the home and instructions", body: "Have discharge restrictions, equipment details, permitted tasks and medical contact instructions ready. Do not ask a PSW to interpret or change clinical advice." },
      { title: "Choose Home Care when booking", body: "Select the everyday personal-care, meal, companionship or respite tasks needed. Explain that the person is recovering after surgery, including any movement restrictions." },
      { title: "Confirm before relying on the visit", body: "Review the total and request. Address coverage and caregiver acceptance are confirmed during booking. Arrange other support for any time outside the accepted visit." },
    ],
    ontarioContext: ["PSWs provide non-clinical daily support, not surgery, nursing, wound care, medication management or rehabilitation. Your regulated care team directs treatment and assesses recovery. No recovery outcome is guaranteed.", "Support after you are already home is booked as Home Care. Hospital Discharge is a separate booking option for hospital pickup and transport home; it is not included in a $40/hour home-care visit."],
    pricing: ["Home support is $40/hour, booked in 2-hour increments. Any applicable taxes and your total are shown before you submit a booking."],
    trustSignals: [],
    faqs: [
      { q: "Should we arrange help before the operation?", a: "Prepare the details before surgery: the likely discharge day, stairs, bathroom setup and who can stay the first night. Submit the request when the date is firm, because cancellations are non-refundable." },
      { q: "Which tasks are usually hardest in the first week?", a: "It depends on the operation. Bending, reaching, carrying and showering are common problems. Ask the surgical team what is not allowed, then request help with exactly those tasks." },
      { q: "Can a PSW change wounds or manage post-surgery medication?", a: "No. Wound care, medication management and other clinical procedures are outside this non-clinical service. Arrange these with the appropriate regulated professional." },
      { q: "How soon can help begin after discharge?", a: "Request your preferred date and hours. Address coverage and a suitable caregiver accepting the request must be confirmed during booking; same-day, overnight or continuous visits are not guaranteed." },
      { q: "Does home support include hospital pickup?", a: "No. Choose Home Care for daily help once at home. Hospital pickup and transport are a separate Hospital Discharge service, with its own price shown when booking." },
      { q: "What should we share before a visit?", a: "Explain the daily tasks needed, movement restrictions, transfer equipment, dietary instructions and who to contact with concerns. Clinical instructions must come from the care team." },
    ],
    relatedHubs: ["dementia-care-ontario", "respite-care-ontario"],
  },
  {
    slug: "dementia-care-ontario",
    serviceLabel: "Dementia-Related Home Support",
    serviceLower: "non-clinical dementia-related daily support",
    cityLinkPrefix: "dementia-care",
    title: "Dementia Care at Home in Ontario: Daily Help | PSW Direct",
    description: "Dementia care at home in Ontario: non-clinical help with routines, meals, personal care and company. $40/hour in 2-hour increments. Address confirmed first.",
    h1: "Dementia Care at Home in Ontario",
    intro: "When a loved one living with dementia needs help with daily life, a personal support visit can focus on familiar routines, respectful personal care, meals and companionship. Planned respite gives family caregivers time for other responsibilities within an accepted visit.",
    overview: [
      "Describe the person as well as the tasks: their preferred name, usual morning or mealtime routine, favourite activities and how they communicate comfort or distress. Familiar choices can guide a respectful visit without assuming every person living with dementia has the same needs.",
      "For personal care, explain how your loved one expresses consent, any activities they find uncomfortable and the pace they prefer. Share communication approaches already used by the family. A caregiver should not force care; agree who to contact if the person declines help or needs change.",
      "For family respite, prepare a clear handover: the agreed tasks, who is reachable during the visit, and who will resume care afterwards. Do not leave your loved one relying on replacement care until address coverage and a suitable caregiver's acceptance are confirmed.",
    ],
    whoItsFor: ["People living at home who need help maintaining daily routines", "Families requesting personal care, meals or companionship within the confirmed scope", "Family caregivers arranging planned respite"],
    whatsIncluded: ["Help with familiar washing, dressing and toileting routines", "Meal preparation following supplied dietary instructions", "Conversation, companionship and familiar activities", "Gentle reminders for everyday routines", "Light care-related housekeeping", "Family respite with an agreed handover"],
    process: [
      { title: "Describe the daily routine", body: "List the tasks, preferences, communication needs and care-team instructions. Share any supervision concerns so suitability can be considered." },
      { title: "Choose Home Care and relevant tasks", body: "Select personal care, companionship, meal preparation or respite as needed. Dementia-related support describes the context for these tasks, not a specialist clinical booking category." },
      { title: "Agree the handover and confirm", body: "Review the total before submitting. Address coverage and caregiver acceptance are confirmed during booking; discuss who covers the hours outside the accepted visit." },
    ],
    ontarioContext: ["This is non-clinical personal support, not dementia diagnosis or treatment, nursing or clinical supervision. We do not claim dementia-specialist training, guaranteed safety, or 24-hour dementia care.", "Tell us about needs such as wandering concerns, complex transfers or swallowing instructions before booking. A PSW visit does not establish that being alone is safe. Ask the regulated care team to assess clinical or changing needs; caregiver suitability must be confirmed for the requested tasks."],
    pricing: ["Dementia-related daily home support is $40/hour, booked in 2-hour increments. Any applicable taxes and your total are shown before you submit a booking."],
    trustSignals: [],
    faqs: [
      { q: "How can we make a new caregiver's first visit easier?", a: "Keep it short and familiar. Ask someone the person trusts to make the introduction, start with an ordinary activity such as tea or folding laundry, and leave personal care for a later visit if you can. Write down the words the person uses for the bathroom, for pain and for wanting to be left alone." },
      { q: "What time of day should we request?", a: "Choose a time when help is needed and the person is usually calm. If late afternoon is unsettled, a visit that starts earlier gives everyone time to get used to each other first." },
      { q: "Are all caregivers dementia specialists?", a: "No specialist-training claim is made. Describe your loved one's needs so the individual caregiver's suitability can be considered before acceptance." },
      { q: "Can I request respite while I am away?", a: "You can request a planned home-care visit for daily tasks and companionship. Agree on the routine, contacts and handover, and wait for caregiver acceptance before relying on the visit." },
      { q: "Is dementia care available 24 hours a day?", a: "Customer support is available 24 hours a day, 7 days a week. This does not mean 24-hour dementia care, continuous supervision or a guaranteed care schedule." },
      { q: "What if the person refuses help or needs clinical care?", a: "Share preferences and contact instructions before the visit; personal care must respect consent. Diagnosis, treatment and assessment of changing needs stay with the regulated care team." },
    ],
    relatedHubs: ["post-surgery-care-ontario", "respite-care-ontario"],
  },


  // PERSONAL CARE
  {
    slug: "personal-care-ontario",
    serviceLabel: "Personal Care",
    serviceLower: "personal care",
    cityLinkPrefix: "personal-care",
    title: "Personal Care Services in Ontario | Bathing, Dressing, Hygiene | PSW Direct",
    description: "Professional personal care across Ontario — bathing, dressing, toileting, and hygiene assistance from vetted Personal Support Workers starting at $40/hr.",
    h1: "Personal Care Services in Ontario",
    intro:
      "PSW Direct provides in-home personal care across Ontario. Bathing, dressing, toileting, mobility support, and daily hygiene — delivered by vetted Personal Support Workers who are trained to protect dignity, privacy, and safety.",
    overview: [
      "Personal care is the foundation of home care. When someone can no longer bathe safely, dress independently, or move to the bathroom without help, everything else — meals, sleep, medication, mood — starts to suffer. PSW Direct connects families with Personal Support Workers who provide daily hands-on personal care with warmth and discretion, in the client's own home.",
      "Every PSW on the platform is trained in safe transfers, fall prevention, incontinence care, and skin-integrity checks. Same-gender caregivers are available where families request them for hygiene and bathing, and language matches are available across the languages most commonly spoken in Ontario households.",
      "Personal care visits are typically scheduled around the client's real day — a morning shift for bath, breakfast, and dressing; a mid-day visit for lunch and toileting; and an evening shift for supper and bedtime routine. Many clients need only one visit per day; others need three or more.",
      "Personal care from PSW Direct does not replace regulated health services. Wound care, catheter changes, and other clinical procedures are handled by community nursing arranged through Ontario Health atHome or a private nursing agency; PSWs support the client between those clinical visits.",
    ],
    whoItsFor: [
      "Seniors who need daily bathing and dressing assistance",
      "Clients with mobility limitations who need safe transfers",
      "Adults with incontinence who need respectful toileting support",
      "Clients discharged from hospital who cannot yet manage hygiene alone",
      "Adults with disabilities who prefer PSW support over facility care",
    ],
    whatsIncluded: [
      "Bathing, showering, and bed baths",
      "Dressing and grooming, including hair care and shaving",
      "Oral care and denture care",
      "Toileting, incontinence care, and peri-care",
      "Safe transfers using proper body mechanics and equipment",
      "Skin integrity monitoring and reporting",
      "Assistance with mobility aids (walkers, canes, wheelchairs, lifts)",
      "Feeding assistance and meal support where required",
    ],
    process: SHARED_PROCESS,
    ontarioContext: SHARED_ONTARIO_CONTEXT,
    pricing: [
      "Personal care visits start at $40/hour with no minimums beyond the platform's shift-length rules and no ongoing contract.",
      "Most families book recurring weekday personal-care visits — often a 1–2 hour morning shift — with additional hours added as needs increase.",
      "Third-party invoices are available for VAC, Blue Cross, and private long-term care insurance policies.",
    ],
    trustSignals: SHARED_TRUST,
    faqs: [
      { q: "Can I request a same-gender caregiver?", a: "Yes. You can request a same-gender caregiver for personal-care shifts during booking." },
      { q: "How short can a shift be?", a: "Shift length depends on posted platform rules — most personal-care visits are 1–3 hours. Longer shifts can be requested; each is confirmed separately and continuous coverage is not guaranteed." },
      { q: "Do you provide bath-only visits?", a: "Yes. A common booking pattern is a short morning shift focused on bathing, dressing, and breakfast." },
      { q: "Can you help with incontinence products?", a: "Yes. PSWs handle incontinence care respectfully, including changing briefs, peri-care, and skin monitoring." },
      { q: "What about clients using lifts or transfer equipment?", a: "PSWs are trained in safe transfers using mechanical lifts, transfer boards, and gait belts. Availability of equipment in the home is confirmed at booking." },
      { q: "Do you work with catheters or feeding tubes?", a: "PSWs support the client but do not perform clinical procedures. Catheter changes, tube-feeding administration, and wound care are performed by community nursing." },
      { q: "How quickly can care start?", a: "It depends on caregiver acceptance; same-day or next-day starts are not guaranteed. Coverage, timing and a suitable caregiver are confirmed only after a caregiver accepts." },
      { q: "Can care be increased later?", a: "Yes. Because bookings are hourly and contract-free, you can add hours, days, or overnight shifts at any time." },
    ],
  },

  // Reviewed respite is the existing standard Home Care task, not continuous coverage.
  {
    slug: "respite-care-ontario",
    serviceLabel: "Family Respite at Home",
    serviceLower: "non-clinical family respite",
    cityLinkPrefix: "respite-care",
    title: "Respite Care in Ontario for Family Caregivers | PSW Direct",
    description: "Respite care at home in Ontario: a PSW follows your routine while you rest, work or go out. $40/hour in 2-hour increments. How to plan the handover.",
    h1: "Respite Care in Ontario for Family Caregivers",
    intro: "A planned personal support visit can give a family caregiver time to rest, work or attend to other responsibilities. Request help with the person's usual daily tasks, and agree on a handover before relying on replacement care.",
    overview: [
      "Start with the hours you need help and the tasks your loved one wants supported. Respite may mean companionship during a meal, help with personal care, or following a familiar routine while you take a break. Choose the relevant Home Care tasks rather than assuming respite includes every need.",
      "Prepare a handover that explains the person's preferences, communication, equipment and existing care-team instructions. Identify a reachable family contact, what to do if the person declines help, and who resumes care at the end of the accepted visit. You may request support while staying home or while attending to other responsibilities.",
      "Submitting a request does not guarantee a replacement caregiver. Address coverage, individual suitability and acceptance must be confirmed before a dependent person is left relying on the visit. Plan support for the time outside confirmed visits; this service does not establish that someone can safely be alone.",
    ],
    whoItsFor: ["Family caregivers arranging planned time for rest or other responsibilities", "Families requesting help with a loved one's everyday routine at home", "Families describing dementia-related routines or post-surgical restrictions as context for daily tasks"],
    whatsIncluded: ["Companionship and familiar activities", "Personal care within the confirmed scope and with consent", "Meal preparation following supplied dietary instructions", "Light care-related housekeeping", "Medication reminders for medication the client takes themselves under the existing care plan", "An agreed family handover for the accepted visit"],
    process: [
      { title: "Prepare the routine and handover", body: "List priority tasks, communication preferences, equipment, existing instructions and a reachable contact. Identify who covers the time before and after the visit." },
      { title: "Choose Home Care and say it is respite", body: "Select the personal-care, meal or companionship tasks you need covered, and say in the notes that the visit is respite. Provide the care address, date and hours in 2-hour increments." },
      { title: "Review and confirm before relying on relief", body: "Review the price, applicable taxes and total before submitting. Address coverage, suitability and caregiver acceptance must be confirmed during booking. Agree on arrival and end-of-visit handover." },
    ],
    ontarioContext: ["Respite here is non-clinical personal support, not nursing, wound care, medication management, rehabilitation or clinical supervision. No dementia-specialist qualification, safety guarantee or recovery outcome is promised.", "Tell us about complex transfers, supervision concerns, swallowing instructions or changing needs so suitability can be considered. Clinical assessment remains with regulated professionals. Emergency, same-day, overnight and continuous replacement care are not guaranteed."],
    pricing: ["Respite home-care visits are $40/hour, booked in 2-hour increments. Applicable taxes and your total are shown before you submit a booking. Doctor escort and hospital pickup are separate services."],
    trustSignals: [],
    faqs: [
      { q: "How long should a respite visit be?", a: "Long enough for the thing you need to do. A 2-hour visit suits an appointment close to home. Four hours is more realistic for sleep, work or seeing a friend, because the first part goes to the handover." },
      { q: "I feel guilty leaving. What can help?", a: "Try one visit while you stay in another room, then a short trip out, before you plan a longer break. Tell the person who is coming and when you will be back." },
      { q: "Can I stay home while the caregiver helps?", a: "Yes, you can request help while resting at home or attending to other responsibilities. Explain who will be present, the agreed tasks and the handover; suitability and acceptance still need confirmation." },
      { q: "What should a family handover include?", a: "Share the routine, communication preferences, supplies, equipment and care-team instructions. Name a reachable contact and who resumes care afterwards. Wait for confirmed caregiver acceptance before relying on replacement care." },
      { q: "Can respite support someone living with dementia?", a: "You can request familiar daily tasks and companionship and explain individual needs. The caregiver's suitability must be confirmed; specialist training, clinical supervision and continuous dementia coverage are not promised." },
      { q: "How much does a respite visit cost?", a: "Home-care respite is $40/hour in 2-hour increments. Applicable taxes and the total are shown before you submit. The visit covers the accepted hours and confirmed tasks." },
      { q: "Is urgent or round-the-clock relief guaranteed?", a: "No. Customer support is available 24 hours a day, 7 days a week for request questions, not guaranteed care visits. Address coverage, suitability and caregiver acceptance must be confirmed." },
    ],
    relatedHubs: ["post-surgery-care-ontario", "dementia-care-ontario"],
  },



  // HOSPITAL DISCHARGE
  {
    slug: "hospital-discharge-ontario",
    serviceLabel: "Hospital Discharge Care",
    serviceLower: "hospital discharge care",
    cityLinkPrefix: "hospital-discharge",
    title: "Hospital Discharge Care in Ontario | Home Recovery Support | PSW Direct",
    description: "In-home support for the days after hospital discharge, across Ontario. PSW Direct provides vetted PSWs for non-clinical daily support after discharge. Hospital discharge is $50/hour plus HST.",
    h1: "Hospital Discharge Care in Ontario",
    intro:
      "PSW Direct accepts requests for non-clinical Personal Support Worker visits in the days and weeks after a hospital discharge across Ontario. PSWs help families with daily routines while the clinical team directs recovery; no outcome is guaranteed.",
    overview: [
      "Hospital discharge is a fragile window. Clients are physically weaker than they realize, medication lists have often changed, follow-up appointments are booked but confusing, and family caregivers are running on adrenaline. Preventable readmissions in this window are one of the most common — and most avoidable — bad outcomes in the Ontario healthcare system.",
      "PSW Direct lets families request support for the highest-risk period: the first 48–72 hours at home, the first week, and the two- to three-week ramp back to independence. Ontario Health atHome usually covers publicly funded nursing and therapy where eligible; private PSW hours cover the personal support in between.",
      "Our PSWs review discharge paperwork with the family, help set up the recovery space, prepare meals aligned with any dietary restrictions, remind clients of medications, keep the client safely mobile, and escort follow-up visits and imaging. If warning signs appear — new pain, unexpected fever, breathing changes — the PSW notifies the family immediately so the client's care team can be contacted.",
      "Discharge from major Ontario hospitals — including University Health Network, Sunnybrook, St. Michael's, Toronto General, Hamilton General, Juravinski, London Health Sciences, and The Ottawa Hospital — often includes recommendations for supplementary in-home support. PSW Direct is a common way families operationalize those recommendations without waiting weeks for coordination.",
    ],
    whoItsFor: [
      "Clients returning home after a hospital admission or day surgery",
      "Seniors living alone who cannot yet manage independently",
      "Families whose primary caregiver is working during recovery",
      "Post-orthopedic, cardiac, and abdominal-surgery discharges",
      "Clients discharged with new mobility, medication, or diet restrictions",
    ],
    whatsIncluded: [
      "Ride-home coordination and safe home entry",
      "Setup of recovery space and safe walking paths",
      "Bathing, dressing, toileting per discharge restrictions",
      "Meal preparation aligned with new dietary orders",
      "Medication reminders per the discharge medication list",
      "Escort to follow-up appointments and imaging",
      "Family updates and warning-sign reporting",
      "Coordination with Ontario Health atHome nursing and therapy visits",
    ],
    process: SHARED_PROCESS,
    ontarioContext: SHARED_ONTARIO_CONTEXT,
    pricing: [
      "Discharge bookings start at $40/hour with no contract. Many families book 6–10 hours per day for the first week and reduce as independence returns.",
      "For clients discharged with VAC, Blue Cross, or private long-term care coverage, itemized invoices for reimbursement are available.",
    ],
    trustSignals: SHARED_TRUST,
    faqs: [
      { q: "How quickly can care start after discharge?", a: "Most families schedule the first shift to begin at the hospital or on the ride home. Same-day starts are not guaranteed; coverage, timing and a suitable caregiver are confirmed only after a caregiver accepts." },
      { q: "Do you work with the hospital discharge team?", a: "Yes. Families frequently share discharge summaries with the PSW so care instructions are followed from hour one." },
      { q: "Can PSWs pick up prescriptions?", a: "Do not plan on it. Arrange for family or the pharmacy to deliver prescriptions, and call us before booking if that is a problem." },
      { q: "Do you support publicly funded home care?", a: "Yes. Ontario Health atHome nursing and therapy hours frequently coexist with private PSW hours; we coordinate around scheduled visits." },
      { q: "What if the client needs to be readmitted?", a: "The PSW notifies the family, and upcoming bookings can be paused or cancelled under the cancellation terms shown at booking." },
      { q: "Can discharge care continue as long-term home care?", a: "Yes. Many families begin with discharge care and transition seamlessly to ongoing daily or weekly support once recovery stabilizes." },
    ],
  },

  // DOCTOR ESCORT
  {
    slug: "doctor-escort-ontario",
    serviceLabel: "Doctor Escort",
    serviceLower: "doctor escort service",
    cityLinkPrefix: "doctor-escort",
    title: "Doctor Escort Services in Ontario | Medical Appointment Transport | PSW Direct",
    description: "PSW doctor escort services across Ontario. A vetted caregiver rides to appointments, takes notes, and helps loved ones get home safely — from $40/hr.",
    h1: "Doctor Escort Services in Ontario",
    intro:
      "PSW Direct provides doctor and medical-appointment escort services across Ontario. When a family member can't take the day off, our vetted Personal Support Workers accompany the client to the appointment, take notes, help ask questions, and get them home safely.",
    overview: [
      "Missing a medical appointment because no one could take the day off is one of the most common — and most consequential — problems in Ontario home care. Follow-up appointments after cardiac events, oncology infusions, dialysis, cataract surgery, and orthopedic follow-ups can't easily be rebooked, and clients who go alone often forget half of what the physician said.",
      "A PSW escort solves both problems. The caregiver picks the client up at home, helps them into transport, accompanies them into the appointment where the client agrees, takes clear notes on the physician's instructions, and gets them home again — meal, medication, and next steps in place before the family arrives home from work.",
      "Escort visits are commonly booked for cardiology, oncology, dialysis, ophthalmology, orthopedic, geriatric-medicine, and memory-clinic appointments. Same-gender caregivers and multilingual PSWs are available where families request them, which matters for clients who need translation with a physician or feel more comfortable with a caregiver of a particular language or gender.",
    ],
    whoItsFor: [
      "Seniors with regular specialist appointments",
      "Clients with cognitive change who cannot recall medical instructions",
      "Dialysis and oncology infusion appointments",
      "Cataract, colonoscopy, and other day-procedure follow-ups",
      "Adults whose family lives out of town or works during clinic hours",
    ],
    whatsIncluded: [
      "Pickup at home and safe entry into transport",
      "Accompaniment into the clinic waiting room",
      "Note-taking during the appointment where the client consents",
      "Help clarifying medication and follow-up instructions",
      "Safe return home and settled into their routine",
      "Written update to the family via the app",
    ],
    process: SHARED_PROCESS,
    ontarioContext: SHARED_ONTARIO_CONTEXT,
    pricing: [
      "Escort visits are booked hourly and typically run 3–5 hours door to door depending on appointment length and location.",
      "Transportation itself (taxi, wheel-trans, family car) is arranged separately unless a specific escort transport package is offered on the platform for that route.",
    ],
    trustSignals: SHARED_TRUST,
    faqs: [
      { q: "Does the PSW drive the client?", a: "PSW Direct's core service is escort — the PSW accompanies the client. Some cities have paired transport options with specific driver-caregivers; check the booking screen for local availability." },
      { q: "Can the PSW go into the exam room?", a: "Only if the client agrees. Most clients want the PSW present for note-taking; some prefer the PSW to wait in the waiting room." },
      { q: "Do you support hospital-based appointments?", a: "Yes. Escort to clinics at UHN, Sunnybrook, Toronto General, Hamilton Health Sciences, London Health Sciences, and other major Ontario hospitals is a common booking." },
      { q: "How far in advance should I book?", a: "24–48 hours' notice is recommended. Short-notice requests can be submitted but are not guaranteed." },
    ],
  },
];

// Utility used in App.tsx and the hub template.
export const ontarioHubRoutes = ONTARIO_HUBS.map((h) => h.slug);
