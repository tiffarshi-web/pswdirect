import HighConvertLandingPage, { type HighConvertPageConfig } from "./HighConvertLandingPage";

const configs: Record<string, HighConvertPageConfig> = {
  "senior-transportation-services": {
    slug: "senior-transportation-services",
    title: "Senior Transportation Services Ontario | Doctor Escorts | PSW Direct",
    description: "Doctor appointment escort services in Ontario. Vetted PSWs accompany seniors to doctor appointments; transportation only when selected and confirmed. Doctor escort $50/hour plus HST.",
    headline: "Senior Appointment Escort Services",
    subheadline: "Getting to appointments shouldn't be a barrier to health care. PSW Direct provides vetted personal support workers who drive, accompany, and assist seniors with medical appointments, hospital visits, and essential errands.",
    breadcrumbTrail: [
      { name: "Home Care", url: "/home-care" },
      { name: "Senior Transportation", url: "/senior-transportation-services" },
    ],
    faqs: [
      { question: "What does senior transportation include?", answer: "A PSW drives your loved one to appointments, waits during the visit, assists with mobility, takes notes from the doctor, and ensures safe return home." },
      { question: "Does the PSW stay during the appointment?", answer: "Yes. Your PSW stays throughout the appointment to provide mobility assistance, help communicate with medical staff, and take notes on care instructions." },
      { question: "What areas do you serve for transportation?", answer: "PSW Direct provides senior transportation across 60+ Ontario communities including Toronto, Mississauga, Brampton, Hamilton, Barrie, Ottawa, and surrounding areas." },
    ],
  },
  "doctor-appointment-assistance": {
    slug: "doctor-appointment-assistance",
    title: "Doctor Appointment Assistance | Doctor Escort Ontario | PSW Direct",
    description: "Doctor appointment assistance and escort services in Ontario. A vetted PSW accompanies your loved one to appointments and provides door-to-door support. From $50/hr.",
    headline: "Doctor Appointment Assistance in Ontario",
    subheadline: "Never miss an appointment again. PSW Direct provides door-to-door doctor escort — a vetted PSW drives your loved one, stays during the visit, and ensures they get home safely.",
    breadcrumbTrail: [
      { name: "Home Care", url: "/home-care" },
      { name: "Doctor Appointment Assistance", url: "/doctor-appointment-assistance" },
    ],
    faqs: [
      { question: "What does doctor appointment assistance include?", answer: "A PSW picks up your loved one, drives them to the appointment, assists with check-in and mobility, stays during the visit, takes notes, and provides safe transport home." },
      { question: "How far in advance should I book?", answer: "We recommend booking at least 24 hours in advance for doctor escorts, short-notice requests are not guaranteed and are confirmed when a caregiver accepts." },
      { question: "Can the PSW communicate with the doctor?", answer: "Yes. With your consent, the PSW can relay information to medical staff, take notes on instructions, and report back to family members after the appointment." },
    ],
  },
  "meal-preparation-for-seniors": {
    slug: "meal-preparation-for-seniors",
    title: "Meal Preparation for Seniors | Senior Nutrition Help | PSW Direct",
    description: "Meal preparation services for seniors in Ontario. Vetted PSWs prepare nutritious meals, assist with feeding, and ensure proper nutrition. From $40/hr.",
    headline: "Meal Preparation Services for Seniors",
    subheadline: "Proper nutrition is essential for senior health. PSW Direct provides personal support workers who prepare fresh, nutritious meals tailored to your loved one's dietary needs and preferences.",
    breadcrumbTrail: [
      { name: "Home Care", url: "/home-care" },
      { name: "Meal Preparation", url: "/meal-preparation-for-seniors" },
    ],
    faqs: [
      { question: "What meal preparation services do you offer?", answer: "PSWs prepare fresh meals based on dietary requirements, assist with feeding if needed, ensure adequate hydration, help with grocery lists, and clean up after meals." },
      { question: "Can the PSW accommodate special diets?", answer: "Yes. PSWs can prepare meals for diabetic, low-sodium, soft food, and other dietary requirements. Inform us during booking and we'll match you with an appropriate caregiver." },
      { question: "Does meal prep include grocery shopping?", answer: "Meal preparation during visits uses ingredients available in the home. For grocery assistance, you can book a longer visit that includes light errands and shopping support." },
    ],
  },
};

export const SeniorTransportPage = () => <HighConvertLandingPage config={configs["senior-transportation-services"]} />;
export const DoctorAppointmentPage = () => <HighConvertLandingPage config={configs["doctor-appointment-assistance"]} />;
export const MealPrepPage = () => <HighConvertLandingPage config={configs["meal-preparation-for-seniors"]} />;
