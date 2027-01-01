import { BUSINESS_CONTACT } from "./contactConfig";

/**
 * Doctor escort and hospital discharge are switched off in the office's online
 * service list. Public pages may explain them, but always send families to the
 * office and never offer online booking. Update the wording here if that changes.
 */
export type OfficeConfirmedTopic = "doctor-escort" | "hospital-discharge";

export const officeConfirmedTopic = (service: string): OfficeConfirmedTopic | undefined =>
  service === "doctor-escort" ? "doctor-escort"
    : service === "hospital-discharge" || service === "hospital-discharge-care" ? "hospital-discharge" : undefined;

export const OFFICE_CONFIRM_NOTE =
  `This is not currently offered for online booking. Call the office at ${BUSINESS_CONTACT.phone} to confirm current availability and price before you make plans.`;

/** The office's task list still uses a combined name; the service itself is non-medical. */
export const POST_SURGERY_SCOPE_NOTE =
  "PSWs do not provide wound treatment or clinical care. In the booking form, the task called \"Wound Care/Post Surgical\" means non-medical help after surgery, such as washing, dressing and meals.";

export interface OfficeConfirmedCopy {
  label: string;
  intro: string;
  beforeYouCall: string[];
  ifUnavailable: string[];
  notIncluded: string;
  faqs: { q: string; a: string }[];
}

export const OFFICE_CONFIRMED_COPY: Record<OfficeConfirmedTopic, OfficeConfirmedCopy> = {
  "doctor-escort": {
    label: "Doctor Escort",
    intro: "A doctor escort is someone who goes with a person to a medical appointment, waits with them and comes home with them.",
    beforeYouCall: [
      "The date and time of the appointment, and how long the clinic expects it to take",
      "The home address and the clinic address, including the floor or suite",
      "How the person walks, and any help they need with stairs, transfers or the washroom",
      "How they will travel. Do not assume a vehicle or driver is included",
    ],
    ifUnavailable: [
      "Ask the clinic about a phone or video appointment, or a time when family can come",
      "Ask the clinic or your municipality about accessible transit and volunteer drivers",
      "Write down questions and a medication list so the person can hand them to the clinic",
    ],
    notIncluded: "An escort is not an ambulance, medical transport or nursing care. A PSW does not interpret medical advice, and shopping, banking and prescription pickup should not be expected.",
    faqs: [
      { q: "Can I book a doctor escort online?", a: OFFICE_CONFIRM_NOTE },
      { q: "Is a ride to the appointment included?", a: "Do not plan on it. Arrange the ride with family, a taxi or an accessible transit service, and ask the office what is possible when you call." },
    ],
  },
  "hospital-discharge": {
    label: "Hospital Discharge Care",
    intro: "Hospital discharge care means having someone with a person on the day they leave hospital, and help getting settled at home.",
    beforeYouCall: [
      "The expected discharge date and time, and the hospital unit",
      "The written discharge instructions, including movement and food restrictions",
      "How the person moves, and equipment such as a walker, commode or raised seat",
      "Who will be at home that day and for the first night",
    ],
    ifUnavailable: [
      "Tell the discharge planner what help is missing before you agree to a time",
      "Ask the unit how the person should travel, and arrange that ride separately",
      "Ask whether publicly funded home care has been ordered through Ontario Health atHome",
      "Have family or a friend there for the trip and the first night",
    ],
    notIncluded: "This is not medical transport, nursing or wound treatment. Discharge approval, medication changes and follow-up care stay with the hospital and the care team.",
    faqs: [
      { q: "Can I book hospital discharge care online?", a: OFFICE_CONFIRM_NOTE },
      { q: "What can I request for the days after?", a: "Once the person is home, you can request home care at $40/hour in 2-hour increments for washing, dressing, meals and company. A visit is confirmed only when a suitable caregiver accepts." },
    ],
  },
};
