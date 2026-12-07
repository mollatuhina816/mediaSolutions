import React from "react";
import { motion } from "framer-motion";
import { TrendingUp, ArrowUpRight, Target, Award } from "lucide-react";
import { proposalData } from "../data/proposalData";

export default function CaseStudies({ caseStudies: dynamicCases, onOpenOnboarding }) {
  const cases =
    dynamicCases && dynamicCases.length > 0 ? dynamicCases : proposalData.caseStudies;

  return (
    <section id="cases" className="py-20 lg:py-24 bg-white border-b border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 border border-indigo-200 text-xs font-semibold text-indigo-700 mb-3">
            CLIENT RESULTS
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
            Real Growth We&apos;ve Delivered.
          </h2>
          <p className="mt-3 text-base text-slate-600">
            See how we helped real businesses get more leads, stronger sales, and better returns on their marketing.
          </p>
        </div>

        {/* Dynamic Case Studies Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-10">
          {cases.map((cs, idx) => (
            <motion.div
              key={cs.id || cs.client || idx}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.4, delay: idx * 0.08 }}
              className="rounded-3xl bg-white border border-slate-200 hover:border-indigo-300 p-6 sm:p-8 flex flex-col justify-between shadow-xs hover:shadow-lg transition-all"
            >
              <div>
                <div className="flex items-center justify-between gap-3 mb-4">
                  <span className="px-3 py-1 rounded-full bg-indigo-50 border border-indigo-200 text-xs font-bold text-indigo-700">
                    {cs.category}
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                    <Target className="w-3.5 h-3.5" />
                    Verified Results
                  </span>
                </div>

                <h3 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
                  {cs.client}
                </h3>
                <p className="mt-2.5 text-sm text-slate-600 leading-relaxed">
                  {cs.description}
                </p>

                {/* Dynamic Metrics Array from Backend / Seed */}
                <div
                  className={`mt-6 grid gap-3 ${
                    (cs.metrics?.length || 0) >= 3 ? "grid-cols-1 sm:grid-cols-3" : "grid-cols-2"
                  }`}
                >
                  {(cs.metrics || []).map((m, mIdx) => (
                    <div
                      key={mIdx}
                      className={`p-4 rounded-2xl border ${
                        m.highlight
                          ? "bg-indigo-50/80 border-indigo-300"
                          : "bg-slate-50 border-slate-200"
                      }`}
                    >
                      <div className="text-[11px] font-mono uppercase text-slate-500 font-semibold">
                        {m.label}
                      </div>
                      <div
                        className={`text-2xl sm:text-3xl font-extrabold font-mono mt-1 ${
                          m.highlight ? "text-indigo-700" : "text-slate-900"
                        }`}
                      >
                        {m.value}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-6 pt-5 border-t border-slate-100 flex items-center justify-between gap-4">
                <span className="text-xs sm:text-sm text-slate-600 font-medium">
                  {cs.summary}
                </span>
                <button
                  type="button"
                  onClick={() => onOpenOnboarding(`Scale Like: ${cs.client}`)}
                  className="p-2.5 rounded-xl bg-indigo-50 hover:bg-indigo-600 text-indigo-700 hover:text-white transition-colors cursor-pointer shrink-0"
                  title="Get results like this"
                >
                  <ArrowUpRight className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Global Performance Banner (Consistent Light Theme) */}
        <div className="rounded-3xl bg-indigo-50/70 border border-indigo-200 p-6 sm:p-8 grid grid-cols-2 lg:grid-cols-4 gap-6 text-center">
          <div>
            <div className="text-2xl sm:text-3xl font-extrabold font-mono text-slate-900">+318%</div>
            <div className="text-xs font-medium text-slate-600 mt-1">More People Reached</div>
          </div>
          <div>
            <div className="text-2xl sm:text-3xl font-extrabold font-mono text-indigo-600">4.2x</div>
            <div className="text-xs font-medium text-slate-600 mt-1">Avg. Return on Ad Spend</div>
          </div>
          <div>
            <div className="text-2xl sm:text-3xl font-extrabold font-mono text-slate-900">41.4k+</div>
            <div className="text-xs font-medium text-slate-600 mt-1">Customer Leads &amp; Orders</div>
          </div>
          <div>
            <div className="text-2xl sm:text-3xl font-extrabold font-mono text-emerald-700">100%</div>
            <div className="text-xs font-medium text-slate-600 mt-1">On-Time Project Delivery</div>
          </div>
        </div>
      </div>
    </section>
  );
}
