import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Camera, Wand2, Zap, ArrowRight, CheckCircle2, Video } from "lucide-react";
import { proposalData } from "../data/proposalData";

const FEATURE_ICONS = {
  Camera,
  Wand2,
  Zap,
};

export default function StudioAddon({ onOpenOnboarding }) {
  const studio = proposalData.studioAddon;
  const [activeSceneIndex, setActiveSceneIndex] = useState(0);
  const currentScene = studio.scenes[activeSceneIndex] || studio.scenes[0];

  return (
    <section
      id="studio"
      className="py-20 lg:py-24 bg-white border-b border-slate-200/80 relative overflow-hidden"
    >
      {/* Subtle Light Indigo Ambient Accent */}
      <div className="absolute top-0 right-0 w-[520px] h-[520px] bg-indigo-50/80 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 border border-indigo-200 text-xs font-mono font-semibold text-indigo-700 mb-3">
              <Video className="w-3.5 h-3.5" />
              <span>{studio.badge} · KOLKATA STUDIO</span>
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
              {studio.title}.{" "}
              <span className="text-indigo-600">Any Profession, One Studio.</span>
            </h2>
            <p className="mt-3 text-base text-slate-600 leading-relaxed">
              {studio.note}
            </p>
          </div>

          <button
            type="button"
            onClick={() => onOpenOnboarding("In-House 4K Studio Shoot")}
            className="self-start md:self-auto px-5 py-3 rounded-xl btn-primary text-sm font-semibold inline-flex items-center gap-2 cursor-pointer shrink-0"
          >
            <span>Book a Studio Shoot</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        {/* Interactive 4K Stage Showcase (Consistent Light Theme Surface) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Main Visual Viewport (8 cols) */}
          <div className="lg:col-span-8 rounded-3xl overflow-hidden border border-slate-200 bg-white shadow-sm flex flex-col justify-between">
            <div className="relative aspect-[16/10] sm:aspect-[16/9] w-full bg-slate-100 overflow-hidden">
              <AnimatePresence mode="wait">
                <motion.img
                  key={currentScene.id}
                  src={currentScene.image}
                  alt={currentScene.headline}
                  initial={{ opacity: 0, scale: 1.03 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.3 }}
                  className="w-full h-full object-cover"
                />
              </AnimatePresence>

              {/* Top Light Pill Badges */}
              <div className="absolute top-4 left-4 right-4 flex items-center justify-between gap-2 flex-wrap">
                <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/95 backdrop-blur-md border border-slate-200 text-xs font-mono font-semibold text-slate-900 shadow-xs">
                  <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse" />
                  <span>4K UHD · {currentScene.profession}</span>
                </div>
                <span className="px-3 py-1.5 rounded-full bg-white/95 backdrop-blur-md border border-emerald-200 text-xs font-mono font-bold text-emerald-700 shadow-xs">
                  48h Rapid Delivery
                </span>
              </div>
            </div>

            {/* Clean Light Caption Bar Below Photo */}
            <div className="p-6 sm:p-7 bg-white border-t border-slate-100 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-xl sm:text-2xl font-bold text-slate-900">
                  {currentScene.headline}
                </h3>
                <span className="px-3 py-1 rounded-lg bg-indigo-50 border border-indigo-200 text-xs font-mono font-semibold text-indigo-700">
                  {currentScene.specs}
                </span>
              </div>
              <p className="text-sm text-slate-600 leading-relaxed">
                {currentScene.tagline}
              </p>
            </div>
          </div>

          {/* Right Scene Switcher Buttons (4 cols) */}
          <div className="lg:col-span-4 flex flex-col justify-between gap-3">
            <div className="space-y-2.5">
              <div className="text-xs font-mono uppercase tracking-wider text-slate-500 font-bold px-1">
                Who Uses Our Studio?
              </div>
              {studio.scenes.map((scene, idx) => {
                const isActive = idx === activeSceneIndex;
                return (
                  <button
                    key={scene.id}
                    type="button"
                    onClick={() => setActiveSceneIndex(idx)}
                    className={`w-full text-left p-4 rounded-2xl border transition-all cursor-pointer ${
                      isActive
                        ? "bg-indigo-600 border-indigo-600 text-white shadow-md shadow-indigo-600/20"
                        : "bg-slate-50/80 border-slate-200 text-slate-800 hover:bg-indigo-50/70 hover:border-indigo-200"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-bold">{scene.profession}</span>
                      <span
                        className={`text-xs font-mono font-semibold ${
                          isActive ? "text-indigo-100" : "text-slate-400"
                        }`}
                      >
                        0{idx + 1}
                      </span>
                    </div>
                    <p
                      className={`text-xs mt-1 line-clamp-2 ${
                        isActive ? "text-indigo-100" : "text-slate-600"
                      }`}
                    >
                      {scene.tagline}
                    </p>
                  </button>
                );
              })}
            </div>

            <div className="p-4 rounded-2xl bg-indigo-50/70 border border-indigo-200/80 text-xs text-slate-700 space-y-2">
              <div className="flex items-center gap-2 font-medium">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>No extra outside studio rental fees</span>
              </div>
              <div className="flex items-center gap-2 font-medium">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Videos edited &amp; ready for your social pages</span>
              </div>
            </div>
          </div>
        </div>

        {/* 3 Studio Value Pillars */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mt-8">
          {studio.features.map((feat, idx) => {
            const Icon = FEATURE_ICONS[feat.icon] || Camera;
            return (
              <div
                key={idx}
                className="p-6 rounded-2xl bg-slate-50/80 border border-slate-200 hover:border-indigo-200 transition-colors space-y-2.5"
              >
                <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-200 text-indigo-600 flex items-center justify-center">
                  <Icon className="w-5 h-5" />
                </div>
                <h4 className="text-base font-bold text-slate-900">{feat.title}</h4>
                <p className="text-sm text-slate-600 leading-relaxed">{feat.description}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
