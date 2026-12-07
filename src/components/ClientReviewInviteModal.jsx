import React, { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import {
  Star,
  Sparkles,
  CheckCircle2,
  Building2,
  ArrowRight,
  ShieldCheck,
  Upload,
  Image as ImageIcon,
  AlertCircle,
  Trash2,
  Wand2,
  Quote,
  TrendingUp,
} from "lucide-react";
import confetti from "canvas-confetti";
import { apiClient } from "../api/client";
import logo from "../assets/logo.png";

const MAX_PHOTO_BYTES = 30 * 1024; // 30 KB strictly enforced
const ALLOWED_MIME_TYPES = ["image/jpeg", "image/jpg", "image/png"];

function estimateBase64Bytes(dataUrl) {
  const base64 = dataUrl.split(",")[1] || "";
  return Math.floor((base64.length * 3) / 4);
}

// Helper to compress a JPG/PNG image cleanly under 30 KB using an offscreen canvas
export function compressImageTo30KB(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Could not read image file."));
    reader.onload = (ev) => {
      const img = new Image();
      img.onerror = () => reject(new Error("Invalid image file."));
      img.onload = () => {
        const canvas = document.createElement("canvas");
        const ctx = canvas.getContext("2d");

        let maxDim = 320;
        let quality = 0.82;
        let dataUrl = "";
        let byteSize = Infinity;

        for (let attempt = 0; attempt < 12; attempt++) {
          const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
          const w = Math.max(64, Math.round(img.width * scale));
          const h = Math.max(64, Math.round(img.height * scale));
          canvas.width = w;
          canvas.height = h;
          ctx.fillStyle = "#ffffff";
          ctx.fillRect(0, 0, w, h);
          ctx.drawImage(img, 0, 0, w, h);

          dataUrl = canvas.toDataURL("image/jpeg", quality);
          byteSize = estimateBase64Bytes(dataUrl);
          if (byteSize <= MAX_PHOTO_BYTES) break;

          if (quality > 0.35) {
            quality -= 0.12;
          } else {
            maxDim = Math.round(maxDim * 0.78);
            quality = 0.72;
          }
        }

        if (byteSize > MAX_PHOTO_BYTES) {
          reject(new Error("Could not compress photo under 30 KB. Please choose a smaller image."));
        } else {
          resolve({
            dataUrl,
            sizeBytes: byteSize,
            format: "JPG",
          });
        }
      };
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
  });
}

export default function ClientReviewInviteModal({
  isOpen,
  onClose,
  prefillData = {},
  onReviewPublished,
}) {
  const fileInputRef = useRef(null);

  const [form, setForm] = useState({
    name: prefillData.clientName || "",
    role: prefillData.role || "",
    company: prefillData.company || "",
    avatar: "",
    category: prefillData.category || "Video & Studio",
    service: prefillData.service || "Video Editing & Social Media Handling",
    rating: 5,
    comment: "",
    metrics: prefillData.metrics || "",
  });

  const [photoMeta, setPhotoMeta] = useState(null); // { name, sizeKB, format }
  const [photoError, setPhotoError] = useState("");
  const [oversizedFile, setOversizedFile] = useState(null);
  const [compressing, setCompressing] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [wasAutoApproved, setWasAutoApproved] = useState(true);

  useEffect(() => {
    if (prefillData) {
      setForm((prev) => ({
        ...prev,
        name: prefillData.clientName || prev.name,
        company: prefillData.company || prev.company,
        category: prefillData.category || prev.category,
        service: prefillData.service || prev.service,
        metrics: prefillData.metrics || prev.metrics,
      }));
    }
  }, [prefillData]);

  if (!isOpen) return null;

  const handlePhotoSelect = (e) => {
    const file = e.target.files?.[0];
    setPhotoError("");
    setOversizedFile(null);

    if (!file) return;

    const ext = file.name.split(".").pop()?.toLowerCase() || "";
    const isValidType =
      ALLOWED_MIME_TYPES.includes(file.type.toLowerCase()) ||
      ["jpg", "jpeg", "png"].includes(ext);

    if (!isValidType) {
      setPhotoError("Only JPG or PNG photo formats are supported.");
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }

    if (file.size > MAX_PHOTO_BYTES) {
      const sizeKB = (file.size / 1024).toFixed(1);
      setOversizedFile(file);
      setPhotoError(
        `Selected photo is ${sizeKB} KB. Maximum allowed size is 30 KB (JPG or PNG).`
      );
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }

    const reader = new FileReader();
    reader.onload = (ev) => {
      const dataUrl = ev.target.result;
      setForm((prev) => ({ ...prev, avatar: dataUrl }));
      setPhotoMeta({
        name: file.name,
        sizeKB: (file.size / 1024).toFixed(1),
        format: ext === "png" || file.type === "image/png" ? "PNG" : "JPG",
      });
    };
    reader.readAsDataURL(file);
  };

  const handleAutoCompress = async () => {
    if (!oversizedFile) return;
    setCompressing(true);
    setPhotoError("");
    try {
      const result = await compressImageTo30KB(oversizedFile);
      setForm((prev) => ({ ...prev, avatar: result.dataUrl }));
      setPhotoMeta({
        name: oversizedFile.name.replace(/\.[^.]+$/, ".jpg"),
        sizeKB: (result.sizeBytes / 1024).toFixed(1),
        format: result.format,
      });
      setOversizedFile(null);
    } catch (err) {
      setPhotoError(err.message);
    } finally {
      setCompressing(false);
    }
  };

  const handleRemovePhoto = () => {
    setForm((prev) => ({ ...prev, avatar: "" }));
    setPhotoMeta(null);
    setPhotoError("");
    setOversizedFile(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError("");
    if (photoError) {
      setSubmitError("Please fix the photo upload (JPG or PNG, max 30 KB) before publishing.");
      return;
    }
    setSubmitting(true);
    try {
      const saved = await apiClient.submitClientReviewPublic({
        ...form,
        role: form.role.trim() || "Client Partner",
        metrics: form.metrics.trim() || "100% Verified Client Outcome",
        avatar:
          form.avatar ||
          "https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=400&auto=format&fit=crop",
        highlight: form.service,
        invite_code: prefillData?.code || "",
      });
      setWasAutoApproved(saved?.approved !== false);
      await onReviewPublished?.();
      setSubmitted(true);
      confetti({
        particleCount: 120,
        spread: 75,
        origin: { y: 0.6 },
        colors: ["#4f46e5", "#7c3aed", "#10b981", "#f59e0b"],
      });
    } catch (err) {
      setSubmitError(err.message || "Could not submit review. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleViewLiveReview = () => {
    if (window.history.pushState) {
      window.history.pushState({}, "", "/");
    }
    onClose();
    setTimeout(() => {
      document.getElementById("client-say")?.scrollIntoView({ behavior: "smooth" });
    }, 200);
  };

  const previewAvatar =
    form.avatar ||
    "https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=400&auto=format&fit=crop";

  return (
    <div className="min-h-screen w-full bg-slate-50 text-slate-900 flex flex-col font-sans">
      {/* FULL-SCREEN TOP NAVIGATION BAR */}
      <header className="w-full h-18 px-6 lg:px-12 bg-white border-b border-purple-200/80 flex items-center justify-between sticky top-0 z-30 shadow-2xs">
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-2xl bg-purple-50 border border-purple-200 p-1.5 flex items-center justify-center">
            <img src={logo} alt="Aspiring Media Solutions" className="w-full h-full object-contain" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base sm:text-lg font-bold text-[#120b22] tracking-tight">
                Aspiring Media Solutions
              </h1>
              <span className="hidden sm:inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-purple-100 border border-purple-200 text-purple-900 font-mono text-[10px] font-bold">
                <ShieldCheck className="w-3 h-3 text-purple-700" />
                <span>Verified Client Review</span>
              </span>
            </div>
            <p className="text-xs text-purple-700 hidden sm:block">
              Your feedback goes live on our official client wall
            </p>
          </div>
        </div>

        <button
          onClick={handleViewLiveReview}
          className="px-4 py-2 rounded-xl bg-purple-50 hover:bg-purple-100 border border-purple-200 text-xs font-semibold text-purple-900 transition-colors cursor-pointer"
        >
          Visit Main Website →
        </button>
      </header>

      {/* FULL-SCREEN BODY */}
      {!submitted ? (
        <main className="flex-1 w-full grid grid-cols-1 lg:grid-cols-12">
          {/* LEFT FULL-HEIGHT PANEL: WELCOME + LIVE REVIEW CARD PREVIEW (LIGHT THEME) */}
          <section className="lg:col-span-5 bg-gradient-to-br from-indigo-50 via-slate-50 to-violet-50/70 text-slate-900 border-b lg:border-b-0 lg:border-r border-slate-200 p-8 sm:p-12 lg:p-14 flex flex-col justify-between relative overflow-hidden">
            <div className="relative z-10 space-y-6">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-indigo-200 text-xs font-mono font-bold text-indigo-700 shadow-2xs">
                <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
                <span>CLIENT PARTNER FEEDBACK</span>
              </div>

              <h2 className="text-3xl sm:text-4xl font-sans-tight font-extrabold text-slate-900 leading-tight">
                {prefillData.clientName
                  ? `Hi ${prefillData.clientName}, thank you for working with us.`
                  : "We'd love to hear your feedback!"}
              </h2>

              <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-lg">
                Share a quick review about your experience with our team. Once submitted, your verified card appears directly in the{" "}
                <strong className="text-slate-900">"What Our Clients Say"</strong> showcase on our website.
              </p>

              {/* LIVE CARD PREVIEW */}
              <div className="pt-4 space-y-2.5">
                <div className="text-[11px] font-mono uppercase tracking-wider text-indigo-700 font-bold">
                  Live Preview — How Your Review Will Appear
                </div>

                <div className="rounded-3xl bg-white text-slate-900 p-6 shadow-lg border border-slate-200 space-y-4">
                  <div className="flex items-center gap-3.5">
                    <div className="relative shrink-0">
                      <img
                        src={previewAvatar}
                        alt="Preview Avatar"
                        className="w-14 h-14 rounded-full object-cover border-2 border-indigo-200 shadow-xs"
                      />
                      <span className="absolute bottom-0 right-0 w-3.5 h-3.5 rounded-full bg-emerald-500 border-2 border-white" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <h4 className="text-sm font-bold text-slate-900 truncate">
                          {form.name || "Your Full Name"}
                        </h4>
                        <ShieldCheck className="w-4 h-4 text-indigo-600 shrink-0" />
                      </div>
                      <p className="text-xs text-slate-600 truncate">
                        {form.role || "Founder / Director"}
                      </p>
                      <p className="text-[11px] font-mono text-indigo-700 flex items-center gap-1 truncate">
                        <Building2 className="w-3 h-3 text-indigo-500 shrink-0" />
                        <span>{form.company || "Your Company Name"}</span>
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1">
                      {[...Array(form.rating)].map((_, i) => (
                        <Star key={i} className="w-4 h-4 text-amber-400 fill-amber-400" />
                      ))}
                    </div>
                    <span className="text-[10px] font-mono px-2.5 py-0.5 rounded-full bg-indigo-50 border border-indigo-200 text-indigo-700 font-bold truncate max-w-[60%]">
                      {form.service || "Agency Service"}
                    </span>
                  </div>

                  <div className="relative">
                    <Quote className="w-5 h-5 text-indigo-100 absolute -top-1 -left-1" />
                    <p className="text-xs sm:text-sm text-slate-700 leading-relaxed pl-4 line-clamp-4">
                      "{form.comment || "Your testimonial about our video editing, social media handling, or web development will appear right here..."}"
                    </p>
                  </div>

                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] font-mono">
                    <span className="text-emerald-700 font-bold flex items-center gap-1 truncate">
                      <TrendingUp className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      <span>{form.metrics || "100% Verified Client Outcome"}</span>
                    </span>
                    <span className="text-indigo-700 font-semibold shrink-0">Verified ✓</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="relative z-10 pt-8 mt-8 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500 font-mono">
              <span>Takes less than 60 seconds</span>
              <span>JPG / PNG Photo ≤ 30 KB</span>
            </div>
          </section>

          {/* RIGHT FULL-HEIGHT PANEL: SPACIOUS REVIEW SUBMISSION FORM */}
          <section className="lg:col-span-7 bg-white p-6 sm:p-10 lg:p-14 flex items-center justify-center">
            <form onSubmit={handleSubmit} className="w-full max-w-2xl space-y-6">
              <div>
                <span className="text-xs font-mono uppercase tracking-wider text-purple-700 font-bold">
                  SUBMIT YOUR VERIFIED REVIEW
                </span>
                <h3 className="text-2xl sm:text-3xl font-bold text-[#120b22] mt-1">
                  Tell us how we did
                </h3>
              </div>

              {/* 1. STAR RATING */}
              <div className="p-5 rounded-2xl bg-purple-50/70 border border-purple-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <div className="text-xs font-mono uppercase text-purple-900 font-bold">
                    1. Your Rating *
                  </div>
                  <div className="text-xs text-purple-700 mt-0.5">
                    Tap a star to rate your overall experience
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setForm({ ...form, rating: star })}
                      className="p-2 rounded-xl bg-white border border-purple-200 hover:scale-110 transition-transform cursor-pointer shadow-2xs"
                    >
                      <Star
                        className={`w-6 h-6 ${
                          star <= form.rating
                            ? "text-amber-400 fill-amber-400"
                            : "text-purple-200"
                        }`}
                      />
                    </button>
                  ))}
                  <span className="ml-2 text-base font-mono font-bold text-purple-950">
                    {form.rating}.0 / 5.0
                  </span>
                </div>
              </div>

              {/* 2. CLIENT PHOTO UPLOAD (JPG OR PNG ONLY, MAX 30 KB) */}
              <div className="p-5 rounded-2xl bg-purple-50/50 border border-purple-200 space-y-3">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <div>
                    <label className="block text-xs font-mono uppercase text-purple-900 font-bold">
                      2. Your Photo (JPG or PNG · Max 30 KB)
                    </label>
                    <p className="text-xs text-purple-700 mt-0.5">
                      Upload a small headshot in <strong>.jpg</strong> or <strong>.png</strong> format (up to <strong>30 KB</strong>).
                    </p>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-purple-100 border border-purple-200 text-[11px] font-mono font-bold text-purple-900">
                    JPG / PNG · ≤ 30 KB
                  </span>
                </div>

                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
                  {/* Photo Preview Circle */}
                  <div className="w-16 h-16 rounded-2xl bg-white border-2 border-dashed border-purple-300 flex items-center justify-center overflow-hidden shrink-0">
                    {form.avatar ? (
                      <img
                        src={form.avatar}
                        alt="Uploaded Client"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <ImageIcon className="w-6 h-6 text-purple-400" />
                    )}
                  </div>

                  {/* Upload Controls */}
                  <div className="flex-1 space-y-2">
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept=".jpg,.jpeg,.png,image/jpeg,image/png"
                      onChange={handlePhotoSelect}
                      className="hidden"
                      id="client-review-photo-upload"
                    />

                    <div className="flex items-center gap-2.5 flex-wrap">
                      <label
                        htmlFor="client-review-photo-upload"
                        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white hover:bg-purple-100 border border-purple-300 text-xs font-semibold text-purple-950 cursor-pointer shadow-2xs transition-colors"
                      >
                        <Upload className="w-4 h-4 text-purple-700" />
                        <span>{form.avatar ? "Change Photo (JPG / PNG)" : "Choose Photo (JPG / PNG)"}</span>
                      </label>

                      {form.avatar && (
                        <button
                          type="button"
                          onClick={handleRemovePhoto}
                          className="inline-flex items-center gap-1 px-3 py-2.5 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-xs font-semibold text-rose-700 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Remove</span>
                        </button>
                      )}
                    </div>

                    {photoMeta && (
                      <div className="inline-flex items-center gap-1.5 text-xs font-mono text-emerald-700 font-bold">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                        <span>
                          {photoMeta.name} · {photoMeta.format} · {photoMeta.sizeKB} KB (Under 30 KB limit ✓)
                        </span>
                      </div>
                    )}

                    {photoError && (
                      <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800 space-y-2">
                        <div className="flex items-start gap-2 font-semibold">
                          <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                          <span>{photoError}</span>
                        </div>
                        {oversizedFile && (
                          <button
                            type="button"
                            disabled={compressing}
                            onClick={handleAutoCompress}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-purple-600 hover:bg-purple-700 text-white text-xs font-semibold cursor-pointer shadow-xs"
                          >
                            <Wand2 className="w-3.5 h-3.5" />
                            <span>
                              {compressing
                                ? "Compressing under 30 KB..."
                                : "Auto-Compress Photo to ≤ 30 KB (JPG)"}
                            </span>
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* 3. CLIENT INFO */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-mono text-purple-900 font-bold mb-1.5">
                    3. Your Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="e.g. Rahul Mehta"
                    className="w-full px-4 py-3 rounded-xl bg-purple-50/60 border border-purple-200 text-sm text-[#120b22] focus:outline-none focus:border-purple-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-mono text-purple-900 font-bold mb-1.5">
                    4. Company / Brand *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.company}
                    onChange={(e) => setForm({ ...form, company: e.target.value })}
                    placeholder="e.g. Zenith Studio"
                    className="w-full px-4 py-3 rounded-xl bg-purple-50/60 border border-purple-200 text-sm text-[#120b22] focus:outline-none focus:border-purple-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-mono text-purple-900 font-bold mb-1.5">
                    5. Your Role / Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.role}
                    onChange={(e) => setForm({ ...form, role: e.target.value })}
                    placeholder="e.g. Founder & CEO"
                    className="w-full px-4 py-3 rounded-xl bg-purple-50/60 border border-purple-200 text-sm text-[#120b22] focus:outline-none focus:border-purple-500"
                  />
                </div>
              </div>

              {/* 4. SERVICE & OUTCOME */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-mono text-purple-900 font-bold mb-1.5">
                    6. Service We Delivered *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.service}
                    onChange={(e) => {
                      const svc = e.target.value;
                      let cat = "Video & Studio";
                      if (svc.toLowerCase().includes("web") || svc.toLowerCase().includes("app")) {
                        cat = "App Development";
                      } else if (svc.toLowerCase().includes("brand")) {
                        cat = "Branding";
                      } else if (svc.toLowerCase().includes("seo") || svc.toLowerCase().includes("social")) {
                        cat = "SEO & Performance";
                      }
                      setForm({ ...form, service: svc, category: cat });
                    }}
                    placeholder="e.g. Video Editing & Social Media Handling"
                    className="w-full px-4 py-3 rounded-xl bg-purple-50/60 border border-purple-200 text-sm text-[#120b22] focus:outline-none focus:border-purple-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-mono text-purple-900 font-bold mb-1.5">
                    7. Best Result Achieved (Optional)
                  </label>
                  <input
                    type="text"
                    value={form.metrics}
                    onChange={(e) => setForm({ ...form, metrics: e.target.value })}
                    placeholder="e.g. 5x Reel Views / +180% Leads"
                    className="w-full px-4 py-3 rounded-xl bg-purple-50/60 border border-purple-200 text-sm text-[#120b22] focus:outline-none focus:border-purple-500"
                  />
                </div>
              </div>

              {/* 5. TESTIMONIAL QUOTE */}
              <div>
                <label className="block text-xs font-mono text-purple-900 font-bold mb-1.5">
                  8. Your Review *
                </label>
                <textarea
                  rows={4}
                  required
                  value={form.comment}
                  onChange={(e) => setForm({ ...form, comment: e.target.value })}
                  placeholder="Write a few lines about working with Aspiring Media Solutions..."
                  className="w-full px-4 py-3 rounded-2xl bg-purple-50/60 border border-purple-200 text-sm text-[#120b22] leading-relaxed focus:outline-none focus:border-purple-500"
                />
              </div>

              {submitError && (
                <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-800 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                  <span>{submitError}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-4 px-6 rounded-2xl btn-pastel-purple font-bold text-sm sm:text-base flex items-center justify-center gap-2 cursor-pointer shadow-lg hover:scale-[1.01] transition-transform"
              >
                <Sparkles className="w-5 h-5" />
                <span>{submitting ? "Publishing Your Review..." : "Publish My Review Live"}</span>
              </button>
            </form>
          </section>
        </main>
      ) : (
        /* FULL-SCREEN CONFIRMATION STATE */
        <main className="flex-1 w-full flex items-center justify-center p-6 sm:p-12">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="max-w-xl w-full text-center bg-white border-2 border-purple-200 rounded-3xl p-10 sm:p-14 shadow-2xl space-y-6"
          >
            <div className="w-20 h-20 rounded-full bg-emerald-100 border-2 border-emerald-300 text-emerald-600 flex items-center justify-center mx-auto shadow-sm">
              <CheckCircle2 className="w-11 h-11" />
            </div>

            <div className="space-y-2">
              <span className="px-3.5 py-1 rounded-full bg-emerald-100 text-emerald-800 font-mono text-xs font-bold">
                {wasAutoApproved
                  ? "PUBLISHED ON ASPIRING MEDIA SOLUTIONS"
                  : "RECEIVED FOR VERIFICATION"}
              </span>
              <h2 className="text-3xl sm:text-4xl font-bold text-slate-900">
                Thank You, {form.name}!
              </h2>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                {wasAutoApproved ? (
                  <>
                    Your review for <strong className="text-slate-900">{form.company}</strong> is now live in the{" "}
                    <strong>&ldquo;What Our Clients Say&rdquo;</strong> section on our website.
                  </>
                ) : (
                  <>
                    Your review for <strong className="text-slate-900">{form.company}</strong> has been received and will appear live in{" "}
                    <strong>&ldquo;What Our Clients Say&rdquo;</strong> once verified by our team.
                  </>
                )}
              </p>
            </div>

            <div className="pt-2">
              <button
                onClick={handleViewLiveReview}
                className="px-8 py-4 rounded-2xl btn-pastel-purple font-bold text-sm inline-flex items-center gap-2 cursor-pointer shadow-lg"
              >
                <span>See Your Review Live on Website</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        </main>
      )}
    </div>
  );
}
