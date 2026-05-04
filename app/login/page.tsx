"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { Phone, ArrowRight, Loader2, ChevronLeft, Mail } from "lucide-react";
import toast from "react-hot-toast";

type Step = "phone" | "otp";
type Method = "phone" | "email";

export default function LoginPage() {
  const [step, setStep] = useState<Step>("phone");
  const [method, setMethod] = useState<Method>("phone");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const supabase = createClient();

  function formatPhone(raw: string): string {
    const digits = raw.replace(/\D/g, "");
    if (digits.startsWith("91") && digits.length === 12) return `+${digits}`;
    if (digits.length === 10) return `+91${digits}`;
    return `+${digits}`;
  }

  async function sendOTP(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);

    if (method === "phone") {
      const formatted = formatPhone(phone);
      // signInWithOtp with phone — requires Twilio configured in Supabase
      const { error } = await supabase.auth.signInWithOtp({
        phone: formatted,
      });
      setLoading(false);
      if (error) {
        // Common error: phone provider not configured
        if (error.message.includes("provider") || error.message.includes("SMS") || error.message.includes("Twilio")) {
          toast.error("📱 Phone SMS not configured yet. Use Email OTP below.", { duration: 5000 });
          setMethod("email");
          return;
        }
        toast.error(error.message);
        return;
      }
      toast.success(`OTP sent to ${formatted}`);
      setStep("otp");
    } else {
      // Email OTP — works immediately, no extra setup needed
      const { error } = await supabase.auth.signInWithOtp({
        email,
        options: { shouldCreateUser: true },
      });
      setLoading(false);
      if (error) { toast.error(error.message); return; }
      toast.success(`OTP sent to ${email} — check your inbox`);
      setStep("otp");
    }
  }

  async function verifyOTP(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);

    let error;
    if (method === "phone") {
      ({ error } = await supabase.auth.verifyOtp({
        phone: formatPhone(phone),
        token: otp,
        type: "sms",
      }));
    } else {
      ({ error } = await supabase.auth.verifyOtp({
        email,
        token: otp,
        type: "email",
      }));
    }

    setLoading(false);
    if (error) { toast.error("Invalid OTP. Please try again."); return; }
    toast.success("Welcome to Luxuria!");
    router.push("/");
    router.refresh();
  }

  const displayValue = method === "phone" ? phone : email;
  const maskedDisplay = method === "phone"
    ? `+91 ${phone.slice(-10, -6)}****${phone.slice(-2)}`
    : email.replace(/(.{2}).*(@.*)/, "$1****$2");

  return (
    <div className="min-h-screen bg-black flex">
      {/* Left Decorative Panel */}
      <div className="hidden lg:flex lg:w-1/2 relative items-center justify-center overflow-hidden">
        {/* Full luxury background image */}
        <div className="absolute inset-0">
          <img
            src="https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?w=1200&q=80"
            alt="Luxury interior"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/60 to-black/40" />
        </div>

        <div className="relative text-center px-12 z-10">
          <Link href="/">
            <span className="font-display text-6xl gold-text tracking-[0.15em] font-bold block">
              LUXURIA
            </span>
          </Link>
          <p className="text-white/70 text-lg mt-6 font-light leading-relaxed">
            Premium commerce platform for<br />discerning customers
          </p>
          <div className="mt-16 grid grid-cols-1 gap-5 text-left max-w-xs mx-auto">
            {[
              { label: "Premium Plywood", sub: "Construction & Furniture" },
              { label: "Daily Kirana", sub: "Fresh & Trusted Essentials" },
              { label: "Real Estate", sub: "Exclusive Property Listings" },
            ].map((item) => (
              <div key={item.label} className="flex items-center gap-4">
                <div className="w-px h-10 bg-gradient-to-b from-transparent via-gold-500 to-transparent" />
                <div>
                  <p className="text-white/90 text-sm font-medium">{item.label}</p>
                  <p className="text-white/40 text-xs mt-0.5">{item.sub}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right Form Panel */}
      <div className="w-full lg:w-1/2 flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-sm">
          <Link href="/" className="inline-flex items-center gap-2 text-muted-foreground hover:text-gold-400 transition-colors text-sm mb-12">
            <ChevronLeft size={16} /> Back to Home
          </Link>

          {/* Mobile logo */}
          <div className="lg:hidden mb-8">
            <span className="font-display text-3xl gold-text tracking-widest font-bold">LUXURIA</span>
          </div>

          <div className="mb-8">
            <p className="section-label mb-3">Welcome Back</p>
            <h1 className="display-heading text-4xl">
              {step === "phone" ? "Sign In" : "Enter OTP"}
            </h1>
            <p className="text-muted-foreground text-sm mt-3 leading-relaxed">
              {step === "phone"
                ? "Sign in with your phone or email"
                : `6-digit code sent to ${maskedDisplay}`}
            </p>
          </div>

          {step === "phone" ? (
            <div className="space-y-5">
              {/* Method Toggle */}
              <div className="flex border border-border">
                <button
                  type="button"
                  onClick={() => setMethod("phone")}
                  className={`flex-1 py-2.5 text-xs tracking-widest transition-all flex items-center justify-center gap-2 ${
                    method === "phone"
                      ? "bg-gold-500 text-black font-semibold"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <Phone size={13} /> PHONE OTP
                </button>
                <button
                  type="button"
                  onClick={() => setMethod("email")}
                  className={`flex-1 py-2.5 text-xs tracking-widest transition-all flex items-center justify-center gap-2 ${
                    method === "email"
                      ? "bg-gold-500 text-black font-semibold"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <Mail size={13} /> EMAIL OTP
                </button>
              </div>

              <form onSubmit={sendOTP} className="space-y-5">
                {method === "phone" ? (
                  <div>
                    <label className="text-xs tracking-widest text-muted-foreground block mb-2">
                      MOBILE NUMBER
                    </label>
                    <div className="flex gap-0">
                      <div className="flex items-center px-3 border border-r-0 border-border bg-zinc-900 text-muted-foreground text-sm">
                        +91
                      </div>
                      <input
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="98765 43210"
                        className="input-luxury flex-1"
                        maxLength={10}
                        required
                        autoFocus
                      />
                    </div>
                    <p className="text-xs text-muted-foreground mt-2">
                      ⚠️ Requires Twilio configured in Supabase. Use Email OTP if not set up.
                    </p>
                  </div>
                ) : (
                  <div>
                    <label className="text-xs tracking-widest text-muted-foreground block mb-2">
                      EMAIL ADDRESS
                    </label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="input-luxury"
                      required
                      autoFocus
                    />
                    <p className="text-xs text-green-400 mt-2">
                      ✅ Works immediately — no extra setup needed
                    </p>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="luxury-btn w-full flex items-center justify-center gap-2"
                >
                  {loading ? (
                    <Loader2 size={16} className="animate-spin" />
                  ) : (
                    <>Send OTP <ArrowRight size={14} /></>
                  )}
                </button>
              </form>
            </div>
          ) : (
            <form onSubmit={verifyOTP} className="space-y-6">
              <div>
                <label className="text-xs tracking-widest text-muted-foreground block mb-2">
                  VERIFICATION CODE
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
                  placeholder="000000"
                  className="input-luxury text-center text-3xl tracking-[0.6em] font-mono py-4"
                  maxLength={6}
                  required
                  autoFocus
                />
                <p className="text-xs text-muted-foreground mt-2 text-center">
                  {method === "email" ? "Check your inbox (and spam folder)" : "Check your SMS messages"}
                </p>
              </div>

              <button
                type="submit"
                disabled={loading || otp.length < 6}
                className="luxury-btn w-full flex items-center justify-center gap-2 disabled:opacity-40"
              >
                {loading ? (
                  <Loader2 size={16} className="animate-spin" />
                ) : (
                  <>Verify & Sign In <ArrowRight size={14} /></>
                )}
              </button>

              <button
                type="button"
                onClick={() => { setStep("phone"); setOtp(""); }}
                className="w-full text-center text-sm text-muted-foreground hover:text-gold-400 transition-colors"
              >
                ← Change {method === "phone" ? "number" : "email"}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
