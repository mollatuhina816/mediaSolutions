import React, { useState } from "react";
import { Shield, FileText, ChevronDown, CheckCircle2 } from "lucide-react";
import { proposalData } from "../data/proposalData";

const FAQ_ITEMS = [
  {
    q: "Can I combine Website or App Development with Social Media and Video Editing?",
    a: "Yes! Everything is done by our single in-house team, so you can easily bundle your website, mobile app, monthly reels, SEO, and paid ads into one simple plan.",
  },
  {
    q: "How fast will I get my videos after shooting at your Kolkata 4K Studio?",
    a: "Because our studio and video editors work under the same roof, your edited reels and photos are delivered within 48 hours of your shoot — with zero extra studio rental fees.",
  },
  {
    q: "Will I own my website, app code, logo files, and videos?",
    a: "100% yes. Once your project is complete, all website code, app files, logos, and raw/edited videos belong completely to you, backed by a simple written agreement.",
  },
  {
    q: "How do payments and design changes work?",
    a: "For one-time projects, you pay 50% to start and 50% once your project is ready. Monthly plans are billed at the start of each month. Every design and video includes 2 free rounds of changes.",
  },
];

export default function WhyUsAndTerms({ onOpenOnboarding }) {
  const [openFaq, setOpenFaq] = useState(0);

  return (
    <section id="terms" className="py-20 lg:py-24 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
        {/* Commercial Terms & Governance */}
        <div>
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 border border-indigo-200 text-xs font-semibold text-indigo-700 mb-3">
              SIMPLE &amp; FAIR TERMS
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
              Clear Terms. Zero Hidden Charges.
            </h2>
            <p className="mt-3 text-base text-slate-600">
              Everything is explained clearly upfront — payments, free revisions, and full ownership of your work.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {proposalData.commercials.map((term, idx) => (
              <div
                key={idx}
                className="p-6 rounded-2xl bg-slate-50/70 border border-slate-200 hover:border-indigo-300 transition-colors flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-xs font-mono font-bold text-indigo-600">
                      0{idx + 1}.
                    </span>
                    <Shield className="w-4 h-4 text-indigo-600" />
                  </div>
                  <h3 className="text-base font-bold text-slate-900 mb-2">{term.title}</h3>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    {term.details}
                  </p>
                </div>
                <div className="mt-5 pt-3 border-t border-slate-200/70 text-[11px] font-semibold text-emerald-700 flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Written Agreement Included</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Frequently Asked Questions */}
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-8">
            <h3 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
              Frequently Asked Questions
            </h3>
          </div>

          <div className="space-y-3">
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={idx}
                  className="rounded-2xl border border-slate-200 bg-white overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                    className="w-full px-6 py-4 text-left flex items-center justify-between gap-4 cursor-pointer hover:bg-slate-50 transition-colors"
                  >
                    <span className="text-sm sm:text-base font-bold text-slate-900">
                      {item.q}
                    </span>
                    <ChevronDown
                      className={`w-5 h-5 text-slate-500 shrink-0 transition-transform ${
                        isOpen ? "rotate-180 text-indigo-600" : ""
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-6 pb-5 text-sm text-slate-600 leading-relaxed border-t border-slate-100 pt-3">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Kickoff & Formal Onboarding CTA Card */}
        <div className="p-6 sm:p-10 rounded-3xl bg-indigo-50/70 border border-indigo-200 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="space-y-2">
            <span className="text-xs font-mono font-bold uppercase text-indigo-700">
              EASY TO GET STARTED
            </span>
            <h4 className="text-2xl font-extrabold text-slate-900">
              Ready to Start Your Project? Let&apos;s Talk.
            </h4>
            <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-5 text-xs sm:text-sm text-slate-700 pt-1">
              {proposalData.onboardingSteps.map((st, idx) => (
                <span key={idx} className="font-medium">
                  {st}
                </span>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={() => onOpenOnboarding()}
            className="px-6 py-3.5 rounded-xl btn-primary text-sm font-semibold inline-flex items-center gap-2 cursor-pointer shrink-0"
          >
            <FileText className="w-4 h-4" />
            <span>Start My Project</span>
          </button>
        </div>
      </div>
    </section>
  );
}
