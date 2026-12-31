import HighConvertLandingPage, { type HighConvertPageConfig } from "./HighConvertLandingPage";

const configs: Record<string, HighConvertPageConfig> = {
  "senior-transportation-services": {
    slug: "senior-transportation-services",
    title: "Senior Transportation to Appointments in Ontario | PSW Direct",
    description: "Doctor appointment escort services in Ontario. Vetted PSWs accompany seniors to doctor appointments; transportation only when selected and confirmed. Doctor escort $50/hour plus HST.",
    headline: "Senior Appointment Escort Services",
    subheadline: "Getting to appointments shouldn't be a barrier to health care. A personal support worker can go with an older adult to a medical appointment and back home. Transportation is part of the visit only when it is selected and confirmed during booking.",
    breadcrumbTrail: [
      { name: "Home Care", url: "/home-care" },
      { name: "Senior Transportation", url: "/senior-transportation-services" },
    ],
    faqs: [
      { question: "What does senior transportation include?", answer: "Company from the pickup address to the appointment and back, help with walking and check-in, and someone to wait with. Doctor escort is $50/hour plus HST. A vehicle is included only when transportation is selected and confirmed; otherwise family, a taxi or an accessible service provides the ride. This is not an ambulance or medical transport." },
      { question: "Does the PSW stay during the appointment?", answer: "Yes, for the hours you book. The PSW can wait with your loved one and, with their consent, write down instructions for the family. The PSW does not interpret medical advice." },
      { question: "What areas do you serve for transportation?", answer: "Requests are accepted for Ontario addresses. The pickup address is checked for each request, and the visit is confirmed only when a suitable caregiver accepts." },
      { question: "Can the PSW run errands, shop or do banking?", answer: "Do not plan on it. This service is for a medical appointment and the trip there and back. Call us before booking if you need something else." },
    ],
  },
  "doctor-appointment-assistance": {
    slug: "doctor-appointment-assistance",
    title: "Doctor Appointment Assistance | Doctor Escort Ontario | PSW Direct",
    description: "Doctor appointment assistance and escort services in Ontario. A vetted PSW accompanies your loved one to the appointment and home. $50/hour plus HST. Transportation only when selected and confirmed.",
    headline: "Doctor Appointment Assistance in Ontario",
    subheadline: "Ask for a vetted PSW to go with your loved one to an appointment, wait with them and come home with them. Transportation is included only when it is selected and confirmed during booking.",
    breadcrumbTrail: [
      { name: "Home Care", url: "/home-care" },
      { name: "Doctor Appointment Assistance", url: "/doctor-appointment-assistance" },
    ],
    faqs: [
      { question: "What does doctor appointment assistance include?", answer: "A PSW meets your loved one at the pickup address, goes with them to the appointment, helps with check-in and walking, waits with them and returns home with them. Say how they will travel: a vehicle is included only when transportation is selected and confirmed." },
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
