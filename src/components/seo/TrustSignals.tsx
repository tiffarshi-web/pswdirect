import { ShieldCheck, Clock, FileX, Zap, MapPin, HeartPulse } from "lucide-react";

interface TrustSignalsProps {
  /** City label for content variation. Defaults to "Ontario". */
  city?: string;
  /** Service label for context (e.g. "Home Care", "Doctor Escort"). */
  service?: string;
}

const WHY_CHOOSE = [
  { icon: ShieldCheck, title: "Screened before approval", desc: "Caregivers complete a police check and credential review before they are approved." },
  { icon: Clock, title: "24/7 customer support", desc: "Support is available 24/7 and requests can be submitted any time. Visit times are not guaranteed until a caregiver accepts." },
  { icon: FileX, title: "No contracts, book anytime", desc: "No long-term contract. Home care is $40/hour in two-hour increments. Cancellations are non-refundable." },
  { icon: Zap, title: "Clear request process", desc: "Submit a request, we check address coverage and suitability, and the visit is confirmed only after a suitable caregiver accepts." },
];

// Phrasing variants — chosen by hashed city seed to vary content across pages
const TRUSTED_INTRO_VARIANTS = [
  (loc: string) => `Families can request home care for an address in ${loc}. Coverage is confirmed for each exact address.`,
  (loc: string) => `Tell us the ${loc} care address and the tasks, and wait for a caregiver to accept before relying on the visit.`,
  (loc: string) => `A page about ${loc} is not a promise of coverage. Enter the exact address so travel and timing can be checked.`,
];

const SCENARIO_VARIANTS = [
  "Common requests include help after a hospital stay, daily routines for someone living with dementia, bathing and dressing, and company for a parent who lives alone.",
  "Families often start with one task, such as a shower day, a cooked lunch or a few hours off for the main caregiver.",
];

const PAYMENT_NOTE = "Care is booked and paid for privately. We cannot confirm insurance or benefit coverage, so ask your plan before you book.";

const hashStr = (s: string): number => {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = ((h << 5) - h + s.charCodeAt(i)) | 0;
  return Math.abs(h);
};

const TrustSignals = ({ city, service }: TrustSignalsProps) => {
  const loc = city ?? "Ontario";
  const seed = hashStr(loc + (service ?? ""));
  const intro = TRUSTED_INTRO_VARIANTS[seed % TRUSTED_INTRO_VARIANTS.length](loc);
  const scenario = SCENARIO_VARIANTS[(seed + 1) % SCENARIO_VARIANTS.length];

  return (
    <section
      className="px-4 py-12 border-t border-border bg-background"
      aria-label="Trust and authority signals"
    >
      <div className="max-w-5xl mx-auto">
        {/* Why Choose */}
        <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-8 text-center">
          Why Choose PSW Direct
        </h2>
        <div className="grid sm:grid-cols-2 gap-4 mb-12">
          {WHY_CHOOSE.map(({ icon: Icon, title, desc }) => (
            <div
              key={title}
              className="flex items-start gap-3 bg-card rounded-lg p-4 border border-border"
            >
              <Icon className="w-5 h-5 text-primary shrink-0 mt-0.5" />
              <div>
                <h3 className="text-sm font-semibold text-foreground mb-1">{title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{desc}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Trusted Across Ontario */}
        <div className="bg-muted/40 rounded-xl p-6 md:p-8 border border-border">
          <h2 className="text-xl md:text-2xl font-bold text-foreground mb-4 flex items-center gap-2">
            <MapPin className="w-5 h-5 text-primary" />
            Requesting care at your address
          </h2>
          <p className="text-sm md:text-base text-muted-foreground leading-relaxed mb-3">
            {intro}
          </p>
          <p className="text-sm md:text-base text-muted-foreground leading-relaxed mb-4 flex items-start gap-2">
            <HeartPulse className="w-4 h-4 text-primary shrink-0 mt-1" />
            <span>{scenario}</span>
          </p>
          <p className="text-sm md:text-base text-muted-foreground leading-relaxed">
            <strong className="text-foreground">Paying for care:</strong> {PAYMENT_NOTE}
          </p>
        </div>
      </div>
    </section>
  );
};

export default TrustSignals;
