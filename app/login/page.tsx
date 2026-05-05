"use client";
import { useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import {
  Mail,
  ArrowRight,
  Loader2,
  ChevronLeft,
  AlertCircle,
} from "lucide-react";
import toast from "react-hot-toast";

type Step = "email" | "otp";

function LoginForm() {
  const [step, setStep] = useState<Step>("email");
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const searchParams = useSearchParams();
  const authError = searchParams.get("error");
  const supabase = createClient();

  async function sendOTP(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim()) return;
    setLoading(true);
    const { error } = await supabase.auth.signInWithOtp({
      email: email.trim().toLowerCase(),
      options: {
        shouldCreateUser: true,
        emailRedirectTo: undefined, // 🔥 THIS LINE FIXES MAGIC LINK
      },
    });
    setLoading(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success("Code sent — check your inbox!");
    setStep("otp");
  }

  async function verifyOTP(e: React.FormEvent) {
    e.preventDefault();
    if (otp.length < 6) return;
    setLoading(true);
    const { data, error } = await supabase.auth.verifyOtp({
      email: email.trim().toLowerCase(),
      token: otp.trim(),
      type: "email",
    });
    setLoading(false);
    if (error) {
      toast.error("Invalid or expired code. Try again or resend.");
      return;
    }
    if (data?.session) {
      await supabase.auth.getSession(); // 🔥 ensure session is stored
      toast.success("Welcome to Luxuria!");
      router.replace("/");
      router.refresh();
    }
  }

  async function resendOTP() {
    setLoading(true);
    const { error } = await supabase.auth.signInWithOtp({
      email: email.trim().toLowerCase(),
      options: { shouldCreateUser: true },
    });
    setLoading(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success("New code sent!");
    setOtp("");
  }

  return (
    <div className="min-h-screen bg-black flex">
      <div className="hidden lg:flex lg:w-1/2 relative items-center justify-center overflow-hidden">
        <div className="absolute inset-0">
          <img
            src="https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?w=1200&q=80"
            alt="Luxury interior"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/60 to-black/30" />
        </div>
        <div className="relative z-10 text-center px-12">
          <Link href="/">
            <span className="font-display text-6xl gold-text tracking-[0.15em] font-bold block">
              LUXURIA
            </span>
          </Link>
          <p className="text-white/70 text-lg mt-6 font-light leading-relaxed">
            Premium commerce platform
            <br />
            for discerning customers
          </p>
          <div className="mt-14 space-y-5 text-left max-w-xs mx-auto">
            {[
              { label: "Premium Plywood", sub: "Construction & Furniture" },
              { label: "Daily Kirana", sub: "Fresh & Trusted Essentials" },
              { label: "Real Estate", sub: "Exclusive Property Listings" },
            ].map((item) => (
              <div key={item.label} className="flex items-center gap-4">
                <div className="w-px h-10 bg-gradient-to-b from-transparent via-gold-500 to-transparent flex-shrink-0" />
                <div>
                  <p className="text-white/90 text-sm font-medium">
                    {item.label}
                  </p>
                  <p className="text-white/40 text-xs mt-0.5">{item.sub}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="w-full lg:w-1/2 flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-sm">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-muted-foreground hover:text-gold-400 transition-colors text-sm mb-12"
          >
            <ChevronLeft size={16} /> Back to Home
          </Link>
          <div className="lg:hidden mb-10">
            <span className="font-display text-3xl gold-text tracking-widest font-bold">
              LUXURIA
            </span>
          </div>

          {authError && (
            <div className="mb-6 p-4 border border-red-500/30 bg-red-500/10 flex items-start gap-3">
              <AlertCircle
                size={16}
                className="text-red-400 mt-0.5 flex-shrink-0"
              />
              <p className="text-red-400 text-sm">
                Authentication failed. Please try again.
              </p>
            </div>
          )}

          {step === "email" && (
            <>
              <div className="mb-10">
                <p className="section-label mb-3">Welcome</p>
                <h1 className="display-heading text-4xl">Sign In</h1>
                <p className="text-muted-foreground text-sm mt-3 leading-relaxed">
                  Enter your email — we&apos;ll send a 6-digit code instantly.
                  No password needed.
                </p>
              </div>
              <form onSubmit={sendOTP} className="space-y-5">
                <div>
                  <label className="text-xs tracking-widest text-muted-foreground block mb-2">
                    EMAIL ADDRESS
                  </label>
                  <div className="relative">
                    <Mail
                      size={15}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none"
                    />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="input-luxury pl-11"
                      required
                      autoFocus
                      autoComplete="email"
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  disabled={loading || !email.trim()}
                  className="luxury-btn w-full flex items-center justify-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  {loading ? (
                    <Loader2 size={16} className="animate-spin" />
                  ) : (
                    <>
                      {" "}
                      Send Code <ArrowRight size={14} />{" "}
                    </>
                  )}
                </button>
              </form>
              <p className="text-muted-foreground text-xs mt-8 text-center">
                First time? An account is created automatically.
              </p>
            </>
          )}

          {step === "otp" && (
            <>
              <div className="mb-10">
                <p className="section-label mb-3">Verification</p>
                <h1 className="display-heading text-4xl">Enter Code</h1>
                <p className="text-muted-foreground text-sm mt-3 leading-relaxed">
                  A 6-digit code was sent to{" "}
                  <span className="text-gold-400 font-medium">{email}</span>.
                  <br />
                  Check your inbox and spam folder.
                </p>
              </div>
              <form onSubmit={verifyOTP} className="space-y-5">
                <div>
                  <label className="text-xs tracking-widest text-muted-foreground block mb-2">
                    6-DIGIT CODE
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={otp}
                    onChange={(e) =>
                      setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))
                    }
                    placeholder="000000"
                    className="input-luxury text-center text-3xl tracking-[0.6em] font-mono py-5"
                    maxLength={6}
                    required
                    autoFocus
                    autoComplete="one-time-code"
                  />
                  <p className="text-xs text-muted-foreground mt-2 text-center">
                    Code expires in 10 minutes
                  </p>
                </div>
                <button
                  type="submit"
                  disabled={loading || otp.length < 6}
                  className="luxury-btn w-full flex items-center justify-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  {loading ? (
                    <Loader2 size={16} className="animate-spin" />
                  ) : (
                    <>
                      {" "}
                      Verify & Sign In <ArrowRight size={14} />{" "}
                    </>
                  )}
                </button>
              </form>
              <div className="mt-8 flex flex-col gap-3 text-center">
                <button
                  onClick={resendOTP}
                  disabled={loading}
                  className="text-sm text-muted-foreground hover:text-gold-400 transition-colors disabled:opacity-40"
                >
                  Didn&apos;t receive it? Resend code
                </button>
                <button
                  onClick={() => {
                    setStep("email");
                    setOtp("");
                  }}
                  className="text-sm text-muted-foreground hover:text-gold-400 transition-colors"
                >
                  ← Change email address
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-black flex items-center justify-center">
          <Loader2 className="animate-spin text-gold-400" size={32} />
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
