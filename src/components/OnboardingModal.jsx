import React, { useState, useRef, useEffect } from "react";
import { motion } from "framer-motion";
import {
  X,
  CheckCircle2,
  Sparkles,
  AlertCircle,
} from "lucide-react";
import confetti from "canvas-confetti";
import { proposalData } from "../data/proposalData";
import { apiClient } from "../api/client";

export default function OnboardingModal({
  isOpen,
  onClose,
  initialPackage,
  packages,
  onSubmitted,
}) {
  const packageOptions =
    packages && packages.length > 0 ? packages : proposalData.packages;

  const [step, setStep] = useState(1);
  const [selectedPackage, setSelectedPackage] = useState(
    initialPackage || "Content + Studio Pack"
  );
  const [clientName, setClientName] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [clientEmail, setClientEmail] = useState("");
  const [clientPhone, setClientPhone] = useState("");
  const [discoveryDate, setDiscoveryDate] = useState("");
  const [brandHexCodes, setBrandHexCodes] = useState("#4f46e5, #0f172a");
  const [brandNotes, setBrandNotes] = useState("");
  const [signatureType, setSignatureType] = useState("draw"); // 'draw' or 'type'
  const [typedSignature, setTypedSignature] = useState("");
  const [isSigned, setIsSigned] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [stepError, setStepError] = useState("");

  // Canvas drawing ref
  const canvasRef = useRef(null);
  const isDrawing = useRef(false);

  // Reset transient modal state whenever the modal opens fresh
  useEffect(() => {
    if (isOpen) {
      setStep(1);
      setSubmitted(false);
      setStepError("");
      setIsSigned(false);
      setTypedSignature("");
      if (initialPackage) {
        setSelectedPackage(initialPackage);
      }
    }
  }, [isOpen, initialPackage]);

  useEffect(() => {
    if (signatureType === "draw" && canvasRef.current) {
      const canvas = canvasRef.current;
      const ctx = canvas.getContext("2d");
      ctx.lineWidth = 2.5;
      ctx.lineCap = "round";
      ctx.strokeStyle = "#4f46e5";
    }
  }, [signatureType, isOpen, step]);

  // Scale pointer coordinates accurately from CSS size to canvas pixel resolution
  const getCanvasPoint = (e) => {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const touch = e.touches && e.touches[0];
    const clientX = touch ? touch.clientX : e.clientX;
    const clientY = touch ? touch.clientY : e.clientY;
    const scaleX = canvas.width / (rect.width || 1);
    const scaleY = canvas.height / (rect.height || 1);
    return {
      x: (clientX - rect.left) * scaleX,
      y: (clientY - rect.top) * scaleY,
    };
  };

  const startDrawing = (e) => {
    if (e.touches) e.preventDefault();
    isDrawing.current = true;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    const { x, y } = getCanvasPoint(e);
    ctx.beginPath();
    ctx.moveTo(x, y);
    setIsSigned(true);
  };

  const draw = (e) => {
    if (!isDrawing.current) return;
    if (e.touches) e.preventDefault();
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    const { x, y } = getCanvasPoint(e);
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const stopDrawing = () => {
    isDrawing.current = false;
  };

  const clearCanvas = () => {
    if (canvasRef.current) {
      const canvas = canvasRef.current;
      const ctx = canvas.getContext("2d");
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      setIsSigned(false);
    }
  };

  const validateStep1 = () => {
    if (!clientName.trim() || !companyName.trim()) {
      setStepError("Please enter your full name and organization / brand name.");
      return false;
    }
    if (!clientEmail.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clientEmail.trim())) {
      setStepError("Please enter a valid work email address.");
      return false;
    }
    if (!clientPhone.trim() || clientPhone.trim().length < 6) {
      setStepError("Please enter a valid phone or WhatsApp number.");
      return false;
    }
    setStepError("");
    return true;
  };

  const goToStep = (target) => {
    if (target > 1 && !validateStep1()) return;
    setStepError("");
    setStep(target);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateStep1()) {
      setStep(1);
      return;
    }
    if (!isSigned) {
      setStepError("Please draw or type your digital signature before submitting.");
      return;
    }

    let signatureData = typedSignature.trim();
    if (signatureType === "draw" && canvasRef.current) {
      try {
        signatureData = canvasRef.current.toDataURL("image/png");
      } catch {
        signatureData = "Canvas Signature Drawn";
      }
    }

    setSubmitting(true);
    setStepError("");
    try {
      await apiClient.submitOnboarding({
        selected_package: selectedPackage,
        client_name: clientName.trim(),
        company_name: companyName.trim(),
        client_email: clientEmail.trim(),
        client_phone: clientPhone.trim(),
        discovery_date: discoveryDate,
        brand_hex_codes: brandHexCodes.trim(),
        brand_notes: brandNotes.trim(),
        signature_type: signatureType,
        signature_data: signatureData,
        source: "onboarding_modal",
        page_path: typeof window !== "undefined" ? window.location.pathname : "/",
      });
      onSubmitted?.();
      setSubmitted(true);
      confetti({
        particleCount: 120,
        spread: 70,
        origin: { y: 0.6 },
        colors: ["#4f46e5", "#7c3aed", "#06b6d4", "#10b981"],
      });
    } catch (err) {
      setStepError(
        err.message || "Could not submit your proposal right now. Please call or WhatsApp us."
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (!isOpen) return null;

  const { company } = proposalData;

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 15 }}
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl bg-white border border-slate-200 p-6 sm:p-8 shadow-2xl text-left text-slate-900"
      >
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close onboarding modal"
          className="absolute top-6 right-6 p-2 rounded-xl bg-slate-100 border border-slate-200 hover:bg-slate-200 text-slate-600 hover:text-slate-900 transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {!submitted ? (
          <div>
            {/* Header */}
            <div className="mb-6 pr-10">
              <div className="flex items-center gap-2 mb-2">
                <span className="w-2 h-2 rounded-full bg-indigo-600 animate-pulse" />
                <span className="text-[11px] font-mono text-indigo-700 uppercase tracking-wider font-semibold">
                  Start Your Project
                </span>
              </div>
              <h3 className="text-2xl font-bold text-slate-900 tracking-tight">
                Tell Us What You Need
              </h3>
              <p className="mt-1 text-xs text-slate-600">
                Choose your service, add any notes, and pick a convenient date for a quick call with our team.
              </p>
            </div>

            {/* Steps indicator */}
            <div className="grid grid-cols-3 gap-2 mb-6">
              {[
                { num: 1, label: "Your Details" },
                { num: 2, label: "Project Notes" },
                { num: 3, label: "Confirm" },
              ].map((s) => (
                <button
                  key={s.num}
                  type="button"
                  onClick={() => goToStep(s.num)}
                  className={`p-2.5 rounded-xl text-left border transition-all cursor-pointer ${
                    step === s.num
                      ? "bg-indigo-50 border-indigo-300 text-indigo-900 shadow-2xs"
                      : "bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100"
                  }`}
                >
                  <div className="text-[10px] font-mono uppercase text-indigo-600 font-semibold">
                    Step 0{s.num}
                  </div>
                  <div className="text-xs font-semibold text-slate-900 mt-0.5">{s.label}</div>
                </button>
              ))}
            </div>

            {stepError && (
              <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 space-y-1.5">
                <div className="flex items-start gap-2 font-semibold">
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                  <span>{stepError}</span>
                </div>
                <div className="flex flex-wrap gap-3 pl-6 text-[11px]">
                  <a href={`tel:${company.phoneHref}`} className="font-bold text-indigo-700 underline">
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

            <form onSubmit={handleSubmit} className="space-y-5">
              {/* STEP 1: Scope & Contact Details */}
              {step === 1 && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      1) Confirm Selected Package / Service *
                    </label>
                    <select
                      value={selectedPackage}
                      onChange={(e) => setSelectedPackage(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs sm:text-sm text-slate-900 focus:outline-none focus:bg-white focus:border-indigo-500 font-sans"
                    >
                      {initialPackage &&
                        !packageOptions.some((pkg) => pkg.name === initialPackage) && (
                          <option value={initialPackage}>{initialPackage}</option>
                        )}
                      {packageOptions.map((pkg) => (
                        <option key={pkg.id || pkg.slug} value={pkg.name}>
                          {pkg.name} ({pkg.billingType || pkg.billing_type})
                        </option>
                      ))}
                      <option value="Custom Scope">Custom Scope / Enterprise Hybrid</option>
                      <option value="Studio Only Booking">In-House Studio Session Only</option>
                    </select>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Your Full Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={clientName}
                        onChange={(e) => setClientName(e.target.value)}
                        placeholder="e.g. Rohan Sharma / Director"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:bg-white focus:border-indigo-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Organization / Brand *
                      </label>
                      <input
                        type="text"
                        required
                        value={companyName}
                        onChange={(e) => setCompanyName(e.target.value)}
                        placeholder="e.g. Acme Health Corp"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:bg-white focus:border-indigo-500"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Work Email Address *
                      </label>
                      <input
                        type="email"
                        required
                        value={clientEmail}
                        onChange={(e) => setClientEmail(e.target.value)}
                        placeholder="you@company.com"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:bg-white focus:border-indigo-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Phone / WhatsApp *
                      </label>
                      <input
                        type="tel"
                        required
                        value={clientPhone}
                        onChange={(e) => setClientPhone(e.target.value)}
                        placeholder="+91 90512 24240"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:bg-white focus:border-indigo-500"
                      />
                    </div>
                  </div>

                  <div className="flex justify-end pt-2">
                    <button
                      type="button"
                      onClick={() => goToStep(2)}
                      className="px-5 py-2.5 rounded-xl btn-primary text-xs font-semibold cursor-pointer"
                    >
                      Next: Brand Assets →
                    </button>
                  </div>
                </div>
              )}

              {/* STEP 2: Brand Assets & Discovery Schedule */}
              {step === 2 && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      2) Brand Colors or Logo Drive Link (Optional)
                    </label>
                    <input
                      type="text"
                      value={brandHexCodes}
                      onChange={(e) => setBrandHexCodes(e.target.value)}
                      placeholder="e.g. Blue & White, or paste your Google Drive link"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:bg-white focus:border-indigo-500"
                    />
                    <span className="text-[11px] text-slate-500 block mt-1">
                      No brand guide yet? Leave this blank — we&apos;ll help you create one.
                    </span>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      3) Preferred Date for a Quick Call
                    </label>
                    <input
                      type="date"
                      value={discoveryDate}
                      onChange={(e) => setDiscoveryDate(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-900 focus:outline-none focus:bg-white focus:border-indigo-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Special Requirements or Campaign Goals
                    </label>
                    <textarea
                      rows={3}
                      value={brandNotes}
                      onChange={(e) => setBrandNotes(e.target.value)}
                      placeholder="e.g. We want to revamp our website before Q3 and shoot 4 executive masterclass reels in the in-house studio."
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:bg-white focus:border-indigo-500"
                    />
                  </div>

                  <div className="flex justify-between pt-2">
                    <button
                      type="button"
                      onClick={() => setStep(1)}
                      className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-800 text-xs cursor-pointer font-semibold"
                    >
                      ← Back
                    </button>
                    <button
                      type="button"
                      onClick={() => goToStep(3)}
                      className="px-5 py-2.5 rounded-xl btn-primary text-xs font-semibold cursor-pointer"
                    >
                      Next: Digital Sign-off →
                    </button>
                  </div>
                </div>
              )}

              {/* STEP 3: Formal Digital Sign-off */}
              {step === 3 && (
                <div className="space-y-4">
                  <div className="p-4 rounded-2xl bg-indigo-50/70 border border-indigo-200 space-y-2 text-xs">
                    <div className="flex items-center justify-between text-slate-900">
                      <span className="font-mono font-bold">{company.name}</span>
                      <span className="text-indigo-700 font-mono font-semibold">Quick Project Confirmation</span>
                    </div>
                    <div className="text-[11px] text-slate-600">
                      Phone/WhatsApp: {company.phone} · Email: {company.email}
                    </div>
                    <div className="text-slate-700 pt-1.5 border-t border-indigo-200/80 italic">
                      &ldquo;Sign or type your name below to confirm your request. Our team will reach out within 12 hours with a clear plan and pricing.&rdquo;
                    </div>
                  </div>

                  {/* Signature Mode Toggle */}
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-semibold text-slate-800">
                      Authorised Signature *
                    </label>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setSignatureType("draw");
                          setIsSigned(false);
                        }}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold cursor-pointer transition-all ${
                          signatureType === "draw"
                            ? "bg-indigo-600 text-white shadow-2xs"
                            : "bg-slate-100 border border-slate-200 text-slate-700"
                        }`}
                      >
                        Draw Signature
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setSignatureType("type");
                          setIsSigned(typedSignature.trim().length > 2);
                        }}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold cursor-pointer transition-all ${
                          signatureType === "type"
                            ? "bg-indigo-600 text-white shadow-2xs"
                            : "bg-slate-100 border border-slate-200 text-slate-700"
                        }`}
                      >
                        Type Signature
                      </button>
                    </div>
                  </div>

                  {/* Draw Canvas or Type Input */}
                  {signatureType === "draw" ? (
                    <div>
                      <div className="relative rounded-xl border border-dashed border-indigo-300 bg-slate-50 overflow-hidden touch-none">
                        <canvas
                          ref={canvasRef}
                          width={550}
                          height={140}
                          onMouseDown={startDrawing}
                          onMouseMove={draw}
                          onMouseUp={stopDrawing}
                          onMouseLeave={stopDrawing}
                          onTouchStart={startDrawing}
                          onTouchMove={draw}
                          onTouchEnd={stopDrawing}
                          className="w-full h-32 cursor-crosshair block"
                        />
                        <span className="absolute bottom-2 right-2 text-[10px] font-mono text-slate-500 pointer-events-none">
                          Sign with mouse, trackpad, or touch
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={clearCanvas}
                        className="text-[11px] font-mono text-indigo-700 hover:text-rose-600 mt-1.5 cursor-pointer font-semibold"
                      >
                        Clear Signature
                      </button>
                    </div>
                  ) : (
                    <div>
                      <input
                        type="text"
                        value={typedSignature}
                        onChange={(e) => {
                          setTypedSignature(e.target.value);
                          setIsSigned(e.target.value.trim().length > 2);
                        }}
                        placeholder="Type full legal name as digital signature..."
                        className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-indigo-300 text-lg font-serif italic text-slate-900 focus:outline-none focus:bg-white focus:border-indigo-500"
                      />
                    </div>
                  )}

                  <div className="flex justify-between items-center pt-3 border-t border-slate-200">
                    <button
                      type="button"
                      onClick={() => setStep(2)}
                      className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-800 text-xs cursor-pointer font-semibold"
                    >
                      ← Back
                    </button>
                    <button
                      type="submit"
                      disabled={submitting || !isSigned}
                      className={`px-6 py-2.5 rounded-xl text-xs font-semibold flex items-center gap-2 transition-all ${
                        isSigned && !submitting
                          ? "btn-primary cursor-pointer"
                          : "bg-slate-100 text-slate-400 border border-slate-200 cursor-not-allowed"
                      }`}
                    >
                      <Sparkles className="w-4 h-4" />
                      <span>
                        {submitting ? "Sending Request..." : "Confirm & Send Request"}
                      </span>
                    </button>
                  </div>
                </div>
              )}
            </form>
          </div>
        ) : (
          /* Confirmation State with Digital Certificate */
          <div className="text-center py-6 space-y-6">
            <div className="w-16 h-16 rounded-full bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-600 mx-auto shadow-sm">
              <CheckCircle2 className="w-8 h-8" />
            </div>

            <div>
              <span className="text-[11px] font-mono text-indigo-700 uppercase tracking-widest font-bold">
                Request Received
              </span>
              <h3 className="text-2xl font-bold text-slate-900 mt-1">
                We&apos;ve Got Your Project Details!
              </h3>
              <p className="text-xs text-slate-600 mt-2 max-w-md mx-auto">
                Thank you, {clientName}. Our team at {company.name} has received your request for{" "}
                <strong className="text-slate-900">{companyName}</strong> and will call you within 12 hours.
              </p>
            </div>

            {/* Certificate Card */}
            <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 text-left font-mono text-xs space-y-2 max-w-md mx-auto">
              <div className="flex justify-between text-slate-500">
                <span>Selected Package:</span>
                <span className="text-slate-900 font-semibold">{selectedPackage}</span>
              </div>
              <div className="flex justify-between text-slate-500">
                <span>Discovery Meeting:</span>
                <span className="text-slate-900 font-medium">
                  {discoveryDate || "To be coordinated"}
                </span>
              </div>
              <div className="flex justify-between text-slate-500">
                <span>Signatory:</span>
                <span className="text-slate-900 font-medium">
                  {clientName} ({companyName})
                </span>
              </div>
              <div className="flex justify-between text-slate-500 pt-2 border-t border-slate-200 text-[11px]">
                <span>Status:</span>
                <span className="text-emerald-700 font-bold">Confirmed — We&apos;ll Call You Soon</span>
              </div>
            </div>

            <div className="pt-2 flex justify-center gap-3">
              <button
                type="button"
                onClick={onClose}
                className="px-6 py-2.5 rounded-xl btn-primary text-xs font-semibold cursor-pointer"
              >
                Close &amp; Return to Website
              </button>
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
}
