import { Link } from "react-router-dom";
import HighConvertLandingPage, { type HighConvertPageConfig } from "./HighConvertLandingPage";

const card = "rounded-lg border border-border bg-card p-5";
const link = "text-primary underline";

const ExtraContent = () => (
  <article className="text-foreground space-y-10">
    <section>
      <h2 className="text-2xl md:text-3xl font-bold mb-4">What you can request, and what to ask about</h2>
      <div className="grid sm:grid-cols-3 gap-4">
        <div className={card}><h3 className="font-semibold mb-2">Home Care, $40/hour</h3><p className="text-sm text-muted-foreground">Personal care, meals, light housekeeping, companionship and respite, in 2-hour increments. See <Link to="/in-home-care-services" className={link}>what a visit can include</Link>.</p></div>
        <div className={card}><h3 className="font-semibold mb-2">Doctor Escort: call first</h3><p className="text-sm text-muted-foreground">Someone to go along to an appointment. Not currently offered for online booking. See <Link to="/doctor-escort-service" className={link}>doctor escort</Link>.</p></div>
        <div className={card}><h3 className="font-semibold mb-2">Hospital Discharge: call first</h3><p className="text-sm text-muted-foreground">Help on the day someone goes home. Not currently offered for online booking. See <Link to="/hospital-discharge-care" className={link}>hospital discharge support</Link>.</p></div>
      </div>
    </section>
    <section>
      <h2 className="text-2xl md:text-3xl font-bold mb-4">Which one do you need?</h2>
      <ul className="list-disc pl-6 space-y-2 text-muted-foreground">
        <li>Help inside the home, once or every week: choose Home Care.</li>
        <li>Company at a medical appointment: call the office to confirm whether doctor escort is currently available.</li>
        <li>Help leaving the hospital: call the office about the day itself, and request Home Care for the days after.</li>
        <li>Nursing, wound care, injections or therapy: contact the care team or Ontario Health atHome. PSW visits do not include these.</li>
      </ul>
    </section>
    <section>
      <h2 className="text-2xl md:text-3xl font-bold mb-4">Before you rely on a visit</h2>
      <p className="text-muted-foreground">Enter the exact care address and list the tasks, equipment and preferences. The total, with any applicable tax, is shown before you submit. The visit is confirmed only after a suitable caregiver accepts. Private payment applies, and we cannot confirm insurance or benefit coverage.</p>
    </section>
  </article>
);

const config: HighConvertPageConfig = {
  slug: "home-care-services",
  title: "Home Care Services in Ontario: What to Book | PSW Direct",
  description:
    "What can you book online in Ontario, and what should you call about first? Home care is $40/hour in 2-hour increments. See what fits your family.",
  headline: "Home Care Services in Ontario",
  subheadline:
    "Not sure which service to book? See what a home-care visit covers, and what to ask the office about first.",
  breadcrumbTrail: [{ name: "Home Care Services", url: "/home-care-services" }],
  extraContent: <ExtraContent />,
  faqs: [
    { question: "Can I book more than one service?", answer: "You can request more than one home-care visit. Doctor escort and hospital discharge help are separate, so call the office to confirm whether they are currently available." },
    { question: "How much do home care services cost in Ontario?", answer: "Through PSW Direct, home care is $40/hour in 2-hour increments. Your total is shown before you submit." },
    { question: "Do you offer same-day home care services?", answer: "Same-day care is not guaranteed; a visit is confirmed only when a suitable caregiver accepts the request." },
    { question: "How are personal support workers screened?", answer: "Caregivers complete a police check and credential review before they are approved. Tell us about specific needs, such as transfers, so the fit can be considered." },
    { question: "Is there a contract?", answer: "No long-term contract. Cancellations are non-refundable, so check the date, time and address before you submit." },
  ],
};

const HomeCareServicesPage = () => <HighConvertLandingPage config={config} />;
export default HomeCareServicesPage;
