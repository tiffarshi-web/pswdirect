import { Link } from "react-router-dom";
import { Layers } from "lucide-react";
import { Helmet } from "react-helmet-async";
import { SITE_URL } from "@/lib/seoUtils";

/**
 * SEO Phase 8 — Semantic content expansion.
 *
 * Renders naturally written paragraphs that surface semantically related
 * concepts for each service (Home Care → personal support, companionship,
 * meal prep, dementia, respite, hospital discharge, overnight,
 * 24-hour, etc.). Adds a Service JSON-LD block with `serviceType` +
 * `hasOfferCatalog` so search engines can see the topical coverage.
 *
 * Purely additive; existing metadata, canonical, and schema are preserved.
 */

interface Props {
  city?: string;
  service?: string;
  serviceLabel?: string;
  canonicalUrl?: string;
}

interface SemanticCluster {
  /** Section heading */
  heading: string;
  /** Short intro paragraph */
  intro: string;
  /** Related concept → short natural description */
  concepts: { term: string; desc: string; href?: string }[];
  /** Closing paragraph that ties everything back to the service */
  closing: string;
  /** Terms for schema.org offerCatalog */
  offerCatalog: string[];
}

const HOME_CARE: SemanticCluster = {
  heading: "What home care covers in practice",
  intro:
    "Home care is an umbrella term. In daily practice it blends personal support with the smaller, quieter tasks that keep someone safe and comfortable at home. Every plan is shaped around the person — some clients need a two-hour morning visit, others need several visits a week.",
  concepts: [
    { term: "Personal support", desc: "bathing, toileting, dressing, transfers and grooming carried out by a certified PSW.", href: "/personal-support-worker" },
    { term: "Companionship", desc: "conversation, walks, hobbies and cognitive engagement to reduce isolation.", href: "/companion-care" },
    { term: "Meal preparation", desc: "planning, cooking and portioning food that respects dietary needs and cultural preferences." },
    { term: "Light housekeeping", desc: "laundry, tidying, dishes and general upkeep so the home stays a safe environment." },
    { term: "Mobility assistance", desc: "safe transfers, walker and wheelchair support, and fall-prevention routines." },
    { term: "Dementia support", desc: "structured routines, redirection and calm cues for people living with cognitive change.", href: "/services/dementia-care" },
    { term: "Alzheimer's care", desc: "familiar-face continuity, memory prompts and dignified assistance through progression." },
    { term: "Respite", desc: "planned relief for family caregivers, from a few hours to full weekends.", href: "/services/respite-care" },
    { term: "Senior care", desc: "age-appropriate support for older adults aging in place, including medication reminders and safety checks." },
    { term: "After a hospital stay", desc: "everyday help once the person is home. Help on the discharge day must be confirmed with the office.", href: "/home-care-after-hospital-discharge" },
    { term: "Doctor escort", desc: "someone to go with a person to an appointment. Call the office to confirm whether it is currently available." },
    { term: "Overnight requests", desc: "hours that can be requested. Neither availability nor a caregiver who stays awake is guaranteed.", href: "/overnight-home-care" },
    { term: "24-hour care", desc: "a request for several PSW shifts; each shift is confirmed only after a caregiver accepts." },
  ],
  closing:
    "Because these needs overlap, PSW Direct treats them as one service — home care — and matches a PSW whose training and experience already cover the specific combination a family needs.",
  offerCatalog: [
    "Personal support",
    "Companion care",
    "Meal preparation",
    "Light housekeeping",
    "Mobility assistance",
    "Dementia support",
    "Alzheimer's care",
    "Respite care",
    "Senior care",
    "Overnight requests",
    "24-hour care",
  ],
};

const POST_SURGERY: SemanticCluster = {
  heading: "What post-surgery recovery care looks like at home",
  intro:
    "Recovery is rarely a single task. After hip or knee replacement, cardiac procedures, abdominal surgery or day-surgery discharge, families juggle mobility, medication timing, following the surgical team's instructions and simple household routines all at once.",
  concepts: [
    { term: "Discharge day", desc: "arrange the ride home separately, and call the office to ask whether help that day is currently available." },
    { term: "Mobility assistance", desc: "safe transfers to bed, chair and toilet, plus supervised walker use." },
    { term: "Medication reminders", desc: "prompts on schedule so post-op prescriptions aren't missed or doubled." },
    { term: "Personal support", desc: "help with washing and dressing within written instructions. PSWs do not provide wound treatment or clinical care." },
    { term: "Meal preparation", desc: "soft, nutrient-dense meals that respect post-op restrictions." },
    { term: "Fall prevention", desc: "removing hazards, adding lighting cues and staying within arm's reach on transfers." },
    { term: "Companionship", desc: "presence and reassurance while pain and fatigue peak in the first 72 hours." },
    { term: "Rehabilitation", desc: "non-clinical encouragement of exercises your physiotherapist has prescribed." },
  ],
  closing:
    "PSWs supporting post-surgery clients typically layer several of these tasks in a single shift, which is why we scope visits by need rather than by strict category.",
  offerCatalog: [
    "Mobility assistance",
    "Medication reminders",
    "Personal support",
    "Meal preparation",
    "Fall prevention",
    "Companion care",
    "Rehabilitation support",
  ],
};

const DEMENTIA: SemanticCluster = {
  heading: "How dementia and Alzheimer's care work at home",
  intro:
    "Dementia care is less about tasks and more about pattern — the same face, the same voice, the same routine, day after day. That continuity is what lets someone with cognitive change stay in a familiar home for longer.",
  concepts: [
    { term: "Alzheimer's care", desc: "recognizing progression stages and adjusting support without disrupting routine." },
    { term: "Companionship", desc: "structured conversation, music and reminiscence to keep the brain engaged." },
    { term: "Personal support", desc: "dignified assistance with bathing, dressing and toileting, paced to the person." },
    { term: "Medication reminders", desc: "prompts and observation for prescribed medications and PRN doses." },
    { term: "Fall prevention", desc: "environmental checks and close-proximity support during transitions." },
    { term: "Wandering concerns", desc: "tell us about any risk before you request. A visit is not constant supervision and does not guarantee safety." },
    { term: "Respite", desc: "planned relief for family caregivers, who carry most of the load between visits." },
  ],
  closing:
    "The same PSW returning shift after shift is often more valuable than any single task on this list — which is why we prioritize PSW continuity for dementia clients.",
  offerCatalog: [
    "Alzheimer's care",
    "Companion care",
    "Personal support",
    "Medication reminders",
    "Fall prevention",
    "Overnight requests",
    "Respite care",
  ],
};

const RESPITE: SemanticCluster = {
  heading: "How respite care fits into a family's routine",
  intro:
    "Respite is care for the caregiver. A family member holding everything together still needs sleep, appointments, groceries and a break — and the person they support still needs safe, familiar coverage while they step away.",
  concepts: [
    { term: "Companionship", desc: "conversation and engagement so the client isn't left alone." },
    { term: "Personal support", desc: "continuation of bathing, toileting and grooming routines." },
    { term: "Meal preparation", desc: "keeping a familiar meal schedule while the family caregiver is out." },
    { term: "Medication reminders", desc: "on-time prompts so a break doesn't disrupt the medication plan." },
    { term: "Dementia support", desc: "familiar cues and structured routine for clients living with cognitive change." },
    { term: "Overnight requests", desc: "hours that can be requested so the main caregiver can rest. Availability and awake coverage are not guaranteed." },
    { term: "24-hour care", desc: "extended shift requests over weekends or vacations, each confirmed after a caregiver accepts." },
  ],
  closing:
    "Respite bookings can be one-off, weekly, or block bookings around a caregiver's own health appointments and travel.",
  offerCatalog: [
    "Companion care",
    "Personal support",
    "Meal preparation",
    "Medication reminders",
    "Dementia support",
    "Overnight requests",
    "24-hour care",
  ],
};

const OVERNIGHT: SemanticCluster = {
  heading: "How overnight and 24-hour home care work",
  intro:
    "Overnight hours can be requested for non-clinical help, such as trips to the bathroom. Neither availability nor a caregiver who stays awake is guaranteed, and each night is confirmed separately.",
  concepts: [
    { term: "Awake coverage", desc: "not guaranteed. If someone must be awake for the person to be safe, call the office before you request." },
    { term: "24-hour care", desc: "requests for several shifts across a day; continuous coverage is not guaranteed." },
    { term: "Dementia support", desc: "calm reorientation for sundowning and nighttime confusion." },
    { term: "Fall prevention", desc: "supervised bathroom trips and safe transfers during the night." },
    { term: "Medication reminders", desc: "night-time doses given on schedule." },
    { term: "Personal support", desc: "incontinence care and dignified assistance through the night." },
  ],
  closing:
    "Families most often move to overnight or 24-hour coverage after a fall, a hospital discharge, or a shift in dementia progression.",
  offerCatalog: [
    "Overnight requests",
    "24-hour care",
    "Dementia support",
    "Fall prevention",
    "Medication reminders",
    "Personal support",
  ],
};

const HOSPITAL_DISCHARGE: SemanticCluster = {
  heading: "Planning help after a hospital stay",
  intro:
    "Once the person is home, a PSW can help with everyday tasks while the care team directs recovery. PSWs do not provide wound treatment or clinical care.",
  concepts: [
    { term: "Discharge day", desc: "ask the discharge planner how the person should travel, and call the office to ask whether help that day is currently available." },
    { term: "Personal support", desc: "help with the first shower or transfer after surgery." },
    { term: "Mobility assistance", desc: "safe use of walker, wheelchair and stairs in the home." },
    { term: "Medication reminders", desc: "new prescription schedules reinforced from day one." },
    { term: "Meal preparation", desc: "soft, appropriate meals that match discharge instructions." },
    { term: "Fall prevention", desc: "removing hazards in the return-home environment." },
    { term: "Rehabilitation", desc: "non-clinical encouragement of home exercises your physiotherapist has prescribed." },
    { term: "Follow-up appointments", desc: "decide who will go along. Call the office to ask whether doctor escort is currently available." },
  ],
  closing:
    "Start with the tasks that are hardest in the first days, then adjust the visits as the person gets stronger.",
  offerCatalog: [
    "Personal support",
    "Mobility assistance",
    "Medication reminders",
    "Meal preparation",
    "Fall prevention",
    "Rehabilitation support",
  ],
};

const COMPANION: SemanticCluster = {
  heading: "What companion care looks like day to day",
  intro:
    "Companion care is deliberately quieter than personal support. It's conversation, presence, and shared activity — the small things that keep an older adult connected and mentally active.",
  concepts: [
    { term: "Companionship", desc: "conversation, walks, board games, reading together." },
    { term: "Meal preparation", desc: "cooking and eating together rather than alone." },
    { term: "Light housekeeping", desc: "tidying alongside the client rather than instead of them." },
    { term: "Appointments", desc: "going along is not part of a home visit. Call the office to ask whether doctor escort is currently available." },
    { term: "Dementia support", desc: "cognitive engagement suited to the client's stage." },
    { term: "Respite", desc: "predictable weekly presence that gives family caregivers a break." },
    { term: "Senior care", desc: "safety checks and medication reminders woven into the visit." },
  ],
  closing:
    "Companion care is often the first PSW booking a family makes, and it frequently expands into personal support as needs grow.",
  offerCatalog: [
    "Companion care",
    "Meal preparation",
    "Light housekeeping",
    "Dementia support",
    "Respite care",
    "Senior care",
  ],
};

const DEFAULT_CLUSTER: SemanticCluster = HOME_CARE;

/** Choose a semantic cluster from the incoming service key or label. */
function pickCluster(service?: string, label?: string): SemanticCluster {
  const key = (service || label || "").toLowerCase();
  if (!key) return DEFAULT_CLUSTER;
  if (/post-?surgery|post-?op|recovery|rehab/.test(key)) return POST_SURGERY;
  if (/dementia|alzheimer|memory/.test(key)) return DEMENTIA;
  if (/respite/.test(key)) return RESPITE;
  if (/overnight|24-?hour|24hr|live-?in/.test(key)) return OVERNIGHT;
  if (/discharge|post-?hospital/.test(key)) return HOSPITAL_DISCHARGE;
  if (/companion/.test(key)) return COMPANION;
  // Home care, personal support and generic PSW pages get the umbrella cluster.
  return DEFAULT_CLUSTER;
}

const SemanticServiceContent = ({ city, service, serviceLabel, canonicalUrl }: Props) => {
  const cluster = pickCluster(service, serviceLabel);
  const label = serviceLabel || "Home care";
  const inCity = city ? ` in ${city}` : "";

  const offerCatalogSchema = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: `${label}${inCity}`,
    serviceType: cluster.offerCatalog,
    provider: { "@type": "Organization", name: "PSW Direct", url: SITE_URL },
    url: canonicalUrl ?? SITE_URL,
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: `${label} — related services`,
      itemListElement: cluster.offerCatalog.map((s) => ({
        "@type": "Offer",
        itemOffered: { "@type": "Service", name: s },
      })),
    },
  };

  return (
    <>
      <Helmet>
        <script type="application/ld+json">{JSON.stringify(offerCatalogSchema)}</script>
      </Helmet>

      <section
        className="px-4 py-12 border-t border-border bg-background"
        aria-label={`${label} — related services and topics`}
      >
        <div className="max-w-4xl mx-auto">
          <h2 className="text-2xl font-bold text-foreground mb-4 flex items-center gap-2">
            <Layers className="w-6 h-6 text-primary" />
            {cluster.heading}
            {city ? <span className="text-muted-foreground font-normal"> — {city}</span> : null}
          </h2>
          <p className="text-muted-foreground leading-relaxed mb-6">{cluster.intro}</p>

          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-4 mb-6">
            {cluster.concepts.map((c) => (
              <div key={c.term}>
                <dt className="font-semibold text-foreground">
                  {c.href ? (
                    <Link to={c.href} className="hover:text-primary hover:underline">
                      {c.term}
                    </Link>
                  ) : (
                    c.term
                  )}
                </dt>
                <dd className="text-muted-foreground leading-relaxed text-sm mt-1">{c.desc}</dd>
              </div>
            ))}
          </dl>

          <p className="text-muted-foreground leading-relaxed">{cluster.closing}</p>
        </div>
      </section>
    </>
  );
};

export default SemanticServiceContent;
