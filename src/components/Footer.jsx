import React from "react";
import { Phone, Mail, MapPin, Globe, ArrowUp, ArrowRight, ExternalLink } from "lucide-react";
import { proposalData } from "../data/proposalData";
import logo from "../assets/logo.png";

export default function Footer({
  onOpenOnboarding,
  onNavigateService,
  onNavigateHome,
  onNavigateAbout,
  onNavigateContact,
  onNavigateBlog,
}) {
  const { company } = proposalData;

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer id="contact" className="bg-slate-50 text-slate-600 border-t border-slate-200">
      {/* Final Conversion Banner */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-14 border-b border-slate-200/80">
        <div className="rounded-3xl bg-gradient-to-br from-indigo-50 via-white to-violet-50 border border-indigo-200 p-8 sm:p-12 text-center shadow-sm">
          <span className="inline-flex items-center px-3 py-1 rounded-full bg-indigo-100 text-indigo-700 text-xs font-semibold mb-4">
            READY TO GROW WITH ONE PARTNER?
          </span>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-slate-900 tracking-tight max-w-3xl mx-auto">
            Ready to Grow Your Business Online?
          </h2>
          <p className="mt-4 text-sm sm:text-base text-slate-600 max-w-xl mx-auto">
            Work with one friendly team in Kolkata for Websites, Mobile Apps, Video Editing, Social Media, Google &amp; Meta Ads, and 4K Studio Shoots.
          </p>
          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => onOpenOnboarding()}
              className="px-7 py-3.5 rounded-xl btn-primary font-semibold text-sm inline-flex items-center gap-2 cursor-pointer"
            >
              <span>Start Your Project</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <a
              href={`tel:${company.phoneHref}`}
              className="px-6 py-3.5 rounded-xl bg-white hover:bg-indigo-50 border border-slate-300 hover:border-indigo-300 text-slate-800 hover:text-indigo-700 font-semibold text-sm inline-flex items-center gap-2 transition-colors"
            >
              <Phone className="w-4 h-4 text-indigo-600" />
              <span>Call {company.phone}</span>
            </a>
          </div>
        </div>
      </div>

      {/* Main Footer Grid: Brand + Contact + Services + Embedded Office Map */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 grid grid-cols-1 lg:grid-cols-12 gap-10 border-b border-slate-200/80">
        {/* Brand & Official Contact Details (4 cols) */}
        <div className="lg:col-span-4 space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-white border border-slate-200 p-1.5 flex items-center justify-center shrink-0 shadow-2xs">
              <img
                src={logo}
                alt={company.name}
                className="w-full h-full object-contain"
              />
            </div>
            <div>
              <div className="text-base font-bold text-slate-900">{company.name}</div>
              <div className="text-xs text-slate-500">{company.domain}</div>
            </div>
          </div>

          <p className="text-sm text-slate-600 leading-relaxed">
            Your Kolkata creative &amp; tech team for websites, mobile apps, social media, Google &amp; Meta ads, and our in-house 4K video &amp; photo studio.
          </p>

          <div className="space-y-2.5 pt-2 text-sm">
            <a
              href={`tel:${company.phoneHref}`}
              className="flex items-center gap-2.5 text-slate-800 hover:text-indigo-600 transition-colors font-medium"
            >
              <Phone className="w-4 h-4 text-indigo-600 shrink-0" />
              <span>{company.phone}</span>
            </a>

            <a
              href={`mailto:${company.email}`}
              className="flex items-center gap-2.5 text-slate-800 hover:text-indigo-600 transition-colors font-medium break-all"
            >
              <Mail className="w-4 h-4 text-indigo-600 shrink-0" />
              <span>{company.email}</span>
            </a>

            <a
              href={company.website}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-2.5 text-slate-800 hover:text-indigo-600 transition-colors font-medium"
            >
              <Globe className="w-4 h-4 text-indigo-600 shrink-0" />
              <span>{company.domain}</span>
            </a>

            <a
              href={company.mapUrl}
              target="_blank"
              rel="noreferrer"
              className="flex items-start gap-2.5 text-slate-700 hover:text-indigo-600 transition-colors leading-relaxed"
            >
              <MapPin className="w-4 h-4 text-indigo-600 shrink-0 mt-1" />
              <span>{company.address}</span>
            </a>
          </div>
        </div>

        {/* Services & Navigation Links (4 cols) */}
        <div className="lg:col-span-4 grid grid-cols-2 gap-6">
          <div className="space-y-3">
            <div className="text-xs font-mono font-bold uppercase tracking-wider text-slate-900">
              Core Services
            </div>
            <ul className="space-y-2 text-sm text-slate-600">
              <li><button type="button" onClick={() => onNavigateService?.("video-editing")} className="hover:text-indigo-600 transition-colors cursor-pointer">Video Editing &amp; Reels</button></li>
              <li><button type="button" onClick={() => onNavigateService?.("social-media")} className="hover:text-indigo-600 transition-colors cursor-pointer">Social Media Handling</button></li>
              <li><button type="button" onClick={() => onNavigateService?.("web-development")} className="hover:text-indigo-600 transition-colors cursor-pointer">Website Development</button></li>
              <li><button type="button" onClick={() => onNavigateService?.("app-development")} className="hover:text-indigo-600 transition-colors cursor-pointer">Mobile App Development</button></li>
              <li><button type="button" onClick={() => onNavigateService?.("branding")} className="hover:text-indigo-600 transition-colors cursor-pointer">Branding &amp; Identity</button></li>
              <li><button type="button" onClick={() => onNavigateService?.("seo")} className="hover:text-indigo-600 transition-colors cursor-pointer">SEO &amp; Organic Growth</button></li>
              <li><button type="button" onClick={() => onNavigateService?.("performance-marketing")} className="hover:text-indigo-600 transition-colors cursor-pointer">Performance Ads (PPC)</button></li>
              <li><button type="button" onClick={() => onNavigateService?.("4k-studio")} className="hover:text-indigo-600 transition-colors cursor-pointer">In-House 4K Studio</button></li>
            </ul>
          </div>

          <div className="space-y-3">
            <div className="text-xs font-mono font-bold uppercase tracking-wider text-slate-900">
              Explore
            </div>
            <ul className="space-y-2 text-sm text-slate-600">
              <li><button type="button" onClick={() => onNavigateAbout?.()} className="hover:text-indigo-600 transition-colors cursor-pointer">About Us &amp; Team</button></li>
              <li><button type="button" onClick={() => onNavigateContact?.()} className="hover:text-indigo-600 transition-colors cursor-pointer">Contact Us</button></li>
              <li><button type="button" onClick={() => onNavigateHome?.("portfolio")} className="hover:text-indigo-600 transition-colors cursor-pointer">Client Portfolio</button></li>
              <li><button type="button" onClick={() => onNavigateHome?.("process")} className="hover:text-indigo-600 transition-colors cursor-pointer">5-Step Process</button></li>
              <li><button type="button" onClick={() => onNavigateHome?.("cases")} className="hover:text-indigo-600 transition-colors cursor-pointer">Case Studies</button></li>
              <li><button type="button" onClick={() => onNavigateHome?.("client-say")} className="hover:text-indigo-600 transition-colors cursor-pointer">Client Reviews</button></li>
              <li><button type="button" onClick={() => onNavigateHome?.("packages")} className="hover:text-indigo-600 transition-colors cursor-pointer">Packages</button></li>
              <li><button type="button" onClick={() => onNavigateBlog?.("")} className="hover:text-indigo-600 transition-colors cursor-pointer">Agency Blog</button></li>
            </ul>
          </div>
        </div>

        {/* Interactive Office Location & Google Map Card (4 cols) */}
        <div className="lg:col-span-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="text-xs font-mono font-bold uppercase tracking-wider text-slate-900">
              Visit Our Kolkata Office &amp; Studio
            </div>
            <a
              href={company.mapUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-800"
            >
              <span>Open Map</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>

          <div className="rounded-2xl overflow-hidden border border-slate-200 bg-white shadow-xs">
            <iframe
              title="Aspiring Media Solutions Kolkata Office Location"
              src={company.mapEmbedUrl}
              className="w-full h-44 border-0"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
            <div className="p-3 bg-white border-t border-slate-100 flex items-center justify-between gap-2">
              <span className="text-xs text-slate-600 truncate">
                BB 71, Shantipally, Rajdanga, Kolkata 700107
              </span>
              <a
                href={company.mapUrl}
                target="_blank"
                rel="noreferrer"
                className="px-3 py-1.5 rounded-lg bg-indigo-50 hover:bg-indigo-600 text-indigo-700 hover:text-white text-xs font-semibold transition-colors shrink-0"
              >
                Directions
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Copyright Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
        <div>
          © {new Date().getFullYear()} {company.name} ({company.domain}). All rights reserved.
        </div>
        <button
          type="button"
          onClick={scrollToTop}
          className="inline-flex items-center gap-1.5 text-slate-800 hover:text-indigo-600 font-semibold cursor-pointer transition-colors"
        >
          <span>Back to top</span>
          <ArrowUp className="w-3.5 h-3.5" />
        </button>
      </div>
    </footer>
  );
}
