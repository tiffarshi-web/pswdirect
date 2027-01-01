import HighConvertLandingPage, { type HighConvertPageConfig } from "./HighConvertLandingPage";

const configs: Record<string, HighConvertPageConfig> = {
  "senior-transportation-services": {
    slug: "senior-transportation-services",
    officeConfirmed: true,
    title: "Getting a Senior to Appointments in Ontario | PSW Direct",
    description: "How can an older adult get to a medical appointment in Ontario? Compare family, taxi, accessible transit and volunteer drivers, and when to call us.",
    headline: "Getting a Senior to Medical Appointments",
    subheadline: "PSW Direct is not a ride service. This page helps you choose how an older adult will travel, and work out whether they also need someone to go with them.",
    breadcrumbTrail: [
      { name: "Home Care Services", url: "/home-care-services" },
      { name: "Senior Transportation", url: "/senior-transportation-services" },
    ],
    faqs: [
      { question: "What are the usual ways to get there?", answer: "Family or friends, a taxi, accessible transit run by the municipality, or a volunteer driver program. Ask the clinic what is used locally, and book accessible transit early because many services need notice." },
      { question: "Does PSW Direct provide a vehicle?", answer: "Do not plan on it. Arrange the ride separately. If you also want someone to go along, call the office to ask whether doctor escort is currently available." },
      { question: "How do I know if my parent needs company as well as a ride?", answer: "Think about the parts between the car and the chair: doors, stairs, check-in, the washroom and remembering what was said. If any of these is hard alone, plan for someone to go along." },
      { question: "Is this an ambulance or medical transport?", answer: "No. If the person needs care on the way or cannot sit up, ask the clinic or hospital about patient transfer. In an emergency, call 911." },
    ],
  },
  "doctor-appointment-assistance": {
    slug: "doctor-appointment-assistance",
    officeConfirmed: true,
    title: "Doctor Appointment Help for Seniors in Ontario | PSW Direct",
    description: "Prepare an older adult for a medical appointment: questions, medication list, who goes along and what to ask us. Current availability must be confirmed.",
    headline: "Help With a Doctor's Appointment",
    subheadline: "A little preparation helps an older adult get more from an appointment. Start here, then decide whether someone needs to go with them.",
    breadcrumbTrail: [
      { name: "Home Care Services", url: "/home-care-services" },
      { name: "Doctor Appointment Assistance", url: "/doctor-appointment-assistance" },
    ],
    faqs: [
      { question: "What should we prepare the day before?", answer: "Write down the three most important questions, a current medication list from the pharmacy, recent changes you have noticed, and the clinic's address and phone number." },
      { question: "Can family take part without being there?", answer: "Often, yes. Ask the clinic whether a family member can join by phone, and ask for written instructions at the end." },
      { question: "Can a PSW go to the appointment?", answer: "Call the office to confirm whether doctor escort is currently available. It is not part of a home-care visit, and a PSW does not interpret medical advice." },
      { question: "Can home care help on the same day?", answer: "You can request a home visit for help with washing, dressing and breakfast before leaving, or a meal and rest afterwards. Home care is $40/hour in 2-hour increments and is confirmed when a suitable caregiver accepts." },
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
      { question: "Does meal prep include grocery shopping?", answer: "Meal preparation during visits uses ingredients available in the home. Shopping and errands should not be expected as part of a visit." },
    ],
  },
};

export const SeniorTransportPage = () => <HighConvertLandingPage config={configs["senior-transportation-services"]} />;
export const DoctorAppointmentPage = () => <HighConvertLandingPage config={configs["doctor-appointment-assistance"]} />;
export const MealPrepPage = () => <HighConvertLandingPage config={configs["meal-preparation-for-seniors"]} />;
