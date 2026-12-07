import React, { useState } from "react";
import { motion } from "framer-motion";
import {
  Send,
  CheckCircle2,
  Phone,
  Mail,
  MapPin,
  MessageCircle,
  Clock,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import confetti from "canvas-confetti";
import { proposalData } from "../data/proposalData";
import { apiClient } from "../api/client";

export default function ContactSection({ onOpenOnboarding, onLeadSubmitted }) {
  const { company } = proposalData;
  const [form, setForm] = useState({
    client_name: "",
    company_name: "",
    client_email: "",
    client_phone: "",
    selected_package: "Website & App Development",
    brand_notes: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [submitError, setSubmitError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setSubmitError("");
    try {
      await apiClient.submitOnboarding({
        selected_package: form.selected_package,
        client_name: form.client_name.trim(),
        company_name: form.company_name.trim() || "Website Contact Form",
        client_email: form.client_email.trim(),
        client_phone: form.client_phone.trim(),
        discovery_date: "",
        brand_hex_codes: "",
        brand_notes: form.brand_notes.trim(),
        signature_type: "contact_section",
        signature_data: "Homepage Contact Section",
        source: "contact_section",
        page_path: typeof window !== "undefined" ? window.location.pathname : "/",
      });
      onLeadSubmitted?.();
      try {
        localStorage.setItem("ams_contact_popup_submitted_at_v1", String(Date.now()));
        sessionStorage.setItem("ams_contact_popup_dismissed_v1", "1");
      } catch {
        // ignore storage errors
      }
      setSubmitted(true);
      confetti({
        particleCount: 80,
        spread: 65,
        origin: { y: 0.65 },
        colors: ["#4f46e5", "#7c3aed", "#10b981"],
      });
    } catch (err) {
      setSubmitError(
        err.message || "Could not send your message right now. Please call or WhatsApp us directly."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      id="contact-form"
      className="py-20 lg:py-24 bg-gradient-to-b from-slate-50/80 via-indigo-50/35 to-white border-t border-slate-200/80"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* LEFT 5 COLS: Friendly Direct Contact Info */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.4 }}
            className="lg:col-span-5 space-y-6"
          >
            <div className="space-y-3">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-50 border border-indigo-200 text-xs font-semibold text-indigo-700">
                <Sparkles className="w-3.5 h-3.5" />
                GET IN TOUCH
              </span>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight leading-tight">
                Tell Us About Your Project.
              </h2>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                Have an idea for a website, mobile app, social media page, ads, or 4K studio shoot? Fill out the quick form and our Kolkata team will call you back within 12 hours with a simple plan and price quote.
              </p>
            </div>

            {/* Direct Contact Cards */}
            <div className="space-y-3">
              <a
                href={`tel:${company.phoneHref}`}
                className="flex items-center gap-4 p-4 rounded-2xl bg-white border border-slate-200 hover:border-indigo-300 shadow-2xs transition-all group"
              >
                <div className="w-11 h-11 rounded-xl bg-indigo-50 text-indigo-600 group-hover:bg-indigo-600 group-hover:text-white flex items-center justify-center transition-colors shrink-0">
                  <Phone className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-xs font-semibold text-slate-500">Call Us Directly</div>
                  <div className="text-sm sm:text-base font-bold text-slate-900">
                    {company.phone}
                  </div>
                </div>
              </a>

              <a
                href={`${company.whatsappUrl}?text=${encodeURIComponent(
                  "Hi Aspiring Media Solutions, I'd like to discuss a project."
                )}`}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-4 p-4 rounded-2xl bg-white border border-slate-200 hover:border-emerald-300 shadow-2xs transition-all group"
              >
                <div className="w-11 h-11 rounded-xl bg-emerald-50 text-emerald-600 group-hover:bg-emerald-600 group-hover:text-white flex items-center justify-center transition-colors shrink-0">
                  <MessageCircle className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-xs font-semibold text-slate-500">Quick WhatsApp Chat</div>
                  <div className="text-sm sm:text-base font-bold text-slate-900">
                    Message Us on WhatsApp
                  </div>
                </div>
              </a>

              <a
                href={`mailto:${company.email}`}
                className="flex items-center gap-4 p-4 rounded-2xl bg-white border border-slate-200 hover:border-indigo-300 shadow-2xs transition-all group"
              >
                <div className="w-11 h-11 rounded-xl bg-indigo-50 text-indigo-600 group-hover:bg-indigo-600 group-hover:text-white flex items-center justify-center transition-colors shrink-0">
                  <Mail className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-slate-500">Email Us</div>
                  <div className="text-sm font-bold text-slate-900 truncate">{company.email}</div>
                </div>
              </a>

              <div className="flex items-start gap-4 p-4 rounded-2xl bg-white border border-slate-200 shadow-2xs">
                <div className="w-11 h-11 rounded-xl bg-slate-100 text-indigo-600 flex items-center justify-center shrink-0">
                  <MapPin className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-xs font-semibold text-slate-500">
                    Kolkata Office &amp; 4K Studio
                  </div>
                  <div className="text-xs sm:text-sm font-medium text-slate-700 leading-relaxed mt-0.5">
                    {company.address}
                  </div>
                </div>
              </div>
            </div>
          </motion.div>

          {/* RIGHT 7 COLS: Clean Dedicated Contact & Quote Form */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.45, delay: 0.06 }}
            className="lg:col-span-7"
          >
            <div className="rounded-3xl bg-white border border-slate-200 shadow-[0_24px_60px_-20px_rgba(15,23,42,0.12)] p-6 sm:p-8 lg:p-10">
              {!submitted ? (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="pb-4 border-b border-slate-100">
                    <h3 className="text-xl sm:text-2xl font-extrabold text-slate-900">
                      Request Your Free Quote
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-500 mt-1">
                      Takes less than 30 seconds. No spam, no pressure.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                        Your Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={form.client_name}
                        onChange={(e) => setForm({ ...form, client_name: e.target.value })}
                        placeholder="e.g. Rohan Sharma"
                        className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:bg-white focus:border-indigo-500 transition-colors"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                        Business / Company Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={form.company_name}
                        onChange={(e) => setForm({ ...form, company_name: e.target.value })}
                        placeholder="e.g. Apex Brands"
                        className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:bg-white focus:border-indigo-500 transition-colors"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                        Email Address *
                      </label>
                      <input
                        type="email"
                        required
                        value={form.client_email}
                        onChange={(e) => setForm({ ...form, client_email: e.target.value })}
                        placeholder="you@company.com"
                        className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:bg-white focus:border-indigo-500 transition-colors"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                        Phone / WhatsApp *
                      </label>
                      <input
                        type="tel"
                        required
                        value={form.client_phone}
                        onChange={(e) => setForm({ ...form, client_phone: e.target.value })}
                        placeholder="+91 98XXXXXXXX"
                        className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:bg-white focus:border-indigo-500 transition-colors"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      What Service Do You Need? *
                    </label>
                    <select
                      value={form.selected_package}
                      onChange={(e) => setForm({ ...form, selected_package: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-900 font-medium focus:outline-none focus:bg-white focus:border-indigo-500 transition-colors"
                    >
                      <option value="Website & App Development">Website &amp; Mobile App Development</option>
                      <option value="Video Editing & 4K Studio Shoots">Video Editing &amp; 4K Studio Shoots</option>
                      <option value="Social Media Management">Social Media Handling &amp; Reels</option>
                      <option value="Logo & Brand Identity">Logo &amp; Brand Design</option>
                      <option value="Google SEO & Paid Ads">Google SEO &amp; Paid Ads</option>
                      <option value="Online Reputation & Reviews">Online Reputation &amp; 5-Star Reviews</option>
                      <option value="Complete Business Growth Plan">Multiple Services / Custom Bundle</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Tell Us Briefly What You Want to Achieve (Optional)
                    </label>
                    <textarea
                      rows={3}
                      value={form.brand_notes}
                      onChange={(e) => setForm({ ...form, brand_notes: e.target.value })}
                      placeholder="e.g. We need a new website, 12 monthly Instagram reels, and Google Ads for Kolkata..."
                      className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:bg-white focus:border-indigo-500 transition-colors resize-none"
                    />
                  </div>

                  {submitError && (
                    <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 space-y-1.5">
                      <div className="font-semibold">{submitError}</div>
                      <div className="flex flex-wrap gap-3 text-[11px]">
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

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full py-3.5 px-6 rounded-xl btn-primary text-sm font-bold flex items-center justify-center gap-2 cursor-pointer shadow-md"
                  >
                    <Send className="w-4 h-4" />
                    <span>{submitting ? "Sending Request..." : "Send Message & Get Free Quote"}</span>
                  </button>

                  <div className="pt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                    <span className="flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-indigo-600" />
                      We reply within 12 hours
                    </span>
                    <span className="flex items-center gap-1.5">
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                      100% Private &amp; Safe
                    </span>
                  </div>
                </form>
              ) : (
                <div className="py-10 text-center space-y-4">
                  <div className="w-16 h-16 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center mx-auto">
                    <CheckCircle2 className="w-9 h-9" />
                  </div>
                  <h3 className="text-2xl font-extrabold text-slate-900">
                    Thank You, {form.client_name}!
                  </h3>
                  <p className="text-sm text-slate-600 max-w-md mx-auto">
                    We&apos;ve received your inquiry for{" "}
                    <strong className="text-slate-900">{form.selected_package}</strong>. Our team will reach out within 12 hours.
                  </p>
                  <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
                    <button
                      type="button"
                      onClick={() => onOpenOnboarding?.(form.selected_package)}
                      className="px-5 py-2.5 rounded-xl btn-primary text-xs font-semibold cursor-pointer"
                    >
                      Pick a Call Date Now
                    </button>
                    <button
                      type="button"
                      onClick={() => setSubmitted(false)}
                      className="px-5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold cursor-pointer"
                    >
                      Send Another Message
                    </button>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
