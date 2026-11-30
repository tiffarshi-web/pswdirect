import { ShieldCheck, Clock, FileX, Zap, MapPin, HeartPulse } from "lucide-react";

interface TrustSignalsProps {
  /** City label for content variation. Defaults to "Ontario". */
  city?: string;
  /** Service label for context (e.g. "Home Care", "Doctor Escort"). */
  service?: string;
}

const WHY_CHOOSE = [
  { icon: ShieldCheck, title: "Fully vetted PSWs", desc: "Every caregiver is credential-verified, police-checked, and reference-screened before joining the platform." },
  { icon: Clock, title: "24/7 customer support", desc: "Support is available 24/7 and requests can be submitted any time. Visit times are not guaranteed until a caregiver accepts." },
  { icon: FileX, title: "No contracts, book anytime", desc: "No long-term contract. Home care is $40/hour in two-hour increments. Cancellations are non-refundable." },
  { icon: Zap, title: "Clear request process", desc: "Submit a request, we check address coverage and suitability, and the visit is confirmed only after a suitable caregiver accepts." },
];

// Phrasing variants — chosen by hashed city seed to vary content across pages
const TRUSTED_INTRO_VARIANTS = [
  (loc: string) => `Families in ${loc} and other Ontario communities can request home care through PSW Direct, with coverage confirmed for each exact address.`,
  (loc: string) => `Across ${loc} and the wider Ontario region, families use PSW Direct to request vetted, non-clinical in-home support.`,
  (loc: string) => `Whether you live in ${loc}, the GTA, or rural Ontario, PSW Direct lets you request trusted local caregivers.`,
  (loc: string) => `From ${loc} to communities across Ontario, families can request vetted personal support workers, with availability confirmed for each exact address.`,
];

const SCENARIO_VARIANTS = [
  "We support real-world scenarios every day — hospital discharge transitions, post-surgical recovery, dementia-related daily support, help with bathing and dressing, and accompaniment to doctor appointments.",
  "Common requests include hospital discharge support, overnight elderly care, dementia and Alzheimer's supervision, mobility assistance, and accompaniment to doctor appointments.",
  "Families turn to us for hospital discharge care, daily personal support for aging parents, companionship, light housekeeping, and accompaniment to doctor appointments.",
  "From safely bringing a loved one home from the hospital to ongoing elderly care and companionship, our PSWs handle the situations families face most.",
];

const INSURANCE_VARIANTS = [
  "Care is paid privately. Some customers seek reimbursement from Blue Cross, Veterans Affairs Canada (VAC) or other programs; reimbursement depends on your insurer or program approval and is not guaranteed.",
  "Detailed invoices are available for customers submitting claims to insurers such as Blue Cross or Veterans Affairs Canada (VAC); coverage depends on your insurer or program approval.",
  "PSW Direct accepts private pay and can provide invoices for claims to programs such as Blue Cross or Veterans Affairs Canada (VAC); we cannot promise coverage or reimbursement.",
  "Payment is private; if you plan to claim through Blue Cross, Veterans Affairs Canada (VAC) or another program, check eligibility first — reimbursement depends on their approval.",
];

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
  const insurance = INSURANCE_VARIANTS[(seed + 2) % INSURANCE_VARIANTS.length];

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
            Trusted Home Care Across Ontario
          </h2>
          <p className="text-sm md:text-base text-muted-foreground leading-relaxed mb-3">
            {intro}
          </p>
          <p className="text-sm md:text-base text-muted-foreground leading-relaxed mb-4 flex items-start gap-2">
            <HeartPulse className="w-4 h-4 text-primary shrink-0 mt-1" />
            <span>{scenario}</span>
          </p>
          <p className="text-sm md:text-base text-muted-foreground leading-relaxed">
            <strong className="text-foreground">Insurance & funding:</strong> {insurance}
          </p>
        </div>
      </div>
    </section>
  );
};

export default TrustSignals;
