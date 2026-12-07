import React from "react";
import { motion } from "framer-motion";
import {
  Clock,
  CheckCircle2,
  Layers,
  TrendingUp,
  Video,
  ShieldCheck,
  Sliders,
  ArrowRight,
} from "lucide-react";
import { proposalData } from "../data/proposalData";

const WHY_US_ICONS = [Layers, TrendingUp, Sliders, Video, ShieldCheck];

export default function ProcessTimeline({ onOpenOnboarding }) {
  return (
    <section id="process" className="py-20 lg:py-24 bg-slate-50/70 border-b border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-20">
        {/* PART 1: 5-PHASE DELIVERY PROCESS */}
        <div>
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 border border-indigo-200 text-xs font-semibold text-indigo-700 mb-3">
              HOW WE WORK
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
              How We Work — In 5 Simple Steps.
            </h2>
            <p className="mt-3 text-base text-slate-600">
              No confusing jargon or surprises. You always know what we are building and when it will be ready.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-5">
            {proposalData.deliveryProcess.map((step, idx) => (
              <motion.div
                key={step.phase}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.35, delay: idx * 0.06 }}
                className="rounded-2xl bg-white border border-slate-200 p-6 flex flex-col justify-between shadow-2xs hover:border-indigo-300 hover:shadow-md transition-all"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-4">
                    <span className="w-9 h-9 rounded-xl bg-indigo-600 text-white font-mono text-xs font-bold flex items-center justify-center">
                      0{idx + 1}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[11px] font-mono font-semibold text-indigo-700 bg-indigo-50 px-2.5 py-1 rounded-full">
                      <Clock className="w-3 h-3" />
                      {step.time}
                    </span>
                  </div>

                  <h3 className="text-lg font-bold text-slate-900 mb-2">{step.name}</h3>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    {step.activities}
                  </p>
                </div>

                <div className="mt-5 pt-4 border-t border-slate-100">
                  <div className="text-[10px] font-mono uppercase tracking-wider text-slate-400 font-bold mb-1">
                    What You Get
                  </div>
                  <div className="flex items-start gap-1.5 text-xs font-semibold text-slate-800">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                    <span>{step.milestone}</span>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* PART 2: WHY BRANDS CHOOSE ASPIRING MEDIA */}
        <div id="why-us">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 border border-indigo-200 text-xs font-semibold text-indigo-700 mb-3">
                WHY ASPIRING MEDIA
              </span>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
                Why Businesses Choose Us.
              </h2>
            </div>

            <button
              type="button"
              onClick={() => onOpenOnboarding()}
              className="self-start md:self-auto px-5 py-2.5 rounded-xl btn-primary text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
            >
              <span>Book a Free Call</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {proposalData.whyUs.map((pillar, idx) => {
              const Icon = WHY_US_ICONS[idx % WHY_US_ICONS.length];
              return (
                <div
                  key={pillar.title}
                  className="p-5 rounded-2xl bg-white border border-slate-200 hover:border-indigo-200 shadow-2xs space-y-3"
                >
                  <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="text-base font-bold text-slate-900">{pillar.title}</h3>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    {pillar.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
