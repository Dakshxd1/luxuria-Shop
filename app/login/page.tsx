"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { Phone, ArrowRight, Loader2, ChevronLeft } from "lucide-react";
import toast from "react-hot-toast";

type Step = "phone" | "otp";

export default function LoginPage() {
  const [step, setStep] = useState<Step>("phone");
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const supabase = createClient();

  function formatPhoneForSupabase(rawPhone: string): string {
    const digits = rawPhone.replace(/\D/g, "");
    if (digits.startsWith("91") && digits.length === 12) return `+${digits}`;
    if (digits.length === 10) return `+91${digits}`;
    return `+${digits}`;
  }

  async function sendOTP(e: React.FormEvent) {
    e.preventDefault();
    if (!phone.trim()) return;
    setLoading(true);

    const formattedPhone = formatPhoneForSupabase(phone);
    const { error } = await supabase.auth.signInWithOtp({ phone: formattedPhone });

    setLoading(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success("OTP sent to your phone!");
    setStep("otp");
  }

  async function verifyOTP(e: React.FormEvent) {
    e.preventDefault();
    if (!otp.trim()) return;
    setLoading(true);

    const formattedPhone = formatPhoneForSupabase(phone);
    const { error } = await supabase.auth.verifyOtp({
      phone: formattedPhone,
      token: otp,
      type: "sms",
    });

    setLoading(false);
    if (error) {
      toast.error("Invalid OTP. Please try again.");
      return;
    }
    toast.success("Welcome to Luxuria!");
    router.push("/");
    router.refresh();
  }

  return (
    <div className="min-h-screen bg-black flex">
      {/* Left Panel — Decorative */}
      <div className="hidden lg:flex lg:w-1/2 relative items-center justify-center noise overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-zinc-950 to-black" />
        <div
          className="absolute inset-0 opacity-20"
          style={{
            backgroundImage: `radial-gradient(ellipse at 50% 50%, rgba(212, 175, 55, 0.4) 0%, transparent 70%)`
          }}
        />
        <div className="relative text-center px-12">
          <Link href="/">
            <span className="font-display text-6xl gold-text tracking-[0.15em] font-bold">
              LUXURIA
            </span>
          </Link>
          <p className="text-muted-foreground text-lg mt-6 font-light leading-relaxed">
            Premium commerce platform for<br />discerning customers
          </p>
          <div className="mt-16 grid grid-cols-1 gap-6 text-left">
            {["Premium Plywood", "Daily Kirana", "Exclusive Real Estate"].map((item) => (
              <div key={item} className="flex items-center gap-4">
                <div className="w-px h-8 bg-gold-500/40" />
                <span className="text-muted-foreground tracking-widest text-xs uppercase">{item}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right Panel — Form */}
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
            <p className="section-label mb-3">Welcome</p>
            <h1 className="display-heading text-4xl">
              {step === "phone" ? "Sign In" : "Verify OTP"}
            </h1>
            <p className="text-muted-foreground text-sm mt-3">
              {step === "phone"
                ? "Enter your mobile number to continue"
                : `Enter the 6-digit code sent to ${phone}`}
            </p>
          </div>

          {step === "phone" ? (
            <form onSubmit={sendOTP} className="space-y-6">
              <div>
                <label className="text-xs tracking-widest text-muted-foreground block mb-2">
                  MOBILE NUMBER
                </label>
                <div className="relative">
                  <div className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground">
                    <Phone size={16} />
                  </div>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="98765 43210"
                    className="input-luxury pl-11"
                    required
                    autoFocus
                  />
                </div>
                <p className="text-xs text-muted-foreground mt-2">
                  India numbers: enter 10 digits without country code
                </p>
              </div>
              <button type="submit" disabled={loading} className="luxury-btn w-full flex items-center justify-center gap-2">
                {loading ? (
                  <Loader2 size={16} className="animate-spin" />
                ) : (
                  <>Send OTP <ArrowRight size={14} /></>
                )}
              </button>
            </form>
          ) : (
            <form onSubmit={verifyOTP} className="space-y-6">
              <div>
                <label className="text-xs tracking-widest text-muted-foreground block mb-2">
                  VERIFICATION CODE
                </label>
                <input
                  type="text"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
                  placeholder="000000"
                  className="input-luxury text-center text-2xl tracking-[0.5em] font-mono"
                  maxLength={6}
                  required
                  autoFocus
                />
              </div>

              <button type="submit" disabled={loading} className="luxury-btn w-full flex items-center justify-center gap-2">
                {loading ? (
                  <Loader2 size={16} className="animate-spin" />
                ) : (
                  <>Verify & Sign In <ArrowRight size={14} /></>
                )}
              </button>

              <button
                type="button"
                onClick={() => setStep("phone")}
                className="w-full text-center text-sm text-muted-foreground hover:text-gold-400 transition-colors"
              >
                ← Change number
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
