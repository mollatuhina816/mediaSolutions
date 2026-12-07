import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  Sparkles,
  ArrowRight,
  ArrowLeft,
  Phone,
  MessageCircle,
  CheckCircle2,
  Clock,
  ShieldCheck,
  Send,
} from "lucide-react";
import confetti from "canvas-confetti";
import { apiClient } from "../api/client";
import { proposalData } from "../data/proposalData";
import logo from "../assets/logo.png";

const SESSION_DISMISSED_KEY = "ams_contact_popup_dismissed_v1";
const SUBMITTED_COOLDOWN_KEY = "ams_contact_popup_submitted_at_v1";
const COOLDOWN_DAYS = 7;

const QUICK_SERVICES = [
  "Video Editing & Reels",
  "Social Media Handling",
  "Website Development",
  "Mobile App Development",
  "Branding & Identity",
  "SEO & Performance Ads",
  "In-House 4K Studio Shoot",
  "Full Agency Package",
];

const CALLBACK_SLOTS = [
  "ASAP (Today)",
  "Tomorrow Morning",
  "Tomorrow Evening",
  "This Week",
];

export default function TimedContactPopup({
  activeService = null,
  isBlocked = false,
  onLeadSubmitted,
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [step, setStep] = useState(1); // 1 = Service Pick, 2 = Quick Contact Form, 3 = Success
  const [selectedService, setSelectedService] = useState(
    activeService?.title || "Website Development"
  );
  const [callbackSlot, setCallbackSlot] = useState("ASAP (Today)");
  const [form, setForm] = useState({
    client_name: "",
    company_name: "",
    client_phone: "",
    client_email: "",
    brand_notes: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");

  const triggeredRef = useRef(false);
  const mountedAtRef = useRef(Date.now());
  const isBlockedRef = useRef(isBlocked);
  const activeServiceRef = useRef(activeService);
  const retryTimerRef = useRef(null);

  useEffect(() => {
    isBlockedRef.current = isBlocked;
  }, [isBlocked]);

  // Keep service context synced without resetting the site-wide exploration timer
  useEffect(() => {
    activeServiceRef.current = activeService;
    if (activeService?.title) {
      setSelectedService(activeService.title);
    }
  }, [activeService]);

  useEffect(() => {
    if (typeof window === "undefined") return;

    // Respect session dismiss & 7-day post-submission cooldown
    if (sessionStorage.getItem(SESSION_DISMISSED_KEY) === "1") return;
    const submittedAt = Number(localStorage.getItem(SUBMITTED_COOLDOWN_KEY) || "0");
    if (submittedAt && Date.now() - submittedAt < COOLDOWN_DAYS * 24 * 60 * 60 * 1000) {
      return;
    }

    const tryOpenPopup = () => {
      if (triggeredRef.current || isBlockedRef.current) return;
      // Don't interrupt if the visitor is actively typing inside another form; retry shortly
      const tag = document.activeElement?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") {
        window.clearTimeout(retryTimerRef.current);
        retryTimerRef.current = window.setTimeout(tryOpenPopup, 6000);
        return;
      }
      triggeredRef.current = true;
      const currentSvc = activeServiceRef.current;
      if (currentSvc?.title) {
        setSelectedService(currentSvc.title);
        setStep(2); // Skip straight to fast contact step since we already know which service they are exploring!
      } else {
        setStep(1);
      }
      setIsOpen(true);
    };

    // Trigger 1: After 15 seconds of checking out the site
    const timerId = window.setTimeout(tryOpenPopup, 15000);

    // Trigger 2: After scrolling past 35% of the page (once user has spent at least 8 seconds exploring)
    const handleScroll = () => {
      if (triggeredRef.current) return;
      const elapsed = Date.now() - mountedAtRef.current;
      if (elapsed < 8000) return;

      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (docHeight > 200 && window.scrollY / docHeight >= 0.35) {
        tryOpenPopup();
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });

    return () => {
      window.clearTimeout(timerId);
      window.clearTimeout(retryTimerRef.current);
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  // Allow ESC key to close smoothly
  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e) => {
      if (e.key === "Escape") handleDismiss();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [isOpen]);

  const handleDismiss = () => {
    setIsOpen(false);
    try {
      sessionStorage.setItem(SESSION_DISMISSED_KEY, "1");
    } catch {
      // ignore storage errors
    }
  };

  const handleSelectServiceAndNext = (svcName) => {
    setSelectedService(svcName);
    setStep(2);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setSubmitError("");
    try {
      await apiClient.submitContactPopup({
        selected_package: selectedService,
        client_name: form.client_name.trim(),
        company_name: form.company_name.trim() || "Quick Popup Inquiry",
        client_email: form.client_email.trim(),
        client_phone: form.client_phone.trim(),
        discovery_date: callbackSlot,
        brand_notes: form.brand_notes.trim() || `Preferred callback: ${callbackSlot}`,
        signature_type: "contact_popup",
        signature_data: `Callback: ${callbackSlot}`,
        source: "timed_contact_popup",
        page_path: typeof window !== "undefined" ? window.location.pathname : "/",
      });

      try {
        localStorage.setItem(SUBMITTED_COOLDOWN_KEY, String(Date.now()));
        sessionStorage.setItem(SESSION_DISMISSED_KEY, "1");
      } catch {
        // ignore
      }

      onLeadSubmitted?.();
      setStep(3);
      confetti({
        particleCount: 90,
        spread: 65,
        origin: { y: 0.6 },
        colors: ["#4f46e5", "#7c3aed", "#10b981"],
      });
    } catch (err) {
      setSubmitError(
        err.message || "Could not send callback request right now. Please call or WhatsApp us."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const { company } = proposalData;

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
          {/* Clean Blurred Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleDismiss}
            className="absolute inset-0 bg-slate-950/55 backdrop-blur-xs"
          />

          {/* Pop-Up Card (Consistent Light Theme) */}
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 20 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            className="relative z-10 w-full max-w-lg rounded-3xl bg-white border border-slate-200 shadow-2xl overflow-hidden text-slate-900"
          >
            {/* Top Subtle Indigo Header Strip */}
            <div className="px-6 py-4 bg-gradient-to-r from-indigo-50 via-white to-violet-50 border-b border-slate-200/80 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-white border border-slate-200 p-1 flex items-center justify-center shadow-2xs shrink-0">
                  <img src={logo} alt={company.name} className="w-full h-full object-contain" />
                </div>
                <div>
                  <div className="inline-flex items-center gap-1 text-[10px] font-mono font-bold uppercase tracking-wider text-indigo-600">
                    <Sparkles className="w-3 h-3" />
                    <span>Free 15-Min Call</span>
                  </div>
                  <div className="text-sm font-bold text-slate-900 leading-tight">
                    {company.name}
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={handleDismiss}
                aria-label="Close popup"
                className="w-8 h-8 rounded-full bg-white hover:bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-500 hover:text-slate-900 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Progress Dots for Step 1 & Step 2 */}
            {step < 3 && (
              <div className="px-6 pt-4 flex items-center justify-between text-[11px] font-mono text-slate-500">
                <span>Step 0{step} of 02</span>
                <div className="flex items-center gap-1.5">
                  <span
                    className={`h-1.5 rounded-full transition-all ${
                      step === 1 ? "w-6 bg-indigo-600" : "w-3 bg-indigo-200"
                    }`}
                  />
                  <span
                    className={`h-1.5 rounded-full transition-all ${
                      step === 2 ? "w-6 bg-indigo-600" : "w-3 bg-indigo-200"
                    }`}
                  />
                </div>
              </div>
            )}

            <div className="p-6">
              {/* STEP 1: 1-Click Micro-Commitment Service Picker */}
              {step === 1 && (
                <div className="space-y-5">
                  <div>
                    <h3 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
                      Need help with your project? Let&apos;s talk.
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-600 mt-1.5">
                      Pick what you&apos;re looking for and our team will call you back within 12 hours with a simple plan and quote.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {QUICK_SERVICES.map((svc) => (
                      <button
                        key={svc}
                        type="button"
                        onClick={() => handleSelectServiceAndNext(svc)}
                        className="text-left px-3.5 py-3 rounded-xl bg-slate-50 hover:bg-indigo-600 text-slate-800 hover:text-white border border-slate-200 hover:border-indigo-600 text-xs sm:text-sm font-semibold flex items-center justify-between gap-2 transition-all cursor-pointer group"
                      >
                        <span className="truncate">{svc}</span>
                        <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-white shrink-0" />
                      </button>
                    ))}
                  </div>

                  {/* Direct Instant Call / WhatsApp Strip */}
                  <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <a
                        href={`tel:${company.phoneHref}`}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-semibold transition-colors"
                      >
                        <Phone className="w-3.5 h-3.5" />
                        <span>{company.phone}</span>
                      </a>
                      <a
                        href={`${company.whatsappUrl}?text=${encodeURIComponent("Hi Aspiring Media Solutions, I'd like to discuss a project.")}`}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-xs font-semibold transition-colors"
                      >
                        <MessageCircle className="w-3.5 h-3.5" />
                        <span>WhatsApp</span>
                      </a>
                    </div>

                    <button
                      type="button"
                      onClick={handleDismiss}
                      className="text-xs font-medium text-slate-400 hover:text-slate-600 cursor-pointer"
                    >
                      Maybe later
                    </button>
                  </div>
                </div>
              )}

              {/* STEP 2: Fast 30-Second Callback Details */}
              {step === 2 && (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="text-xl font-extrabold text-slate-900 tracking-tight">
                        {activeService
                          ? `Exploring ${activeService.shortTitle || activeService.title}?`
                          : "Where should we send your plan?"}
                      </h3>
                      <p className="text-xs text-slate-600 mt-0.5">
                        Selected:{" "}
                        <strong className="text-indigo-700">{selectedService}</strong>
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setStep(1)}
                      className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 inline-flex items-center gap-1 shrink-0 cursor-pointer"
                    >
                      <ArrowLeft className="w-3 h-3" />
                      <span>Change</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Your Name *
                      </label>
                      <input
                        type="text"
                        required
                        autoFocus
                        value={form.client_name}
                        onChange={(e) => setForm({ ...form, client_name: e.target.value })}
                        placeholder="e.g. Priya Sharma"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:bg-white focus:border-indigo-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Phone / WhatsApp *
                      </label>
                      <input
                        type="tel"
                        required
                        value={form.client_phone}
                        onChange={(e) => setForm({ ...form, client_phone: e.target.value })}
                        placeholder="+91 90512 24240"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:bg-white focus:border-indigo-500"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Email Address (Optional)
                      </label>
                      <input
                        type="email"
                        value={form.client_email}
                        onChange={(e) => setForm({ ...form, client_email: e.target.value })}
                        placeholder="you@company.com"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:bg-white focus:border-indigo-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Brand / Company (Optional)
                      </label>
                      <input
                        type="text"
                        value={form.company_name}
                        onChange={(e) => setForm({ ...form, company_name: e.target.value })}
                        placeholder="e.g. Lumina Apparel"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:bg-white focus:border-indigo-500"
                      />
                    </div>
                  </div>

                  {/* Preferred Callback Timing Pills */}
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Best Time to Connect:
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {CALLBACK_SLOTS.map((slot) => (
                        <button
                          key={slot}
                          type="button"
                          onClick={() => setCallbackSlot(slot)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                            callbackSlot === slot
                              ? "bg-indigo-600 text-white border-indigo-600"
                              : "bg-slate-50 hover:bg-indigo-50 text-slate-700 border-slate-200"
                          }`}
                        >
                          {slot}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <input
                      type="text"
                      value={form.brand_notes}
                      onChange={(e) => setForm({ ...form, brand_notes: e.target.value })}
                      placeholder="Short note about your goal (optional)..."
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:bg-white focus:border-indigo-500"
                    />
                  </div>

                  {submitError && (
                    <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 space-y-1.5">
                      <div className="font-semibold">{submitError}</div>
                      <div className="flex flex-wrap gap-3 text-[11px]">
                        <a
                          href={`tel:${company.phoneHref}`}
                          className="font-bold text-indigo-700 underline"
                        >
                          Call {company.phone}
                        </a>
                        <a
                          href={company.whatsappUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="font-bold text-emerald-700 underline"
                        >
                          WhatsApp Us
                        </a>
                      </div>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full py-3.5 px-5 rounded-xl btn-primary text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Send className="w-4 h-4" />
                    <span>{submitting ? "Sending..." : "Request Free Callback & Quote"}</span>
                  </button>

                  <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1">
                    <span className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-indigo-600" />
                      Zero spam · 12h response
                    </span>
                    <span className="flex items-center gap-1">
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                      100% Confidential
                    </span>
                  </div>
                </form>
              )}

              {/* STEP 3: Clean Confirmation */}
              {step === 3 && (
                <div className="py-5 text-center space-y-4">
                  <div className="w-14 h-14 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center mx-auto">
                    <CheckCircle2 className="w-8 h-8" />
                  </div>
                  <div>
                    <h3 className="text-xl font-extrabold text-slate-900">
                      Callback Scheduled, {form.client_name}!
                    </h3>
                    <p className="text-sm text-slate-600 mt-1.5">
                      Our specialist for <strong className="text-slate-900">{selectedService}</strong> will reach out ({callbackSlot}) on{" "}
                      <strong className="text-indigo-700">{form.client_phone}</strong>.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsOpen(false)}
                    className="px-6 py-2.5 rounded-xl btn-primary text-xs font-semibold cursor-pointer"
                  >
                    Continue Exploring Website
                  </button>
                </div>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
