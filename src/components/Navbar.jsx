import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowRight,
  Menu,
  X,
  Phone,
  ChevronDown,
  Palette,
  Globe,
  Smartphone,
  Film,
  Share2,
  Search,
  TrendingUp,
  ShieldCheck,
  Camera,
  Layers,
} from "lucide-react";
import { proposalData } from "../data/proposalData";
import { SERVICES_CATALOG } from "../data/servicesCatalog";
import logo from "../assets/logo.png";

const SERVICE_ICON_MAP = {
  Palette,
  Globe,
  Smartphone,
  Film,
  Share2,
  Search,
  TrendingUp,
  ShieldCheck,
  Camera,
  Layers,
};

export default function Navbar({
  services = SERVICES_CATALOG,
  activeServiceSlug = "",
  isHomePage = false,
  isAboutPage = false,
  isContactPage = false,
  isBlogPage = false,
  onNavigateHome,
  onNavigateAbout,
  onNavigateContact,
  onNavigateService,
  onNavigateBlog,
  onOpenOnboarding,
}) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [servicesDropdownOpen, setServicesDropdownOpen] = useState(false);
  const [mobileServicesExpanded, setMobileServicesExpanded] = useState(false);
  const dropdownRef = useRef(null);

  const serviceList = services && services.length > 0 ? services : SERVICES_CATALOG;

  const navLinks = [
    { name: "About Us", page: "about" },
    { name: "4K Studio", sectionId: "studio" },
    { name: "Portfolio", sectionId: "portfolio" },
    { name: "Reviews", sectionId: "client-say" },
    { name: "Packages", sectionId: "packages" },
    { name: "Blog", page: "blog" },
    { name: "Contact Us", page: "contact" },
  ];

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 16);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Close Services dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setServicesDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleNavClick = (link) => {
    setMobileMenuOpen(false);
    setServicesDropdownOpen(false);
    if (link.page === "home") {
      if (onNavigateHome) {
        onNavigateHome("");
      } else {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
      return;
    }
    if (link.page === "about") {
      onNavigateAbout?.();
      return;
    }
    if (link.page === "contact") {
      onNavigateContact?.();
      return;
    }
    if (link.page === "blog") {
      onNavigateBlog?.("");
      return;
    }
    if (onNavigateHome) {
      onNavigateHome(link.sectionId);
    } else if (link.sectionId) {
      document.getElementById(link.sectionId)?.scrollIntoView({ behavior: "smooth" });
    }
  };

  const handleOpenServicePage = (slug) => {
    setServicesDropdownOpen(false);
    setMobileMenuOpen(false);
    setMobileServicesExpanded(false);
    onNavigateService?.(slug);
  };

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled
          ? "bg-white/95 backdrop-blur-lg border-b border-slate-200/80 shadow-sm py-3"
          : "bg-white/85 backdrop-blur-md border-b border-slate-100 py-3.5"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-2 xl:gap-4">
        {/* Brand Logo & Wordmark */}
        <button
          type="button"
          onClick={() => handleNavClick({ sectionId: "" })}
          className="flex items-center gap-3 shrink-0 group cursor-pointer text-left"
        >
          <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-xl bg-white border border-slate-200 shadow-2xs p-1.5 flex items-center justify-center group-hover:border-indigo-300 transition-colors">
            <img
              src={logo}
              alt={proposalData.company.name}
              className="w-full h-full object-contain"
            />
          </div>
          <div className="flex flex-col">
            <span className="text-sm sm:text-base font-bold text-slate-900 leading-tight tracking-tight">
              Aspiring Media
            </span>
            <span className="text-[11px] font-medium text-slate-500 leading-tight">
              Web, Apps, Media &amp; 4K Studio
            </span>
          </div>
        </button>

        {/* Clean Desktop Navigation Links with Services Dropdown */}
        <nav className="hidden lg:flex items-center gap-0.5 xl:gap-1" aria-label="Main navigation">
          <button
            type="button"
            onClick={() => handleNavClick({ page: "home" })}
            aria-current={isHomePage ? "page" : undefined}
            className={`px-2 xl:px-2.5 py-2 rounded-lg text-sm transition-colors whitespace-nowrap cursor-pointer ${
              isHomePage
                ? "text-indigo-700 bg-indigo-50 font-semibold"
                : "font-medium text-slate-600 hover:text-indigo-700 hover:bg-slate-50"
            }`}
          >
            Home
          </button>

          {/* SERVICES DROPDOWN TRIGGER */}
          <div
            ref={dropdownRef}
            className="relative"
            onMouseEnter={() => setServicesDropdownOpen(true)}
            onMouseLeave={() => setServicesDropdownOpen(false)}
          >
            <button
              type="button"
              onClick={() => setServicesDropdownOpen((prev) => !prev)}
              className={`px-2 xl:px-3 py-2 rounded-lg text-sm font-medium inline-flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap ${
                activeServiceSlug || servicesDropdownOpen
                  ? "text-indigo-700 bg-indigo-50 font-semibold"
                  : "text-slate-700 hover:text-indigo-700 hover:bg-slate-50"
              }`}
            >
              <span>Services</span>
              <ChevronDown
                className={`w-4 h-4 transition-transform duration-200 ${
                  servicesDropdownOpen ? "rotate-180 text-indigo-600" : "text-slate-400"
                }`}
              />
            </button>

            {/* Desktop Mega Dropdown Listing All Standalone Service Pages */}
            <AnimatePresence>
              {servicesDropdownOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 8, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 6, scale: 0.98 }}
                  transition={{ duration: 0.16 }}
                  className="absolute top-full left-0 pt-2 w-[620px] z-50"
                >
                  <div className="rounded-2xl bg-white border border-slate-200 shadow-2xl shadow-slate-900/10 p-4">
                    <div className="flex items-center justify-between px-2 pb-3 mb-2 border-b border-slate-100">
                      <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-indigo-600">
                        Our Services ({serviceList.length}) — Click Any to Explore
                      </span>
                      <button
                        type="button"
                        onClick={() => handleNavClick({ sectionId: "services" })}
                        className="text-xs font-semibold text-slate-500 hover:text-indigo-600 cursor-pointer"
                      >
                        Overview →
                      </button>
                    </div>

                    <div className="grid grid-cols-2 gap-1.5">
                      {serviceList.map((svc) => {
                        const Icon = SERVICE_ICON_MAP[svc.icon] || Layers;
                        const isCurrent = activeServiceSlug === svc.slug;
                        return (
                          <button
                            key={svc.slug}
                            type="button"
                            onClick={() => handleOpenServicePage(svc.slug)}
                            className={`w-full text-left p-2.5 rounded-xl border transition-all flex items-start gap-3 cursor-pointer group ${
                              isCurrent
                                ? "bg-indigo-50 border-indigo-300"
                                : "bg-white hover:bg-indigo-50/70 border-transparent hover:border-indigo-200"
                            }`}
                          >
                            <div
                              className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 mt-0.5 ${
                                isCurrent
                                  ? "bg-indigo-600 text-white"
                                  : "bg-indigo-50 text-indigo-600 group-hover:bg-indigo-600 group-hover:text-white transition-colors"
                              }`}
                            >
                              <Icon className="w-4 h-4" />
                            </div>
                            <div className="min-w-0">
                              <div className="text-xs font-bold text-slate-900 group-hover:text-indigo-700 truncate">
                                {svc.shortTitle || svc.short_title || svc.title}
                              </div>
                              <div className="text-[11px] text-slate-500 line-clamp-1 mt-0.5">
                                {svc.shortDesc || svc.short_desc}
                              </div>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {navLinks.map((link) => {
            const isActive =
              (link.page === "blog" && isBlogPage) ||
              (link.page === "about" && isAboutPage) ||
              (link.page === "contact" && isContactPage);
            return (
              <button
                key={link.name}
                type="button"
                onClick={() => handleNavClick(link)}
                aria-current={isActive ? "page" : undefined}
                className={`px-2 xl:px-2.5 py-2 rounded-lg text-sm transition-colors whitespace-nowrap cursor-pointer ${
                  isActive
                    ? "text-indigo-700 bg-indigo-50 font-semibold"
                    : "font-medium text-slate-600 hover:text-indigo-700 hover:bg-slate-50"
                }`}
              >
                {link.name}
              </button>
            );
          })}
        </nav>

        {/* Right CTA Area */}
        <div className="flex items-center gap-2.5 shrink-0">
          <a
            href={`tel:${proposalData.company.phoneHref || proposalData.company.phone}`}
            className="hidden xl:inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold text-slate-700 hover:text-indigo-700 hover:bg-slate-50 transition-colors"
          >
            <Phone className="w-3.5 h-3.5 text-indigo-600" />
            <span>{proposalData.company.phone}</span>
          </a>

          <button
            type="button"
            onClick={() => onOpenOnboarding()}
            className="inline-flex items-center gap-2 px-4 sm:px-5 py-2.5 rounded-xl btn-primary text-xs sm:text-sm font-semibold cursor-pointer whitespace-nowrap"
          >
            <span>Get Free Quote</span>
            <ArrowRight className="w-4 h-4" />
          </button>

          {/* Mobile Hamburger Button */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label="Toggle Menu"
            className="lg:hidden p-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 transition-colors cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Responsive Mobile Navigation Drawer with Expandable Services List */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="lg:hidden bg-white border-t border-slate-200 shadow-xl overflow-hidden max-h-[82vh] overflow-y-auto"
          >
            <div className="max-w-7xl mx-auto px-4 py-4 space-y-1">
              <button
                type="button"
                onClick={() => handleNavClick({ page: "home" })}
                aria-current={isHomePage ? "page" : undefined}
                className={`w-full text-left block px-4 py-2.5 rounded-xl text-sm transition-colors cursor-pointer ${
                  isHomePage
                    ? "bg-indigo-50 text-indigo-700 font-semibold"
                    : "font-medium text-slate-700 hover:text-indigo-700 hover:bg-indigo-50"
                }`}
              >
                Home
              </button>

              {/* Mobile Services Accordion Dropdown */}
              <div>
                <button
                  type="button"
                  onClick={() => setMobileServicesExpanded((prev) => !prev)}
                  className="w-full px-4 py-2.5 rounded-xl text-sm font-semibold text-slate-800 hover:bg-indigo-50 hover:text-indigo-700 flex items-center justify-between cursor-pointer"
                >
                  <span>Services ({serviceList.length})</span>
                  <ChevronDown
                    className={`w-4 h-4 transition-transform ${
                      mobileServicesExpanded ? "rotate-180 text-indigo-600" : "text-slate-400"
                    }`}
                  />
                </button>

                {mobileServicesExpanded && (
                  <div className="mt-1 ml-2 pl-3 border-l-2 border-indigo-200 space-y-1">
                    {serviceList.map((svc) => (
                      <button
                        key={svc.slug}
                        type="button"
                        onClick={() => handleOpenServicePage(svc.slug)}
                        className={`w-full text-left px-3 py-2 rounded-lg text-xs font-semibold flex items-center justify-between cursor-pointer ${
                          activeServiceSlug === svc.slug
                            ? "bg-indigo-50 text-indigo-700"
                            : "text-slate-700 hover:bg-slate-50"
                        }`}
                      >
                        <span>{svc.shortTitle || svc.short_title || svc.title}</span>
                        <ArrowRight className="w-3.5 h-3.5 text-indigo-500" />
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {navLinks.map((link) => {
                const isActive =
                  (link.page === "blog" && isBlogPage) ||
                  (link.page === "about" && isAboutPage) ||
                  (link.page === "contact" && isContactPage);
                return (
                  <button
                    key={link.name}
                    type="button"
                    onClick={() => handleNavClick(link)}
                    aria-current={isActive ? "page" : undefined}
                    className={`w-full text-left block px-4 py-2.5 rounded-xl text-sm transition-colors cursor-pointer ${
                      isActive
                        ? "bg-indigo-50 text-indigo-700 font-semibold"
                        : "font-medium text-slate-700 hover:text-indigo-700 hover:bg-indigo-50"
                    }`}
                  >
                    {link.name}
                  </button>
                );
              })}

              <div className="pt-3 mt-2 border-t border-slate-100 flex flex-col gap-2">
                <a
                  href={`tel:${proposalData.company.phoneHref || proposalData.company.phone}`}
                  className="w-full py-2.5 px-4 rounded-xl bg-slate-100 text-slate-800 text-sm font-semibold flex items-center justify-center gap-2"
                >
                  <Phone className="w-4 h-4 text-indigo-600" />
                  <span>Call {proposalData.company.phone}</span>
                </a>
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onOpenOnboarding();
                  }}
                  className="w-full py-3 px-4 rounded-xl btn-primary text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>Get a Free Quote</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
