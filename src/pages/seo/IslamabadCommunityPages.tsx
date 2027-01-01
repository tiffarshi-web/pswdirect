import { Link } from "react-router-dom";
import HighConvertLandingPage, { type HighConvertPageConfig } from "./HighConvertLandingPage";

/**
 * Islamabad-community care hub (Ontario-delivered).
 *
 * These pages serve Ontario families with roots in Islamabad and the wider
 * Pakistani community who want Urdu- and Punjabi-speaking personal support
 * workers. All care described here is delivered in Ontario, Canada — PSW Direct
 * does not operate in Pakistan, and every page states that explicitly.
 */

const HubExtra = () => (
  <article className="prose prose-lg max-w-none text-foreground">
    <h2 className="text-2xl md:text-3xl font-bold mb-4">Care in Your Own Language for Islamabad Families in Ontario</h2>
    <p className="text-muted-foreground leading-relaxed mb-6">
      Thousands of families who came to Ontario from Islamabad and the Rawalpindi region are now caring
      for aging parents here. The hardest part is rarely the schedule — it is the language. A mother who
      spent her life speaking Urdu does not want to explain a bathroom accident in English, and an
      elderly father recovering from surgery should not have to translate his pain. You can
      note an Urdu or Punjabi preference, halal meal routines, prayer times and modesty preferences when
      you request a visit. These are preferences, and a match is confirmed only when a suitable caregiver
      accepts.
    </p>
    <p className="text-muted-foreground leading-relaxed mb-6">
      <strong>All care is provided in Ontario, Canada.</strong> PSW Direct takes requests in Ontario, and
      coverage is checked for your exact address. We do not deliver services inside Pakistan.
    </p>

    <h3 className="text-xl md:text-2xl font-semibold mt-8 mb-3">Services for Islamabad-Community Families</h3>
    <ul className="list-disc pl-6 space-y-2 text-muted-foreground mb-6">
      <li><Link className="text-primary underline font-medium" to="/islamabad-community-home-care-ontario">Home care and personal support</Link> — bathing, dressing, meals, medication reminders and companionship in Urdu.</li>
      <li><Link className="text-primary underline font-medium" to="/islamabad-community-doctor-escort-ontario">Doctor appointments</Link> — how to plan language help, and how to ask whether someone can go along.</li>
      <li><Link className="text-primary underline font-medium" to="/islamabad-community-hospital-discharge-care-ontario">Coming home from hospital</Link> — what to ask before discharge and how to plan the first days.</li>
      <li><Link className="text-primary underline font-medium" to="/islamabad-community-overnight-care-ontario">Overnight requests</Link> — neither availability nor a caregiver who stays awake is guaranteed.</li>
    </ul>

    <h3 className="text-xl md:text-2xl font-semibold mt-8 mb-3">What to Tell the Caregiver</h3>
    <p className="text-muted-foreground leading-relaxed mb-6">
      Language is the beginning, not the end. Write down how your family prepares halal food, which
      utensils to use, when your parent prays, and whether they prefer a caregiver of the same gender for
      personal care. Add the small things that matter, such as how they take their chai. A caregiver can
      follow a clear note even when they do not share the same background.
    </p>

    <h3 className="text-xl md:text-2xl font-semibold mt-8 mb-3">Transparent Ontario Pricing</h3>
    <p className="text-muted-foreground leading-relaxed mb-6">
      Home care is $40/hour, booked in 2-hour increments, with no long-term contract. Compare with our{" "}
      <Link to="/psw-hourly-rate" className="text-primary underline font-medium">full pricing breakdown</Link>, browse{" "}
      <Link to="/languages" className="text-primary underline font-medium">care by language</Link>, or find caregivers in{" "}
      <Link to="/cities" className="text-primary underline font-medium">your Ontario city</Link>.
    </p>
  </article>
);

const ServiceExtra = ({ heading, body, related }: { heading: string; body: string[]; related: { to: string; label: string }[] }) => (
  <article className="prose prose-lg max-w-none text-foreground">
    <h2 className="text-2xl md:text-3xl font-bold mb-4">{heading}</h2>
    {body.map((paragraph) => (
      <p key={paragraph.slice(0, 40)} className="text-muted-foreground leading-relaxed mb-6">{paragraph}</p>
    ))}
    <h3 className="text-xl md:text-2xl font-semibold mt-8 mb-3">Related Pages</h3>
    <ul className="list-disc pl-6 space-y-2 text-muted-foreground mb-6">
      {related.map((link) => (
        <li key={link.to}>
          <Link to={link.to} className="text-primary underline font-medium">{link.label}</Link>
        </li>
      ))}
      <li>
        <Link to="/islamabad-community-care-ontario" className="text-primary underline font-medium">
          Islamabad Community Care Hub
        </Link>
      </li>
    </ul>
  </article>
);

const islamabadCommunityPages: Record<string, HighConvertPageConfig> = {
  "islamabad-community-care-ontario": {
    slug: "islamabad-community-care-ontario",
    title: "Urdu-Speaking Home Care in Ontario for Islamabad Families | PSW Direct",
    description: "Home care in Ontario for families from Islamabad. Request a visit, note an Urdu or Punjabi preference and share halal and prayer routines. $40/hour.",
    headline: "Home Care in Ontario for Families from Islamabad",
    subheadline: "Request home care for a parent and note an Urdu or Punjabi preference, halal meals and prayer times. A language match is a preference, not a guarantee. All care is in Ontario, Canada.",
    breadcrumbTrail: [
      { name: "Care by Language", url: "/languages" },
      { name: "Islamabad Community Care", url: "/islamabad-community-care-ontario" },
    ],
    extraContent: <HubExtra />,
    faqs: [
      { question: "Does PSW Direct provide care in Islamabad, Pakistan?", answer: "No. PSW Direct is an Ontario, Canada platform. These pages are for Ontario families with roots in Islamabad who want Urdu- or Punjabi-speaking caregivers here in Ontario." },
      { question: "Can I request an Urdu-speaking caregiver?", answer: "Yes. Language preference is part of booking, and an Urdu- or Punjabi-speaking caregiver is confirmed only if a suitable caregiver who speaks the language accepts." },
      { question: "Will the caregiver prepare halal meals?", answer: "You can ask for it. Leave written kitchen rules and ingredients, and check the details with the caregiver who accepts." },
      { question: "Can I ask for a female caregiver for my mother?", answer: "Yes, you can choose a gender preference when you book. It is a preference, so check who has accepted before the visit." },
      { question: "How much does home care cost?", answer: "Home care is $40/hour, booked in 2-hour increments. Your total is shown before you submit, and there is no long-term contract." },
      { question: "Is an Urdu-speaking caregiver available in our city?", answer: "It depends on your address, date and the caregivers who can accept. Enter the exact address and language preference, and wait for confirmation before relying on the visit." },
    ],
  },
  "islamabad-community-home-care-ontario": {
    slug: "islamabad-community-home-care-ontario",
    title: "Urdu-Speaking Personal Support Workers in Ontario | PSW Direct",
    description: "Request help with bathing, dressing, meals and company, and note an Urdu or Punjabi preference. $40/hour in 2-hour increments. Ontario, Canada only.",
    headline: "Urdu-Speaking Personal Support at Home in Ontario",
    subheadline: "Request help with bathing, dressing, meals, medication reminders and company, and ask for a caregiver who speaks Urdu or Punjabi. A language match is confirmed only when a suitable caregiver accepts.",
    breadcrumbTrail: [
      { name: "Islamabad Community Care", url: "/islamabad-community-care-ontario" },
      { name: "Home Care", url: "/islamabad-community-home-care-ontario" },
    ],
    extraContent: (
      <ServiceExtra
        heading="Everyday Home Care in Urdu and Punjabi"
        body={[
          "Personal care is intimate work. When a caregiver and an elder do not share a language, dignity is the first thing lost — instructions get repeated loudly, discomfort goes unsaid, and small warning signs are missed. When you request a visit, note the language your mother or father uses for everyday needs so a suitable caregiver can be asked.",
          "A typical visit covers bathing and grooming with a gender preference noted, dressing, safe transfers and mobility support, medication reminders, halal meal preparation, light housekeeping, laundry, and unhurried companionship. Visits are booked in 2-hour increments, and each one is confirmed when a suitable caregiver accepts.",
          "Care is delivered in Ontario, Canada only. Home care is $40/hour with no long-term contract, and every shift is documented in the app so family members — including those living outside Ontario — can see what happened during the visit.",
        ]}
        related={[
          { to: "/home-care-services", label: "All home care services" },
          { to: "/psw-hourly-rate", label: "What home care costs in Ontario" },
          { to: "/languages", label: "Care in other languages" },
        ]}
      />
    ),
    faqs: [
      { question: "What does an Urdu-speaking PSW help with?", answer: "Bathing, dressing, grooming, safe transfers and mobility, medication reminders, halal meal preparation, light housekeeping, laundry and companionship." },
      { question: "Is there a minimum booking length?", answer: "Home care visits start at two hours. There is no weekly minimum and no contract." },
      { question: "Can we keep the same caregiver each visit?", answer: "You can ask, but it is not guaranteed. Each visit is confirmed separately." },
      { question: "Is this service available in Pakistan?", answer: "No. PSW Direct serves Ontario, Canada only." },
    ],
  },
  "islamabad-community-doctor-escort-ontario": {
    slug: "islamabad-community-doctor-escort-ontario",
    officeConfirmed: true,
    title: "Urdu-Speaking Help at Doctor Appointments, Ontario | PSW Direct",
    description: "Planning a medical appointment in Ontario for a parent who speaks Urdu or Punjabi: interpreters, preparation and how to ask about a doctor escort.",
    headline: "Doctor Appointments for an Urdu-Speaking Parent",
    subheadline: "If your parent is more comfortable in Urdu or Punjabi, plan the language help first, then decide who will go along. Neither an escort nor a language match is guaranteed.",
    breadcrumbTrail: [
      { name: "Islamabad Community Care", url: "/islamabad-community-care-ontario" },
      { name: "Doctor Escort", url: "/islamabad-community-doctor-escort-ontario" },
    ],
    extraContent: (
      <ServiceExtra
        heading="Plan the language help with the clinic"
        body={[
          "Ask the clinic for an interpreter when you book or confirm the appointment. Medical advice should be explained by a trained interpreter, not by a caregiver or a worried family member guessing at terms.",
          "Write the main questions in both English and Urdu, and bring a current medication list from the pharmacy. Ask for written instructions at the end, and whether a family member can join by phone.",
          "If your parent also needs someone beside them, call the office to confirm whether doctor escort is currently available and whether a caregiver who lists Urdu or Punjabi could be asked. Keep another plan until it is confirmed. Service is in Ontario, Canada only.",
        ]}
        related={[
          { to: "/doctor-escort-service", label: "What a doctor escort does" },
          { to: "/senior-transportation-services", label: "Ways to get to an appointment" },
          { to: "/doctor-appointment-assistance", label: "Preparing for an appointment" },
        ]}
      />
    ),
    faqs: [
      { question: "Can a PSW interpret for the doctor?", answer: "No. A PSW does not interpret medical advice. Ask the clinic or hospital for an interpreter." },
      { question: "Can I book an escort online?", answer: "It is not currently offered for online booking. Call the office to confirm current availability and price." },
      { question: "Is a ride included?", answer: "Do not plan on it. Arrange the ride with family, a taxi or an accessible transit service." },
    ],
  },
  "islamabad-community-hospital-discharge-care-ontario": {
    slug: "islamabad-community-hospital-discharge-care-ontario",
    officeConfirmed: true,
    title: "Coming Home From Hospital: Urdu-Speaking Families | PSW Direct",
    description: "Bringing an Urdu- or Punjabi-speaking parent home from an Ontario hospital: what to ask before discharge, language help and the first days at home.",
    headline: "Coming Home From Hospital: A Guide for Urdu-Speaking Families",
    subheadline: "Make sure your parent understands the plan in their own language before they leave. Help on the discharge day and a language match must both be confirmed first.",
    breadcrumbTrail: [
      { name: "Islamabad Community Care", url: "/islamabad-community-care-ontario" },
      { name: "Hospital Discharge Care", url: "/islamabad-community-hospital-discharge-care-ontario" },
    ],
    extraContent: (
      <ServiceExtra
        heading="Before your parent leaves the hospital"
        body={[
          "Ask the unit for an interpreter when the discharge instructions are explained. Then ask your parent to say the plan back in their own words, including medication times, food limits and who to call.",
          "Decide who will be there for the ride home and the first night. Tell the discharge planner if nobody can. Ask whether publicly funded home care has been ordered through Ontario Health atHome.",
          "Once your parent is home, you can request non-medical help with washing, dressing, meals and company at $40/hour in 2-hour increments, and note a language preference. PSWs do not provide wound treatment or clinical care. Service is in Ontario, Canada only.",
        ]}
        related={[
          { to: "/home-care-after-hospital-discharge", label: "Home care after a hospital stay" },
          { to: "/hospital-discharge-care", label: "Planning the discharge day" },
          { to: "/guides/hospital-discharge-checklist", label: "Hospital discharge checklist" },
        ]}
      />
    ),
    faqs: [
      { question: "Can a PSW explain the discharge instructions?", answer: "No. Ask the hospital for an interpreter and written instructions. A PSW follows the instructions you share for everyday tasks and does not interpret or change them." },
      { question: "Can I book help for the discharge day online?", answer: "It is not currently offered for online booking. Call the office to confirm current availability and price." },
      { question: "Do caregivers provide nursing or wound care?", answer: "No. PSWs do not provide wound treatment or clinical care. Those tasks belong with a regulated health professional." },
    ],
  },
  "islamabad-community-overnight-care-ontario": {
    slug: "islamabad-community-overnight-care-ontario",
    title: "Urdu-Speaking Overnight Caregiver Requests | PSW Direct",
    description: "Request overnight hours at home in Ontario and add an Urdu or Punjabi language preference. $40/hour. Availability and awake coverage are not guaranteed.",
    headline: "Overnight Care Requests in Urdu",
    subheadline: "Ask for help at home during the night and note an Urdu or Punjabi preference. Overnight availability, awake coverage and a language match are not guaranteed.",
    breadcrumbTrail: [
      { name: "Islamabad Community Care", url: "/islamabad-community-care-ontario" },
      { name: "Overnight Care", url: "/islamabad-community-overnight-care-ontario" },
    ],
    extraContent: (
      <ServiceExtra
        heading="Nights Are the Hardest Part — You Do Not Have to Cover Them Alone"
        body={[
          "In multi-generational homes, the night shift usually falls on a daughter or daughter-in-law who still works in the morning. Sundowning, bathroom trips, pain and confusion do not wait for daylight, and months of broken sleep quietly break the family caregiver first. You can request those hours and note the language your parent is most comfortable with.",
          "Describe the night clearly: start and end times, how often your parent gets up, what help they need, and whether anyone must be awake for them to be safe. Neither availability nor awake coverage is guaranteed. This is non-clinical help, not medical monitoring, and it cannot guarantee that a fall or wandering will be prevented.",
          "Overnight hours use the home-care rate of $40/hour in 2-hour increments, and your total is shown before you submit. Each night is a separate visit that needs a caregiver to accept it. Care is provided in Ontario, Canada only.",
        ]}
        related={[
          { to: "/overnight-home-care", label: "Overnight home care in Ontario" },
          { to: "/24-hour-home-care", label: "24-hour home care" },
          { to: "/elderly-care-at-home", label: "Elderly care at home" },
        ]}
      />
    ),
    faqs: [
      { question: "Does the overnight caregiver stay awake?", answer: "We do not guarantee it. If someone must be awake for your parent to be safe, call the office before you request and keep another plan in place." },
      { question: "Is overnight care more expensive?", answer: "Overnight hours use the home-care rate of $40/hour. Requests marked ASAP may include a rush fee. Your total is shown before you submit." },
      { question: "Can we book only two nights a week?", answer: "Yes, you can request particular nights. Each one is confirmed separately, and there is no long-term contract." },
      { question: "Do caregivers have dementia experience?", answer: "We do not promise specialist dementia training. Describe your parent's needs in the request so the caregiver can judge whether they are the right fit." },
    ],
  },
};

export const islamabadCommunitySlugs = Object.keys(islamabadCommunityPages);

const IslamabadCommunityPage = ({ slug }: { slug: string }) => {
  const config = islamabadCommunityPages[slug];
  if (!config) return null;
  return <HighConvertLandingPage config={config} />;
};

export default IslamabadCommunityPage;
export { islamabadCommunityPages };
