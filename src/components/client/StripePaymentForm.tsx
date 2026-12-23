import { useState, useEffect, useRef, useMemo, useCallback } from "react";
import { CreditCard, Lock, AlertCircle, Check, Loader2, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { isProductionDomain } from "@/lib/devConfig";
import { loadStripe, type Stripe } from "@stripe/stripe-js";
import { Elements, PaymentElement, useStripe, useElements } from "@stripe/react-stripe-js";
import { ContactRequiredDialog } from "@/components/client/ContactRequiredDialog";
import { isValidCanadianPhone, formatCanadianPhone } from "@/lib/phoneUtils";

interface StripePaymentFormProps {
  amount: number; // Amount in dollars
  customerEmail: string;
  customerName: string;
  customerPhone?: string;
  bookingDetails?: {
    bookingId?: string;
    bookingUuid?: string;
    bookingGroupId?: string;
    /** Office payment-link token; the server reads the amount from that stored order. */
    paymentLinkToken?: string;
    serviceDate?: string;
    serviceTime?: string;
    serviceType?: string | string[];
    services?: string;
  };
  onPaymentSuccess: (paymentIntentId: string) => void;
  onPaymentError: (error: string) => void;
  onCancel?: () => void;
}

const MINIMUM_AMOUNT = 20;
const IS_DEV = typeof import.meta !== "undefined" && (import.meta as any).env?.DEV === true;
const devLog = (...args: unknown[]) => {
  if (IS_DEV) console.log("[StripePaymentForm]", ...args);
};

// ─────────────────────────────────────────────────────────────────────────────
// Module-scope singletons
// loadStripe() is called at most ONCE per publishable key for the entire
// session — never recreated on component remounts or re-renders.
// ─────────────────────────────────────────────────────────────────────────────
let cachedStripePromise: Promise<Stripe | null> | null = null;
let cachedStripeKey: string | null = null;
const getStripePromise = (publishableKey: string): Promise<Stripe | null> => {
  if (!cachedStripePromise || cachedStripeKey !== publishableKey) {
    cachedStripeKey = publishableKey;
    cachedStripePromise = loadStripe(publishableKey);
    devLog("loadStripe() called for key", publishableKey.slice(0, 12) + "…");
  }
  return cachedStripePromise;
};

// Inner form that uses Stripe hooks (must be inside Elements provider)
const CheckoutForm = ({
  amount,
  isLiveMode,
  onPaymentSuccess,
  onPaymentError,
  onCancel,
}: {
  amount: number;
  isLiveMode: boolean;
  onPaymentSuccess: (id: string) => void;
  onPaymentError: (error: string) => void;
  onCancel?: () => void;
}) => {
  const stripe = useStripe();
  const elements = useElements();
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // Hard guard against double-submit from rapid clicks/refresh races
  const submitLockRef = useRef(false);

  // Warn user before they close/refresh the tab while a payment is in flight.
  useEffect(() => {
    if (!isProcessing) return;
    const handler = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue =
        "Your payment is still processing. Leaving this page may cancel your booking.";
      return e.returnValue;
    };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [isProcessing]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!stripe || !elements) return;
    if (submitLockRef.current || isProcessing) {
      devLog("Submit blocked — already processing");
      return;
    }
    submitLockRef.current = true;
    setIsProcessing(true);
    setError(null);

    try {
      // confirmPayment will automatically open the 3D Secure modal when the
      // PaymentIntent transitions to requires_action. With `redirect: "if_required"`
      // it only redirects for off-site payment methods; cards stay inline and
      // complete 3DS in a Stripe-hosted iframe.
      const { error: submitError, paymentIntent } = await stripe.confirmPayment({
        elements,
        confirmParams: {
          return_url: `${window.location.origin}/order-confirmed`,
        },
        redirect: "if_required",
      });

      if (submitError) {
        // Only surface a decline message when Stripe actually says so.
        // validation_error / incomplete fields → coach the user instead.
        const isCardError = submitError.type === "card_error";
        const isValidationError = submitError.type === "validation_error";
        let friendly = submitError.message || "Payment could not be completed.";
        if (isValidationError) {
          friendly = submitError.message || "Please check the card details and try again.";
        } else if (!isCardError && submitError.code === "payment_intent_authentication_failure") {
          friendly = "We couldn't verify your card with your bank. Please try again or use a different card.";
        }
        setError(friendly);
        onPaymentError(friendly);
      } else if (paymentIntent && paymentIntent.status === "succeeded") {
        console.log("✅ Payment confirmed:", paymentIntent.id);

        // Save payment_method_id for future off-session charges (overtime billing)
        const paymentMethodId =
          typeof paymentIntent.payment_method === "string"
            ? paymentIntent.payment_method
            : paymentIntent.payment_method?.id;
        if (paymentMethodId) {
          console.log("💳 Payment method saved for future charges:", paymentMethodId.slice(0, 12) + "...");
          sessionStorage.setItem("last_payment_method_id", paymentMethodId);
        }

        toast.success("Payment processed successfully!");
        onPaymentSuccess(paymentIntent.id);
      } else if (paymentIntent && paymentIntent.status === "processing") {
        // Async payment methods (e.g. some bank transfers). Treat as success
        // path — webhook will finalize the booking once Stripe confirms.
        toast.success("Payment received — finalizing your booking…");
        onPaymentSuccess(paymentIntent.id);
      } else if (paymentIntent && paymentIntent.status === "requires_action") {
        // User cancelled 3D Secure or it timed out — keep details, allow retry.
        setError("Additional bank verification was not completed. Please retry the payment to try again.");
      } else if (paymentIntent && paymentIntent.status === "requires_payment_method") {
        // Card was rejected and Stripe is asking for a new method.
        setError("Your card was not accepted. Please re-enter your card or try a different one.");
      } else {
        setError("Payment was not completed. Please try again.");
        onPaymentError("Payment was not completed");
      }
    } catch (err: any) {
      const msg = err.message || "Payment failed. Please try again.";
      setError(msg);
      onPaymentError(msg);
    } finally {
      setIsProcessing(false);
      // Release lock so user can retry on failure
      submitLockRef.current = false;
    }
  };


  return (
    <>
      {/* Full-screen processing overlay — blocks accidental clicks/navigation */}
      {isProcessing && (
        <div
          className="fixed inset-0 z-[9999] flex items-center justify-center bg-background/90 backdrop-blur-sm"
          role="alertdialog"
          aria-live="assertive"
          aria-label="Processing payment"
        >
          <div className="max-w-sm mx-4 text-center space-y-4 p-6 rounded-2xl border bg-card shadow-2xl">
            <Loader2 className="w-10 h-10 animate-spin text-primary mx-auto" />
            <h2 className="text-lg font-semibold text-foreground">
              Processing your secure payment
            </h2>
            <p className="text-sm text-muted-foreground">
              Please do not close this page or press Back. Your booking will be
              confirmed automatically once payment is complete.
            </p>
          </div>
        </div>
      )}
      <form onSubmit={handleSubmit} className="space-y-4">
      {/* Amount Display */}
      <div className="p-4 bg-primary/5 border border-primary/20 rounded-lg">
        <div className="flex justify-between items-center">
          <span className="text-sm text-muted-foreground">Amount to pay</span>
          <span className="text-2xl font-bold text-primary">
            ${amount.toFixed(2)} CAD
          </span>
        </div>
      </div>

      {/* Stripe Payment Element */}
      <div className="border rounded-lg p-4">
        <PaymentElement
          onLoadError={(e: any) => {
            const msg = e?.error?.message || "Stripe payment form failed to load.";
            console.error("[StripePaymentForm] PaymentElement loaderror:", e);
            setError(msg);
            onPaymentError(msg);
          }}
        />
      </div>

      {/* Error Display + recovery actions */}
      {error && (
        <div className="space-y-2">
          <div className="p-3 bg-destructive/10 border border-destructive/30 rounded-lg flex items-start gap-2">
            <AlertCircle className="w-4 h-4 text-destructive mt-0.5 flex-shrink-0" />
            <div className="text-sm text-destructive">
              <p className="font-medium">{error}</p>
              <p className="text-xs text-destructive/80 mt-1">
                Your booking details are saved. You can retry the same card, try a different card, or contact us.
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2 text-xs">
            <a
              href="tel:+12492884787"
              className="inline-flex items-center px-3 py-1.5 rounded-md border border-border bg-background hover:bg-muted"
            >
              📞 Call us (249) 288-4787
            </a>
            <a
              href="mailto:admin@pswdirect.com?subject=Payment%20issue%20—%20need%20a%20payment%20link"
              className="inline-flex items-center px-3 py-1.5 rounded-md border border-border bg-background hover:bg-muted"
            >
              ✉ Request a payment link
            </a>
          </div>
        </div>
      )}


      {/* Mode indicator */}
      {!isLiveMode && (
        <div className="p-3 bg-purple-50 dark:bg-purple-950/20 border border-purple-200 dark:border-purple-800 rounded-lg text-sm">
          <p className="font-medium text-purple-700 dark:text-purple-300">Test Mode Active</p>
          <p className="text-purple-600 dark:text-purple-400 text-xs mt-1">
            Use test card: <code className="bg-purple-100 dark:bg-purple-900 px-1 rounded">4242 4242 4242 4242</code>
          </p>
        </div>
      )}

      {isLiveMode && (
        <div className="p-3 bg-green-50 dark:bg-green-950/20 border border-green-200 dark:border-green-800 rounded-lg text-sm">
          <p className="font-medium text-green-700 dark:text-green-300">Live Payment Mode</p>
          <p className="text-green-600 dark:text-green-400 text-xs mt-1">
            Your card will be charged ${amount.toFixed(2)} CAD.
          </p>
        </div>
      )}

      {/* Overtime Authorization Consent */}
      <div className="p-3 bg-muted/50 border border-border rounded-lg text-xs text-muted-foreground">
        <p>
          By completing this payment, you authorize PSW Direct to securely save your payment method and charge it for any additional time if your service exceeds the scheduled duration, in accordance with our overtime billing policy.
        </p>
      </div>

      {/* Security Note */}
      <div className="flex items-center gap-2 text-xs text-muted-foreground">
        <Lock className="w-3 h-3" />
        <span>Your payment information is encrypted and secure via Stripe</span>
      </div>

      {/* Action Buttons */}
      <div className="flex gap-3 pt-2">
        {onCancel && (
          <Button type="button" variant="outline" className="flex-1" onClick={onCancel} disabled={isProcessing}>
            Back
          </Button>
        )}
        <Button type="submit" variant="default" className="flex-1" disabled={isProcessing || !stripe || !elements}>
          {isProcessing ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Processing payment, please do not close this page…
            </>
          ) : (
            <>
              <Check className="w-4 h-4 mr-2" />
              Pay ${amount.toFixed(2)}
            </>
          )}
        </Button>
      </div>
    </form>
    </>
  );
};

export const StripePaymentForm = ({
  amount,
  customerEmail,
  customerName,
  customerPhone,
  bookingDetails,
  onPaymentSuccess,
  onPaymentError,
  onCancel,
}: StripePaymentFormProps) => {
  const [clientSecret, setClientSecret] = useState<string | null>(null);
  const [stripePromise, setStripePromise] = useState<Promise<Stripe | null> | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isLiveMode, setIsLiveMode] = useState(false);
  const [retryNonce, setRetryNonce] = useState(0);

  // ── Contact-info gate ──
  // Block payment init until first/last name + valid phone are present.
  // Covers guest, logged-in, recovery, and payment-link flows because every
  // flow ultimately mounts this component.
  const [resolvedFirstName, setResolvedFirstName] = useState<string>(() => (customerName || "").split(" ")[0] || "");
  const [resolvedLastName, setResolvedLastName] = useState<string>(() => (customerName || "").split(" ").slice(1).join(" ") || "");
  const [resolvedPhone, setResolvedPhone] = useState<string>(() =>
    customerPhone && isValidCanadianPhone(customerPhone) ? formatCanadianPhone(customerPhone) : ""
  );
  const contactReady =
    !!resolvedFirstName.trim() &&
    !!resolvedLastName.trim() &&
    isValidCanadianPhone(resolvedPhone) &&
    !!customerEmail?.trim();

  // ── Stable amount: integer cents only, immune to floating-point jitter ──
  const amountCents = useMemo(() => Math.max(0, Math.round(amount * 100)), [amount]);

  // ── Idempotent booking session ID with 30-minute expiry ──
  // Persisted in sessionStorage so refresh + retry reuses the SAME id, which
  // makes the edge function return the existing PaymentIntent instead of
  // creating a duplicate. Auto-expires after 30 minutes of no completion so a
  // fresh session can be created cleanly. Cleared on successful payment.
  //
  // IMPORTANT: the id is scoped PER BOOKING. Previously a single global key was
  // reused for every booking in the same tab, so charging a second order for
  // the same client within 30 minutes inherited the first order's session id
  // and the server's duplicate-charge guard blocked it as "already paid".
  const SESSION_TTL_MS = 30 * 60 * 1000; // 30 minutes
  const bookingScopeKey =
    bookingDetails?.bookingUuid || bookingDetails?.bookingId || "new";
  const bookingSessionId = useMemo(() => {
    const STORAGE_KEY = `psw_booking_session_id:${bookingScopeKey}`;
    const STORAGE_TS_KEY = `psw_booking_session_created_at:${bookingScopeKey}`;
    const generate = () =>
      typeof crypto !== "undefined" && "randomUUID" in crypto
        ? crypto.randomUUID()
        : `bs_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
    try {
      const existing = sessionStorage.getItem(STORAGE_KEY);
      const createdAtRaw = sessionStorage.getItem(STORAGE_TS_KEY);
      const createdAt = createdAtRaw ? parseInt(createdAtRaw, 10) : 0;
      const age = Date.now() - createdAt;
      if (existing && createdAt && age < SESSION_TTL_MS) {
        return existing;
      }
      if (existing) {
        devLog("Booking session expired (age", Math.round(age / 1000), "s) — generating fresh id");
      }
      const fresh = generate();
      sessionStorage.setItem(STORAGE_KEY, fresh);
      sessionStorage.setItem(STORAGE_TS_KEY, String(Date.now()));
      return fresh;
    } catch {
      return generate();
    }
  }, [bookingScopeKey]);


  // ── Stable session key — guards re-init from harmless re-renders ──
  // Only true billing-changing inputs (amount + email) gate re-initialization.
  const sessionKey = useMemo(
    () => `${amountCents}|${customerEmail || ""}`,
    [amountCents, customerEmail]
  );

  const initializedKeyRef = useRef<string | null>(null);
  // Latest callbacks via ref so unstable parent identities don't trigger re-init
  const onPaymentErrorRef = useRef(onPaymentError);
  useEffect(() => {
    onPaymentErrorRef.current = onPaymentError;
  }, [onPaymentError]);
  // Latest bookingDetails via ref — embedded in PaymentIntent metadata at create time only
  const bookingDetailsRef = useRef(bookingDetails);
  useEffect(() => {
    bookingDetailsRef.current = bookingDetails;
  }, [bookingDetails]);
  const customerNameRef = useRef(customerName);
  useEffect(() => {
    customerNameRef.current = customerName;
  }, [customerName]);

  useEffect(() => {
    if (amountCents < MINIMUM_AMOUNT * 100) return;
    if (!customerEmail) return;
    // ── HARD GATE: never create a PaymentIntent without phone + names ──
    if (!contactReady) {
      devLog("Init blocked — contact info incomplete (gate dialog will collect)");
      setIsLoading(false);
      return;
    }

    // Tag with retry nonce so a manual retry forces re-init even for the same key
    const initKey = `${sessionKey}#${retryNonce}`;
    if (initializedKeyRef.current === initKey) {
      devLog("Init skipped — already initialized for", initKey);
      setIsLoading(false);
      return;
    }
    initializedKeyRef.current = initKey;
    devLog("Initializing payment intent for", initKey);

    let cancelled = false;

    const init = async () => {
      setIsLoading(true);
      setError(null);

      const live = isProductionDomain() || localStorage.getItem("stripe_dry_run") !== "true";
      if (!cancelled) setIsLiveMode(live);

      try {
        const { data: keyData } = await supabase
          .from("app_settings")
          .select("setting_value")
          .eq("setting_key", "stripe_publishable_key")
          .maybeSingle();

        const publishableKey = keyData?.setting_value;
        if (!publishableKey) {
          if (!cancelled) {
            setError("Stripe publishable key not configured. Please contact support.");
            setIsLoading(false);
          }
          return;
        }

        // ── Key-mode mismatch guard ──
        // If the server uses a live secret but the publishable key here is
        // test (or vice-versa), Stripe.js silently refuses to mount Elements
        // with the returned client_secret and the UI hangs forever on the
        // spinner. Detect early and surface a clear error.
        const pkIsLive = publishableKey.startsWith("pk_live_");
        const pkIsTest = publishableKey.startsWith("pk_test_");
        if (!pkIsLive && !pkIsTest) {
          if (!cancelled) {
            setError("Invalid Stripe publishable key format. Please contact support.");
            setIsLoading(false);
          }
          return;
        }
        if (live && !pkIsLive) {
          if (!cancelled) {
            setError(
              "Payment configuration mismatch: server is in LIVE mode but the publishable key is a TEST key. Please contact support."
            );
            setIsLoading(false);
          }
          return;
        }
        if (!live && !pkIsTest) {
          if (!cancelled) {
            setError(
              "Payment configuration mismatch: server is in TEST mode but the publishable key is a LIVE key. Please contact support."
            );
            setIsLoading(false);
          }
          return;
        }

        if (!cancelled) setStripePromise(getStripePromise(publishableKey));

        const bd = bookingDetailsRef.current;
        const { data, error: fnError } = await supabase.functions.invoke("create-payment-intent", {
          body: {
            amount: amountCents,
            customerEmail,
            bookingSessionId,
            bookingDetails: {
              ...bd,
              clientName: `${resolvedFirstName} ${resolvedLastName}`.trim() || customerNameRef.current,
              clientFirstName: resolvedFirstName,
              clientLastName: resolvedLastName,
              clientPhone: resolvedPhone,
              bookingUuid: bd?.bookingUuid || "",
              bookingCode: bd?.bookingId || "",
              bookingId: bd?.bookingId || "",
            },
            isLiveMode: live,
          },
        });

        console.log("[StripePaymentForm] invoke result:", { fnError, data });

        if (fnError) {
          // supabase-js collapses every failure into "non-2xx status code".
          // Read the real body so the operator sees the actual reason.
          let detail = fnError.message || "";
          try {
            const ctx: any = (fnError as any).context;
            if (ctx && typeof ctx.text === "function") {
              const raw = await ctx.text();
              try {
                const parsed = JSON.parse(raw);
                detail = parsed.message || parsed.error || raw || detail;
              } catch {
                detail = raw || detail;
              }
              if (ctx.status === 429) {
                detail = "Too many payment attempts in the last minute. Wait about a minute and try again — no card was charged.";
              }
            }
          } catch { /* keep the generic message */ }
          throw new Error(`Payment setup failed: ${detail}`);
        }
        if (data?.error) throw new Error(`Server: ${data.message || data.error}`);
        if (!data?.clientSecret) throw new Error(`Missing client_secret. Response: ${JSON.stringify(data).slice(0, 200)}`);


        if (!cancelled) {
          setClientSecret(data.clientSecret);
          devLog("client_secret created", String(data.clientSecret).slice(0, 18) + "…");
        }
      } catch (err: any) {
        console.error("[StripePaymentForm] Payment init error:", err, err?.stack);
        if (!cancelled) {
          // Allow retry — wipe key so the next attempt re-initializes
          initializedKeyRef.current = null;
          const msg = err?.message || String(err) || "Unknown initialization error";
          setError(msg);
          onPaymentErrorRef.current(msg);
        }
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    };

    init();

    return () => {
      cancelled = true;
    };
  }, [sessionKey, amountCents, customerEmail, retryNonce, contactReady]);

  // ── Stable Elements options — only changes when client_secret changes ──
  const elementsOptions = useMemo(
    () => (clientSecret ? { clientSecret } : undefined),
    [clientSecret]
  );

  // Dev-only remount detection for the Elements provider
  const elementsRenderCountRef = useRef(0);
  useEffect(() => {
    if (!IS_DEV) return;
    elementsRenderCountRef.current += 1;
    if (elementsRenderCountRef.current > 1) {
      devLog("Elements options changed — render #" + elementsRenderCountRef.current);
    }
  }, [elementsOptions]);

  const handleRetry = useCallback(() => {
    devLog("User requested retry");
    setError(null);
    setClientSecret(null);
    setRetryNonce((n) => n + 1);
  }, []);

  if (amount < MINIMUM_AMOUNT) {
    return (
      <Card className="shadow-card border-primary/20">
        <CardContent className="pt-6">
          <div className="p-3 bg-destructive/10 border border-destructive/30 rounded-lg flex items-start gap-2">
            <AlertCircle className="w-4 h-4 text-destructive mt-0.5" />
            <p className="text-sm text-destructive">Minimum payment is ${MINIMUM_AMOUNT.toFixed(2)}</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  // ── Contact gate: block the entire payment surface until phone+name captured.
  if (!contactReady) {
    return (
      <>
        <Card className="shadow-card border-primary/20">
          <CardContent className="pt-6">
            <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-amber-700 mt-0.5" />
              <div className="text-sm">
                <p className="font-medium text-amber-900">Phone number required before payment</p>
                <p className="text-xs text-amber-800 mt-1">
                  We need your phone number so we can reach you about your caregiver's arrival.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        <ContactRequiredDialog
          open
          initialFirstName={resolvedFirstName}
          initialLastName={resolvedLastName}
          initialPhone={resolvedPhone || customerPhone || ""}
          email={customerEmail}
          bookingUuid={bookingDetails?.bookingUuid}
          onResolved={({ firstName, lastName, phone }) => {
            setResolvedFirstName(firstName);
            setResolvedLastName(lastName);
            setResolvedPhone(phone);
          }}
        />
      </>
    );
  }

  if (isLoading) {
    return (
      <Card className="shadow-card border-primary/20">
        <CardContent className="pt-6 flex items-center justify-center py-12">
          <Loader2 className="w-6 h-6 animate-spin text-primary mr-2" />
          <span className="text-muted-foreground">Initializing secure payment...</span>
        </CardContent>
      </Card>
    );
  }

  if (error || !clientSecret || !stripePromise || !elementsOptions) {
    return (
      <Card className="shadow-card border-primary/20">
        <CardContent className="pt-6 space-y-3">
          <div className="p-3 bg-destructive/10 border border-destructive/30 rounded-lg flex items-start gap-2">
            <AlertCircle className="w-4 h-4 text-destructive mt-0.5" />
            <div className="text-sm text-destructive">
              <p className="font-medium">{error || "Failed to initialize payment"}</p>
              <p className="text-xs text-muted-foreground mt-1">
                Your booking details are preserved — you can retry without re-entering anything.
              </p>
            </div>
          </div>
          <div className="flex gap-2">
            <Button variant="default" className="flex-1" onClick={handleRetry}>
              <RefreshCw className="w-4 h-4 mr-2" />
              Retry Payment
            </Button>
            {onCancel && (
              <Button variant="outline" className="flex-1" onClick={onCancel}>
                Go Back
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="shadow-card border-primary/20">
      <CardHeader className="pb-4">
        <CardTitle className="flex items-center gap-2 text-lg">
          <CreditCard className="w-5 h-5 text-primary" />
          Payment Details
          {!isLiveMode && (
            <Badge variant="outline" className="bg-purple-100 text-purple-700 border-purple-300 ml-2">
              TEST MODE
            </Badge>
          )}
          {isLiveMode && (
            <Badge variant="outline" className="bg-green-100 text-green-700 border-green-300 ml-2">
              LIVE
            </Badge>
          )}
        </CardTitle>
        <CardDescription>Secure payment powered by Stripe</CardDescription>
      </CardHeader>
      <CardContent>
        <Elements stripe={stripePromise} options={elementsOptions}>
          <CheckoutForm
            amount={amount}
            isLiveMode={isLiveMode}
            onPaymentSuccess={onPaymentSuccess}
            onPaymentError={onPaymentError}
            onCancel={onCancel}
          />
        </Elements>
      </CardContent>
    </Card>
  );
};
