import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Palette,
  Globe,
  Search,
  Share2,
  TrendingUp,
  ShieldCheck,
  Film,
  Smartphone,
  CheckCircle2,
  ArrowRight,
  Layers,
} from "lucide-react";
import { proposalData } from "../data/proposalData";
import { SERVICES_CATALOG } from "../data/servicesCatalog";

const SERVICE_ICONS = {
  Palette,
  Globe,
  Smartphone,
  Film,
  Share2,
  Search,
  TrendingUp,
  ShieldCheck,
  Camera: Film,
};

export default function ServicesShowcase({
  services: dynamicServices,
  selectedServiceId,
  onSelectService,
  onNavigateService,
  onOpenOnboarding,
}) {
  const allServices =
    dynamicServices && dynamicServices.length > 0 ? dynamicServices : SERVICES_CATALOG;
  const [activeSlug, setActiveSlug] = useState(allServices[0].slug);

  useEffect(() => {
    if (!selectedServiceId) return;
    const match = allServices.find(
      (s) => s.slug === selectedServiceId || s.legacyId === selectedServiceId || s.legacy_id === selectedServiceId
    );
    if (match) setActiveSlug(match.slug);
  }, [selectedServiceId, allServices]);

  const activeService = allServices.find((s) => s.slug === activeSlug) || allServices[0];
  const ActiveIcon = SERVICE_ICONS[activeService.icon] || Layers;

  const handleSelect = (svc) => {
    setActiveSlug(svc.slug);
    onSelectService?.(svc.slug);
  };

  return (
    <section id="services" className="py-20 lg:py-24 bg-slate-50/70 border-b border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Clean Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 border border-indigo-200 text-xs font-semibold text-indigo-700 mb-3">
              OUR SERVICES
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
              Everything Your Business Needs in One Place.
            </h2>
            <p className="mt-3 text-base text-slate-600 leading-relaxed">
              No need to hire separate teams for websites, apps, videos, social media, and ads. Click any service below to see what is included.
            </p>
          </div>

          <button
            type="button"
            onClick={() => onOpenOnboarding("Custom Multi-Service Scope")}
            className="self-start md:self-auto px-5 py-2.5 rounded-xl bg-white hover:bg-indigo-50 border border-slate-300 hover:border-indigo-300 text-sm font-semibold text-slate-800 hover:text-indigo-700 inline-flex items-center gap-2 transition-colors cursor-pointer shadow-2xs"
          >
            <span>Need Multiple Services?</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        {/* Clean Interactive Master-Detail Layout (Zero Scroll-Jacking!) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          {/* Left Service Selector List (5 Columns) */}
          <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2.5">
            {allServices.map((svc) => {
              const Icon = SERVICE_ICONS[svc.icon] || Layers;
              const isActive = svc.slug === activeService.slug;
              return (
                <button
                  key={svc.slug}
                  type="button"
                  onClick={() => handleSelect(svc)}
                  className={`w-full text-left p-4 rounded-2xl border transition-all flex items-center justify-between gap-3 cursor-pointer ${
                    isActive
                      ? "bg-indigo-600 text-white border-indigo-600 shadow-lg shadow-indigo-600/20"
                      : "bg-white hover:bg-indigo-50/50 text-slate-800 border-slate-200 hover:border-indigo-200"
                  }`}
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                        isActive
                          ? "bg-white/20 text-white"
                          : "bg-indigo-50 text-indigo-600 border border-indigo-100"
                      }`}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-sm font-bold truncate">{svc.title}</div>
                      <div
                        className={`text-xs truncate mt-0.5 ${
                          isActive ? "text-indigo-100" : "text-slate-500"
                        }`}
                      >
                        {svc.badge}
                      </div>
                    </div>
                  </div>
                  <ArrowRight
                    className={`w-4 h-4 shrink-0 transition-transform ${
                      isActive ? "text-white translate-x-0.5" : "text-slate-400"
                    }`}
                  />
                </button>
              );
            })}
          </div>

          {/* Right Detailed Service Card (7 Columns) */}
          <div className="lg:col-span-7">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeService.slug}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.25 }}
                className="rounded-3xl bg-white border border-slate-200 shadow-sm overflow-hidden"
              >
                {/* Visual Header Banner */}
                <div className="relative h-56 sm:h-64 w-full bg-slate-900 overflow-hidden">
                  <img
                    src={activeService.image}
                    alt={activeService.title}
                    className="w-full h-full object-cover opacity-80"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/35 to-transparent" />

                  <div className="absolute top-4 left-4 flex items-center gap-2">
                    <span className="px-3 py-1 rounded-full bg-indigo-600 text-white text-xs font-semibold shadow-sm">
                      {activeService.number} · {activeService.badge}
                    </span>
                  </div>

                  <div className="absolute bottom-5 left-6 right-6 text-white">
                    <div className="flex items-center gap-2.5 mb-1.5">
                      <ActiveIcon className="w-5 h-5 text-indigo-300" />
                      <h3 className="text-2xl sm:text-3xl font-bold tracking-tight">
                        {activeService.title}
                      </h3>
                    </div>
                    <p className="text-sm text-slate-200 max-w-xl">
                      {activeService.shortDesc}
                    </p>
                  </div>
                </div>

                {/* Deliverables & Strategic Benefit Body */}
                <div className="p-6 sm:p-8 space-y-6">
                  <div>
                    <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-indigo-600 mb-3">
                      What You Get
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {activeService.deliverables.map((item, idx) => (
                        <div
                          key={idx}
                          className="flex items-start gap-2.5 p-3 rounded-xl bg-slate-50 border border-slate-200/80 text-xs sm:text-sm text-slate-800 font-medium"
                        >
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                          <span>{item}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Business Outcome Highlight */}
                  <div className="p-4 rounded-2xl bg-indigo-50/70 border border-indigo-200/70">
                    <div className="text-xs font-mono font-bold uppercase text-indigo-700 mb-1">
                      How This Helps Your Business
                    </div>
                    <p className="text-sm text-slate-700 leading-relaxed">
                      {activeService.benefits || activeService.approach || activeService.placement}
                    </p>
                    {activeService.typicalKPIs && (
                      <p className="text-xs font-semibold text-emerald-700 mt-2">
                        Target KPIs: {activeService.typicalKPIs}
                      </p>
                    )}
                  </div>

                  {/* Tags & Action Bar */}
                  <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t border-slate-100">
                    <div className="flex flex-wrap gap-2">
                      {(activeService.tags || []).map((tag, i) => (
                        <span
                          key={i}
                          className="px-3 py-1 rounded-full bg-slate-100 text-slate-700 text-xs font-semibold"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                      {onNavigateService && (
                        <button
                          type="button"
                          onClick={() => onNavigateService(activeService.slug)}
                          className="px-4 py-3 rounded-xl bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 text-indigo-800 text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          <span>See Full Details</span>
                          <ArrowRight className="w-4 h-4" />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => onOpenOnboarding(activeService.title)}
                        className="px-5 py-3 rounded-xl btn-primary text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
                      >
                        <span>Get Quote</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
