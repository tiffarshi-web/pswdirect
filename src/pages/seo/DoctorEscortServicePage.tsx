import HighConvertLandingPage, { type HighConvertPageConfig } from "./HighConvertLandingPage";

const config: HighConvertPageConfig = {
  slug: "doctor-escort-service",
  title: "Doctor Escort Service in Ontario | PSW Escort $50/hr plus HST | PSW Direct",
  description: "Doctor escort service across Ontario. A vetted PSW goes with your loved one to a medical appointment, waits and returns home with them. $50/hour plus HST. Transportation only when confirmed.",
  headline: "Doctor Escort Service Across Ontario",
  subheadline: "A vetted personal support worker accompanies your loved one to doctor appointments — check-in, waiting and the return trip in transport you arrange or select and confirm. Request care online; a visit is confirmed only after a suitable caregiver accepts.",
  breadcrumbTrail: [
    { name: "Home Care Services", url: "/home-care-services" },
    { name: "Doctor Escort Service", url: "/doctor-escort-service" },
  ],
  faqs: [
    { question: "What is a doctor escort service?", answer: "A doctor escort service is when a personal support worker goes with your loved one from the pickup address to a medical appointment, waits during the visit, takes notes if requested and returns home with them. Transportation is included only when selected and confirmed." },
    { question: "How much does a doctor escort service cost in Ontario?", answer: "Doctor escort service through PSW Direct is $50/hour plus applicable HST — including travel time, waiting time and the return trip. There are no contracts or hidden fees." },
    { question: "Can the PSW take notes during the appointment?", answer: "Yes. With your permission, the PSW can take notes during the appointment so you and your family stay fully informed about diagnoses, prescriptions, and follow-up steps." },
    { question: "Is the vehicle included in the doctor escort service?", answer: "Only when transportation is selected and confirmed for your booking. Otherwise, arrange the ride yourself with family, a taxi or a wheelchair-accessible service, and the PSW travels with your loved one." },
    { question: "Can I book a recurring doctor escort service?", answer: "Yes. PSW Direct supports recurring weekly or monthly doctor escort bookings — for dialysis, oncology, physiotherapy, or any regular medical appointment." },
  ],
};

const DoctorEscortServicePage = () => <HighConvertLandingPage config={config} />;
export default DoctorEscortServicePage;
