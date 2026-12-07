import React, { useState } from "react";
import { motion } from "framer-motion";
import { CheckCircle2, Sparkles, ArrowRight, Layers } from "lucide-react";
import { proposalData } from "../data/proposalData";

export default function PackagesSection({ packages: dynamicPackages, onOpenOnboarding }) {
  const [filter, setFilter] = useState("all");

  const activePackages =
    dynamicPackages && dynamicPackages.length > 0 ? dynamicPackages : proposalData.packages;

  const filteredPackages = activePackages.filter((pkg) => {
    const bt = (pkg.billingType || pkg.billing_type || "").toLowerCase();
    const id = (pkg.id || pkg.slug || "").toLowerCase();
    if (filter === "one-time") return bt.includes("one-time");
    if (filter === "monthly") return bt.includes("monthly");
    if (filter === "studio") return id.includes("studio");
    return true;
  });

  return (
    <section id="packages" className="py-20 lg:py-24 bg-white border-b border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-10">
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 border border-indigo-200 text-xs font-semibold text-indigo-700 mb-3">
            PLANS &amp; PACKAGES
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
            Simple Packages Built Around Your Goals.
          </h2>
          <p className="mt-3 text-base text-slate-600">
            Pick a one-time setup, a monthly growth plan, or bundle our Kolkata 4K studio. Every plan can be tailored to your budget.
          </p>

          {/* Filter Pills */}
          <div className="mt-7 flex items-center justify-center gap-2 flex-wrap">
            {[
              { id: "all", label: `All Plans (${activePackages.length})` },
              { id: "one-time", label: "One-Time Projects" },
              { id: "monthly", label: "Monthly Plans" },
              { id: "studio", label: "With 4K Studio" },
            ].map((btn) => (
              <button
                key={btn.id}
                type="button"
                onClick={() => setFilter(btn.id)}
                className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition-all cursor-pointer border ${
                  filter === btn.id
                    ? "bg-indigo-600 text-white border-indigo-600 shadow-sm"
                    : "bg-slate-50 hover:bg-indigo-50 text-slate-700 border-slate-200"
                }`}
              >
                {btn.label}
              </button>
            ))}
          </div>
        </div>

        {/* Responsive Packages Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredPackages.map((pkg, idx) => {
            const isFeatured = Boolean(pkg.highlight);
            const billingType = pkg.billingType || pkg.billing_type || "Custom";
            const priceIndicator = pkg.priceIndicator || pkg.price_indicator || "Customizable Quote";
            const recommendedFor = pkg.recommendedFor || pkg.recommended_for || "";

            return (
              <motion.div
                key={pkg.id || pkg.slug || idx}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.35, delay: (idx % 3) * 0.06 }}
                className={`relative rounded-3xl p-6 sm:p-8 flex flex-col justify-between transition-all ${
                  isFeatured
                    ? "bg-indigo-50/60 border-2 border-indigo-500 shadow-xl shadow-indigo-950/10"
                    : "bg-white border border-slate-200 hover:border-indigo-300 shadow-2xs hover:shadow-lg"
                }`}
              >
                {isFeatured && (
                  <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 px-3.5 py-1 rounded-full btn-primary text-[11px] font-mono font-bold uppercase tracking-wider flex items-center gap-1.5 whitespace-nowrap">
                    <Sparkles className="w-3 h-3" />
                    <span>Most Popular Choice</span>
                  </div>
                )}

                <div>
                  <div className="flex items-center justify-between gap-2 mb-4">
                    <span className="px-3 py-1 rounded-full bg-indigo-100/80 text-indigo-800 text-xs font-bold">
                      {pkg.tag}
                    </span>
                    <span className="text-xs font-mono font-semibold text-slate-600 bg-slate-100 px-2.5 py-1 rounded-full">
                      {billingType}
                    </span>
                  </div>

                  <h3 className="text-2xl font-extrabold text-slate-900">{pkg.name}</h3>
                  <div className="text-xs font-mono font-bold text-indigo-600 mt-1">
                    {priceIndicator}
                  </div>
                  <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                    {recommendedFor}
                  </p>

                  <div className="mt-6 pt-5 border-t border-slate-200/80">
                    <div className="text-[11px] font-mono font-bold uppercase tracking-wider text-slate-500 mb-3">
                      What&apos;s Included
                    </div>
                    <ul className="space-y-2.5">
                      {(pkg.inclusions || []).map((item, i) => (
                        <li
                          key={i}
                          className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700 font-medium"
                        >
                          <CheckCircle2
                            className={`w-4 h-4 shrink-0 mt-0.5 ${
                              isFeatured ? "text-indigo-600" : "text-emerald-600"
                            }`}
                          />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="mt-8 pt-5 border-t border-slate-200/70">
                  <button
                    type="button"
                    onClick={() => onOpenOnboarding(pkg.name)}
                    className={`w-full py-3 px-4 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer ${
                      isFeatured
                        ? "btn-primary"
                        : "bg-indigo-50 hover:bg-indigo-600 text-indigo-700 hover:text-white border border-indigo-200"
                    }`}
                  >
                    <span>Select {pkg.name}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Custom Enterprise Scope Banner */}
        <div className="mt-10 p-6 sm:p-8 rounded-3xl bg-slate-50 border border-slate-200 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex items-start gap-4">
            <div className="w-11 h-11 rounded-2xl bg-indigo-100 text-indigo-700 flex items-center justify-center shrink-0">
              <Layers className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-base sm:text-lg font-bold text-slate-900">
                Want to Mix &amp; Match Services?
              </h4>
              <p className="text-sm text-slate-600 mt-1 max-w-2xl">
                Tell us what you need — whether it&apos;s a website plus monthly reels, or an app plus Google Ads — and we&apos;ll create a custom plan for your budget.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onOpenOnboarding("Custom Business Plan")}
            className="px-6 py-3 rounded-xl btn-primary text-sm font-semibold inline-flex items-center gap-2 cursor-pointer shrink-0"
          >
            <span>Build My Custom Plan</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </section>
  );
}
