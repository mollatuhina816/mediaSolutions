import React, { useState } from "react";
import { motion } from "framer-motion";
import {
  ChevronRight,
  Phone,
  MessageCircle,
  Mail,
  Clock,
  MapPin,
  Send,
  CheckCircle2,
  ShieldCheck,
  Sparkles,
  ExternalLink,
  HelpCircle,
  ArrowRight,
  Calendar,
} from "lucide-react";
import confetti from "canvas-confetti";
import { proposalData } from "../data/proposalData";
import { apiClient } from "../api/client";

const NEXT_STEPS = [
  {
    step: "01",
    title: "Friendly Call Within 12 Hours",
    desc: "Our team calls or messages you on WhatsApp for a quick 10-minute chat to understand what you need.",
  },
  {
    step: "02",
    title: "Simple Plan & Clear Price Quote",
    desc: "You receive an easy-to-understand plan with exact deliverables, dates, and honest pricing — zero hidden fees.",
  },
  {
    step: "03",
    title: "Fast Kickoff & Weekly Updates",
    desc: "Once you say yes, we start right away and keep you updated every step of the way.",
  },
];

const CONTACT_FAQS = [
  {
    q: "How quickly will your team reply?",
    a: "We usually respond within 2 to 4 business hours, and always within 12 hours. For urgent requests, call or WhatsApp us directly on +91 9051224240.",
  },
  {
    q: "Can I visit your Kolkata office & 4K studio in person?",
    a: "Yes! You are welcome to visit us at BB 71, Shantipally, Naskarhat, Rajdanga, Kolkata 700107 between Monday and Saturday, 10 AM to 7 PM. Just call or message before dropping by so we can keep coffee and the studio ready for you.",
  },
  {
    q: "Do you work with businesses outside Kolkata?",
    a: "Yes, we work with clients across India and abroad for websites, mobile apps, video editing, social media management, SEO, and Google/Meta ads — with smooth online meetings and WhatsApp updates.",
  },
];

export default function ContactPage({
  onNavigateHome,
  onNavigateAbout,
  onOpenOnboarding,
  onLeadSubmitted,
}) {
  const { company } = proposalData;
  const [form, setForm] = useState({
    client_name: "",
    company_name: "",
    client_email: "",
    client_phone: "",
    selected_package: "Website & App Development",
    preferred_contact: "Phone Call",
    budget_range: "Not sure yet — suggest best plan",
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
      const details = [
        `Preferred contact: ${form.preferred_contact}`,
        `Budget: ${form.budget_range}`,
        form.brand_notes.trim() ? `Message: ${form.brand_notes.trim()}` : "",
      ]
        .filter(Boolean)
        .join(" | ");

      await apiClient.submitOnboarding({
        selected_package: form.selected_package,
        client_name: form.client_name.trim(),
        company_name: form.company_name.trim() || "Contact Page Inquiry",
        client_email: form.client_email.trim(),
        client_phone: form.client_phone.trim(),
        discovery_date: "",
        brand_hex_codes: "",
        brand_notes: details,
        signature_type: "contact_page",
        signature_data: "Contact Us Page Form",
        source: "contact_page",
        page_path: "/contact",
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
        particleCount: 85,
        spread: 68,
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

  const resetForm = () => {
    setSubmitted(false);
    setSubmitError("");
    setForm({
      client_name: "",
      company_name: "",
      client_email: "",
      client_phone: "",
      selected_package: "Website & App Development",
      preferred_contact: "Phone Call",
      budget_range: "Not sure yet — suggest best plan",
      brand_notes: "",
    });
  };

  return (
    <div className="bg-white text-slate-900">
      {/* HERO HEADER */}
      <section className="relative pt-28 sm:pt-32 pb-12 lg:pb-16 hero-mesh border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Breadcrumb */}
          <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs font-medium text-slate-500 mb-6">
            <button
              type="button"
              onClick={() => onNavigateHome?.("")}
              className="hover:text-indigo-600 transition-colors cursor-pointer"
            >
              Home
            </button>
            <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
            <span className="text-slate-900 font-semibold">Contact Us</span>
          </nav>

          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="max-w-3xl space-y-4"
          >
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-50 border border-indigo-200 text-xs font-semibold text-indigo-700">
              <Sparkles className="w-3.5 h-3.5" />
              CONTACT ASPIRING MEDIA SOLUTIONS
            </span>
            <h1 className="text-4xl sm:text-5xl font-extrabold text-slate-900 tracking-tight leading-[1.12]">
              Let&apos;s Talk About Your{" "}
              <span className="bg-gradient-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent">
                Next Project.
              </span>
            </h1>
            <p className="text-base sm:text-lg text-slate-600 leading-relaxed">
              Whether you need a new website, mobile app, monthly Instagram reels, Google &amp; Meta ads, or a 4K studio shoot in Kolkata — reach out using whichever option feels easiest for you.
            </p>
          </motion.div>

          {/* 4 DIRECT CONTACT CARDS */}
          <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <a
              href={`tel:${company.phoneHref}`}
              className="p-5 rounded-2xl bg-white border border-slate-200 hover:border-indigo-300 shadow-2xs hover:shadow-md transition-all group flex items-start gap-3.5"
            >
              <div className="w-11 h-11 rounded-xl bg-indigo-50 text-indigo-600 group-hover:bg-indigo-600 group-hover:text-white flex items-center justify-center transition-colors shrink-0">
                <Phone className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <div className="text-xs font-semibold text-slate-500">Call Us Directly</div>
                <div className="text-sm sm:text-base font-extrabold text-slate-900 mt-0.5">
                  {company.phone}
                </div>
                <div className="text-[11px] text-indigo-600 font-semibold mt-1">Tap to call →</div>
              </div>
            </a>

            <a
              href={`${company.whatsappUrl}?text=${encodeURIComponent(
                "Hi Aspiring Media Solutions, I found your Contact page and would like to discuss a project."
              )}`}
              target="_blank"
              rel="noreferrer"
              className="p-5 rounded-2xl bg-white border border-slate-200 hover:border-emerald-300 shadow-2xs hover:shadow-md transition-all group flex items-start gap-3.5"
            >
              <div className="w-11 h-11 rounded-xl bg-emerald-50 text-emerald-600 group-hover:bg-emerald-600 group-hover:text-white flex items-center justify-center transition-colors shrink-0">
                <MessageCircle className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <div className="text-xs font-semibold text-slate-500">WhatsApp Chat</div>
                <div className="text-sm sm:text-base font-extrabold text-slate-900 mt-0.5">
                  Quick Instant Reply
                </div>
                <div className="text-[11px] text-emerald-600 font-semibold mt-1">Start chat →</div>
              </div>
            </a>

            <a
              href={`mailto:${company.email}`}
              className="p-5 rounded-2xl bg-white border border-slate-200 hover:border-indigo-300 shadow-2xs hover:shadow-md transition-all group flex items-start gap-3.5"
            >
              <div className="w-11 h-11 rounded-xl bg-violet-50 text-violet-600 group-hover:bg-violet-600 group-hover:text-white flex items-center justify-center transition-colors shrink-0">
                <Mail className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <div className="text-xs font-semibold text-slate-500">Email Us</div>
                <div className="text-xs sm:text-sm font-extrabold text-slate-900 mt-0.5 break-all">
                  {company.email}
                </div>
                <div className="text-[11px] text-violet-600 font-semibold mt-1">Send email →</div>
              </div>
            </a>

            <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-2xs flex items-start gap-3.5">
              <div className="w-11 h-11 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
                <Clock className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <div className="text-xs font-semibold text-slate-500">Working Hours</div>
                <div className="text-sm font-extrabold text-slate-900 mt-0.5">
                  Mon – Sat
                </div>
                <div className="text-xs text-slate-600 mt-0.5">10:00 AM – 7:00 PM IST</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* MAIN CONTACT FORM + OFFICE MAP & PROCESS */}
      <section className="py-16 lg:py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
            {/* LEFT 7 COLS: Full Contact Form */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className="lg:col-span-7"
            >
              <div className="rounded-3xl bg-white border border-slate-200 shadow-[0_24px_60px_-20px_rgba(15,23,42,0.12)] p-6 sm:p-8 lg:p-10">
                {!submitted ? (
                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="pb-4 border-b border-slate-100">
                      <h2 className="text-2xl font-extrabold text-slate-900">
                        Send Us a Message
                      </h2>
                      <p className="text-xs sm:text-sm text-slate-500 mt-1">
                        Fill out the details below and our Kolkata team will get back to you within 12 hours with a simple plan and quote.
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
                          placeholder="e.g. Ananya Sen"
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
                          placeholder="e.g. Bright Care Clinic"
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
                          Phone / WhatsApp Number *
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

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                          What Do You Need Help With? *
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
                          How Should We Contact You?
                        </label>
                        <select
                          value={form.preferred_contact}
                          onChange={(e) => setForm({ ...form, preferred_contact: e.target.value })}
                          className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-900 font-medium focus:outline-none focus:bg-white focus:border-indigo-500 transition-colors"
                        >
                          <option value="Phone Call">Phone Call</option>
                          <option value="WhatsApp Message">WhatsApp Message</option>
                          <option value="Email">Email</option>
                          <option value="Office Visit in Kolkata">Office Visit in Kolkata</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                        Approximate Budget (Optional)
                      </label>
                      <select
                        value={form.budget_range}
                        onChange={(e) => setForm({ ...form, budget_range: e.target.value })}
                        className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-900 font-medium focus:outline-none focus:bg-white focus:border-indigo-500 transition-colors"
                      >
                        <option value="Not sure yet — suggest best plan">Not sure yet — suggest the best plan</option>
                        <option value="Under ₹25,000">Under ₹25,000</option>
                        <option value="₹25,000 – ₹75,000">₹25,000 – ₹75,000</option>
                        <option value="₹75,000 – ₹2,00,000">₹75,000 – ₹2,00,000</option>
                        <option value="₹2,00,000+">₹2,00,000+</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                        Tell Us About Your Project (Optional)
                      </label>
                      <textarea
                        rows={4}
                        value={form.brand_notes}
                        onChange={(e) => setForm({ ...form, brand_notes: e.target.value })}
                        placeholder="Share your goals, timeline, or any questions you have — in simple words..."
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
                      <span>{submitting ? "Sending Your Message..." : "Send Message & Get Free Quote"}</span>
                    </button>

                    <div className="pt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                      <span className="flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-indigo-600" />
                        We reply within 12 hours
                      </span>
                      <span className="flex items-center gap-1.5">
                        <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                        100% Private — No Spam Calls
                      </span>
                    </div>
                  </form>
                ) : (
                  <div className="py-12 text-center space-y-4">
                    <div className="w-16 h-16 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center mx-auto">
                      <CheckCircle2 className="w-9 h-9" />
                    </div>
                    <h2 className="text-2xl font-extrabold text-slate-900">
                      Message Received, {form.client_name}!
                    </h2>
                    <p className="text-sm text-slate-600 max-w-md mx-auto leading-relaxed">
                      Thank you for reaching out about{" "}
                      <strong className="text-slate-900">{form.selected_package}</strong>. Our team will connect with you via{" "}
                      <strong className="text-slate-900">{form.preferred_contact}</strong> within 12 hours.
                    </p>
                    <div className="pt-3 flex flex-wrap items-center justify-center gap-3">
                      <button
                        type="button"
                        onClick={() => onOpenOnboarding?.(form.selected_package)}
                        className="px-5 py-2.5 rounded-xl btn-primary text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <Calendar className="w-4 h-4" />
                        <span>Pick a Call Date Now</span>
                      </button>
                      <button
                        type="button"
                        onClick={resetForm}
                        className="px-5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold cursor-pointer"
                      >
                        Send Another Message
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </motion.div>

            {/* RIGHT 5 COLS: Office Map + What Happens Next */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.08 }}
              className="lg:col-span-5 space-y-6"
            >
              {/* Kolkata Office & Map */}
              <div className="rounded-3xl bg-slate-50 border border-slate-200 overflow-hidden shadow-2xs">
                <div className="p-5 sm:p-6 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-indigo-700">
                      <MapPin className="w-4 h-4" />
                      Visit Our Kolkata Office &amp; Studio
                    </span>
                    <a
                      href={company.mapUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-800"
                    >
                      <span>Open Map</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                  <p className="text-sm text-slate-700 font-medium leading-relaxed">
                    {company.address}
                  </p>
                </div>

                <iframe
                  title="Aspiring Media Solutions Office Location"
                  src={company.mapEmbedUrl}
                  className="w-full h-56 border-0 border-t border-slate-200"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />

                <div className="p-4 bg-white border-t border-slate-200 flex items-center justify-between gap-3">
                  <span className="text-xs text-slate-500">Rajdanga, Near Acropolis Mall, Kolkata</span>
                  <a
                    href={company.mapUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="px-3.5 py-2 rounded-xl bg-indigo-50 hover:bg-indigo-600 text-indigo-700 hover:text-white text-xs font-semibold transition-colors shrink-0"
                  >
                    Get Directions
                  </a>
                </div>
              </div>

              {/* What Happens Next */}
              <div className="rounded-3xl bg-white border border-slate-200 p-6 space-y-5 shadow-2xs">
                <div>
                  <h3 className="text-lg font-extrabold text-slate-900">
                    What Happens Next?
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Simple, clear, and zero pressure from start to finish.
                  </p>
                </div>

                <div className="space-y-4">
                  {NEXT_STEPS.map((item) => (
                    <div key={item.step} className="flex items-start gap-3.5">
                      <div className="w-8 h-8 rounded-xl bg-indigo-50 border border-indigo-200 text-indigo-700 text-xs font-extrabold flex items-center justify-center shrink-0 mt-0.5">
                        {item.step}
                      </div>
                      <div>
                        <div className="text-sm font-bold text-slate-900">{item.title}</div>
                        <p className="text-xs text-slate-600 leading-relaxed mt-0.5">{item.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="pt-2 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => onNavigateAbout?.()}
                    className="text-xs font-bold text-indigo-600 hover:text-indigo-800 inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <span>Meet the team behind Aspiring Media Solutions</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* QUICK CONTACT FAQS */}
      <section className="py-14 lg:py-18 bg-slate-50/80 border-t border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-8 space-y-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-slate-200 text-xs font-semibold text-indigo-700">
              <HelpCircle className="w-3.5 h-3.5" />
              QUICK ANSWERS
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Common Questions Before Reaching Out
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {CONTACT_FAQS.map((faq) => (
              <div
                key={faq.q}
                className="rounded-2xl bg-white border border-slate-200 p-6 space-y-2.5 shadow-2xs"
              >
                <h3 className="text-sm sm:text-base font-extrabold text-slate-900">{faq.q}</h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{faq.a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
