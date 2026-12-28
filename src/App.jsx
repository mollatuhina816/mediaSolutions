import React, { useState, useEffect, Suspense, lazy } from "react";
import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import ServicesShowcase from "./components/ServicesShowcase";
import StudioAddon from "./components/StudioAddon";
import FeaturedWorks from "./components/FeaturedWorks";
import ProcessTimeline from "./components/ProcessTimeline";
import CaseStudies from "./components/CaseStudies";
import ClientSaySection from "./components/ClientSaySection";
import PackagesSection from "./components/PackagesSection";
import WhyUsAndTerms from "./components/WhyUsAndTerms";
import ContactSection from "./components/ContactSection";
import Footer from "./components/Footer";
import TimedContactPopup from "./components/TimedContactPopup";
import { proposalData } from "./data/proposalData";
import { SERVICES_CATALOG, findServiceBySlugOrId } from "./data/servicesCatalog";
import { FALLBACK_BLOGS } from "./data/fallbackBlogs";
import { apiClient } from "./api/client";
import { FALLBACK_HOMEPAGE_REVIEWS, FALLBACK_HOMEPAGE_WORKS } from "./data/homepageReviews";
import { FALLBACK_TEAM_MEMBERS } from "./data/teamFallback";

const OnboardingModal = lazy(() => import("./components/OnboardingModal"));
const AdminDashboard = lazy(() => import("./components/AdminDashboard"));
const ClientReviewInviteModal = lazy(() => import("./components/ClientReviewInviteModal"));
const ServiceDetailPage = lazy(() => import("./components/ServiceDetailPage"));
const BlogPage = lazy(() => import("./components/BlogPage"));
const ReviewsPage = lazy(() => import("./components/ReviewsPage"));
const ProjectMediaPage = lazy(() => import("./components/ProjectMediaPage"));
const AboutPage = lazy(() => import("./components/AboutPage"));
const ContactPage = lazy(() => import("./components/ContactPage"));

function PageLoader() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center bg-white text-slate-500 text-sm font-medium">
      Loading...
    </div>
  );
}

function parseRoute(pathname = "", search = "") {
  const clean = pathname.toLowerCase().replace(/\/+$/, "");

  if (clean === "/admin") {
    return { page: "admin", tab: "works", inviteCode: "", serviceSlug: "", blogSlug: "" };
  }
  if (clean.startsWith("/admin/")) {
    const segment = clean.split("/")[2];
    const validTabs = ["works", "reviews", "blogs", "packages", "cases", "services", "team", "leads"];
    return {
      page: "admin",
      tab: validTabs.includes(segment) ? segment : "works",
      inviteCode: "",
      serviceSlug: "",
      blogSlug: "",
    };
  }

  // Dedicated About Us & Contact Us Pages
  if (clean === "/about" || clean === "/about-us") {
    return { page: "about", tab: "works", inviteCode: "", serviceSlug: "", blogSlug: "" };
  }
  if (clean === "/contact" || clean === "/contact-us") {
    return { page: "contact", tab: "works", inviteCode: "", serviceSlug: "", blogSlug: "" };
  }

  // Dedicated Blog Pages: /blog, /blogs, /blog/{slug}
  if (clean === "/blog" || clean === "/blogs") {
    return { page: "blog", tab: "works", inviteCode: "", serviceSlug: "", blogSlug: "" };
  }
  if (clean.startsWith("/blog/") || clean.startsWith("/blogs/")) {
    const slug = clean.split("/")[2] || "";
    return { page: "blog", tab: "works", inviteCode: "", serviceSlug: "", blogSlug: slug };
  }

  // Standalone Service Pages: /services/{slug}
  if (clean.startsWith("/services/")) {
    const slug = clean.split("/")[2] || "";
    if (slug) {
      return { page: "service", tab: "works", inviteCode: "", serviceSlug: slug, blogSlug: "" };
    }
  }

  // Dedicated Project Media Page for a review: /project-media/{reviewSlug}
  if (clean.startsWith("/project-media/")) {
    const slug = decodeURIComponent(pathname.replace(/\/+$/, "").split("/")[2] || "");
    if (slug) {
      return { page: "media", tab: "works", inviteCode: "", serviceSlug: "", blogSlug: "", mediaSlug: slug };
    }
  }

  // Dedicated All Reviews Page: /reviews
  if (clean === "/reviews") {
    return { page: "reviews", tab: "works", inviteCode: "", serviceSlug: "", blogSlug: "" };
  }

  // Short review links: /review or /r/{code}
  if (clean === "/review") {
    return { page: "review", tab: "works", inviteCode: "", serviceSlug: "", blogSlug: "" };
  }
  if (clean.startsWith("/r/")) {
    const code = clean.split("/")[2] || "";
    return { page: "review", tab: "works", inviteCode: code, serviceSlug: "", blogSlug: "" };
  }

  // Backwards compatibility for /?blog={slug} and /?review=1 links
  const params = new URLSearchParams(search);
  const queryBlog = params.get("blog");
  if (queryBlog) {
    return { page: "blog", tab: "works", inviteCode: "", serviceSlug: "", blogSlug: queryBlog };
  }
  if (params.get("review") === "1" || params.get("submit-review") === "1") {
    return { page: "review", tab: "works", inviteCode: "", serviceSlug: "", blogSlug: "" };
  }

  return { page: "home", tab: "works", inviteCode: "", serviceSlug: "", blogSlug: "" };
}

export default function App() {
  const [onboardingOpen, setOnboardingOpen] = useState(false);

  const initialRoute =
    typeof window !== "undefined"
      ? parseRoute(window.location.pathname, window.location.search)
      : { page: "home", tab: "works", inviteCode: "", serviceSlug: "", blogSlug: "" };

  const [isAdminRoute, setIsAdminRoute] = useState(initialRoute.page === "admin");
  const [adminInitialTab, setAdminInitialTab] = useState(initialRoute.tab);
  const [isAboutRoute, setIsAboutRoute] = useState(initialRoute.page === "about");
  const [isContactRoute, setIsContactRoute] = useState(initialRoute.page === "contact");
  const [isBlogRoute, setIsBlogRoute] = useState(initialRoute.page === "blog");
  const [activeBlogSlug, setActiveBlogSlug] = useState(
    initialRoute.page === "blog" ? initialRoute.blogSlug : ""
  );
  const [isAllReviewsRoute, setIsAllReviewsRoute] = useState(initialRoute.page === "reviews");
  const [activeMediaSlug, setActiveMediaSlug] = useState(
    initialRoute.page === "media" ? initialRoute.mediaSlug : ""
  );
  const [bootstrapLoaded, setBootstrapLoaded] = useState(false);
  const [activeServiceSlug, setActiveServiceSlug] = useState(
    initialRoute.page === "service" ? initialRoute.serviceSlug : ""
  );
  const [selectedPackageForOnboarding, setSelectedPackageForOnboarding] = useState("");
  const [selectedServiceId, setSelectedServiceId] = useState("branding");
  const [focusedWorkSlug, setFocusedWorkSlug] = useState("");

  // Full-screen Client Review Page state (/review or /r/{code})
  const [reviewInviteOpen, setReviewInviteOpen] = useState(initialRoute.page === "review");
  const [activeInviteCode, setActiveInviteCode] = useState(initialRoute.inviteCode);
  const [reviewInvitePrefill, setReviewInvitePrefill] = useState(() => {
    if (typeof window === "undefined") return {};
    const params = new URLSearchParams(window.location.search);
    return {
      clientName: params.get("client") || "",
      company: params.get("company") || "",
      service: params.get("service") || "Video Editing & Social Media Handling",
      category: params.get("category") || "Video & Studio",
      code: initialRoute.inviteCode || "",
    };
  });

  // Resolve short code (/r/{code}) into client prefill data
  useEffect(() => {
    if (!reviewInviteOpen || !activeInviteCode) return;
    let active = true;
    apiClient.getReviewInvite(activeInviteCode).then((data) => {
      if (!active || !data) return;
      setReviewInvitePrefill(data);
    });
    return () => {
      active = false;
    };
  }, [reviewInviteOpen, activeInviteCode]);

  // Live PostgreSQL / FastAPI Backend State (single source of truth; static fallback only if API is unreachable)
  const [services, setServices] = useState(SERVICES_CATALOG);
  const [works, setWorks] = useState(proposalData.featuredWorks);
  const [reviews, setReviews] = useState(proposalData.clientTestimonials);
  const [blogs, setBlogs] = useState(FALLBACK_BLOGS);
  const [packages, setPackages] = useState(proposalData.packages);
  const [caseStudies, setCaseStudies] = useState(proposalData.caseStudies);
  const [teamMembers, setTeamMembers] = useState(FALLBACK_TEAM_MEMBERS);
  const [teamLayout, setTeamLayout] = useState({ rows: 0, per_row: 4 });

  const applyBootstrapData = (data) => {
    if (!data) return;
    if (Array.isArray(data.services) && data.services.length > 0) setServices(data.services);
    if (Array.isArray(data.works)) setWorks(data.works);
    if (Array.isArray(data.reviews)) setReviews(data.reviews);
    if (Array.isArray(data.blogs)) setBlogs(data.blogs);
    if (Array.isArray(data.packages) && data.packages.length > 0) setPackages(data.packages);
    if (Array.isArray(data.caseStudies) && data.caseStudies.length > 0) setCaseStudies(data.caseStudies);
    if (Array.isArray(data.teamMembers) && data.teamMembers.length > 0) setTeamMembers(data.teamMembers);
    if (data.teamLayout && typeof data.teamLayout === "object") setTeamLayout(data.teamLayout);
  };

  const fetchBackendData = async () => {
    try {
      const data = await apiClient.getBootstrap();
      applyBootstrapData(data);
    } catch {
      // Keep current rendered data if backend is temporarily unreachable
    }
  };

  useEffect(() => {
    let active = true;
    apiClient
      .getBootstrap()
      .then((data) => {
        if (active) applyBootstrapData(data);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setBootstrapLoaded(true);
      });

    const handleCmsUpdate = () => {
      apiClient
        .getBootstrap()
        .then((data) => {
          if (active) applyBootstrapData(data);
        })
        .catch(() => {});
    };
    window.addEventListener("ams-cms-updated", handleCmsUpdate);

    return () => {
      active = false;
      window.removeEventListener("ams-cms-updated", handleCmsUpdate);
    };
  }, []);

  // Sync browser Back / Forward navigation across /, /about, /contact, /blog, /services/{slug}, /admin, /review, /r/{code}
  useEffect(() => {
    const handlePopState = () => {
      const route = parseRoute(window.location.pathname, window.location.search);
      setIsAdminRoute(route.page === "admin");
      setAdminInitialTab(route.tab);
      setIsAboutRoute(route.page === "about");
      setIsContactRoute(route.page === "contact");
      setIsBlogRoute(route.page === "blog");
      setActiveBlogSlug(route.page === "blog" ? route.blogSlug : "");
      setIsAllReviewsRoute(route.page === "reviews");
      setActiveMediaSlug(route.page === "media" ? route.mediaSlug : "");
      setActiveServiceSlug(route.page === "service" ? route.serviceSlug : "");
      setReviewInviteOpen(route.page === "review");
      setActiveInviteCode(route.inviteCode || "");
    };
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  const handleNavigateHome = (sectionId = "") => {
    const targetUrl = sectionId ? `/#${sectionId}` : "/";
    if (window.history.pushState) {
      window.history.pushState({}, "", targetUrl);
    }
    setIsAdminRoute(false);
    setReviewInviteOpen(false);
    setIsAboutRoute(false);
    setIsContactRoute(false);
    setIsBlogRoute(false);
    setActiveBlogSlug("");
    setIsAllReviewsRoute(false);
    setActiveMediaSlug("");
    setActiveServiceSlug("");

    setTimeout(() => {
      if (sectionId) {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: "smooth" });
      } else {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    }, 60);
  };

  const handleNavigateAbout = () => {
    if (window.history.pushState) {
      window.history.pushState({}, "", "/about");
    }
    setIsAdminRoute(false);
    setReviewInviteOpen(false);
    setActiveServiceSlug("");
    setIsBlogRoute(false);
    setActiveBlogSlug("");
    setIsAllReviewsRoute(false);
    setActiveMediaSlug("");
    setIsContactRoute(false);
    setIsAboutRoute(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleNavigateContact = () => {
    if (window.history.pushState) {
      window.history.pushState({}, "", "/contact");
    }
    setIsAdminRoute(false);
    setReviewInviteOpen(false);
    setActiveServiceSlug("");
    setIsBlogRoute(false);
    setActiveBlogSlug("");
    setIsAllReviewsRoute(false);
    setActiveMediaSlug("");
    setIsAboutRoute(false);
    setIsContactRoute(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleNavigateBlog = (slug = "") => {
    const cleanSlug = (slug || "").trim();
    const targetUrl = cleanSlug ? `/blog/${encodeURIComponent(cleanSlug)}` : "/blog";
    if (window.history.pushState) {
      window.history.pushState({}, "", targetUrl);
    }
    setIsAdminRoute(false);
    setReviewInviteOpen(false);
    setIsAboutRoute(false);
    setIsContactRoute(false);
    setActiveServiceSlug("");
    setIsAllReviewsRoute(false);
    setActiveMediaSlug("");
    setIsBlogRoute(true);
    setActiveBlogSlug(cleanSlug);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleNavigateAllReviews = () => {
    if (window.history.pushState) {
      window.history.pushState({}, "", "/reviews");
    }
    setIsAdminRoute(false);
    setReviewInviteOpen(false);
    setIsAboutRoute(false);
    setIsContactRoute(false);
    setActiveServiceSlug("");
    setIsBlogRoute(false);
    setActiveBlogSlug("");
    setIsAllReviewsRoute(true);
    setActiveMediaSlug("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleNavigateService = (slug) => {
    const resolved = findServiceBySlugOrId(slug, services) || services[0];
    if (!resolved) return;
    const path = `/services/${resolved.slug}`;
    if (window.history.pushState) {
      window.history.pushState({}, "", path);
    }
    setIsAdminRoute(false);
    setReviewInviteOpen(false);
    setIsAboutRoute(false);
    setIsContactRoute(false);
    setIsBlogRoute(false);
    setActiveBlogSlug("");
    setIsAllReviewsRoute(false);
    setActiveMediaSlug("");
    setActiveServiceSlug(resolved.slug);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleOpenReviewPage = () => {
    if (window.history.pushState) {
      window.history.pushState({}, "", "/review");
    }
    setActiveInviteCode("");
    setReviewInvitePrefill({});
    setIsAboutRoute(false);
    setIsContactRoute(false);
    setActiveServiceSlug("");
    setIsBlogRoute(false);
    setActiveBlogSlug("");
    setIsAllReviewsRoute(false);
    setActiveMediaSlug("");
    setReviewInviteOpen(true);
  };

  const handleOpenProjectMedia = (reviewSlug) => {
    const slug = (reviewSlug || "").trim();
    if (!slug) return;
    if (window.history.pushState) {
      window.history.pushState({}, "", `/project-media/${encodeURIComponent(slug)}`);
    }
    setIsAdminRoute(false);
    setReviewInviteOpen(false);
    setIsAboutRoute(false);
    setIsContactRoute(false);
    setActiveServiceSlug("");
    setIsBlogRoute(false);
    setActiveBlogSlug("");
    setIsAllReviewsRoute(false);
    setActiveMediaSlug(slug);
    window.scrollTo({ top: 0, behavior: "auto" });
  };

  const handleOpenOnboarding = (pkgName = "") => {
    setSelectedPackageForOnboarding(pkgName);
    setOnboardingOpen(true);
  };

  const handleViewLinkedWork = (workSlug) => {
    setFocusedWorkSlug(workSlug);
    document.getElementById("portfolio")?.scrollIntoView({ behavior: "smooth" });
  };

  // Dedicated /admin Portal View (only accessible via domain/admin)
  if (isAdminRoute) {
    return (
      <Suspense fallback={<PageLoader />}>
        <AdminDashboard
          onClose={() => handleNavigateHome("")}
          initialTab={adminInitialTab}
          onRefreshData={fetchBackendData}
        />
      </Suspense>
    );
  }

  // Dedicated Full-Screen Client Review Page (/review or /r/{code})
  if (reviewInviteOpen) {
    return (
      <Suspense fallback={<PageLoader />}>
        <ClientReviewInviteModal
          isOpen={true}
          onClose={() => handleNavigateHome("")}
          prefillData={reviewInvitePrefill}
          onReviewPublished={fetchBackendData}
        />
      </Suspense>
    );
  }

  // Standalone Service Page (/services/{slug})
  const activeServiceObj = activeServiceSlug
    ? findServiceBySlugOrId(activeServiceSlug, services)
    : null;

  // Project media page: live backend review first, static homepage fallback only if the API is down.
  const mediaReview = activeMediaSlug
    ? reviews.find((r) => (r.slug || r.id) === activeMediaSlug) ||
      (bootstrapLoaded ? FALLBACK_HOMEPAGE_REVIEWS.find((r) => r.slug === activeMediaSlug) : null) ||
      null
    : null;
  const mediaWorks = mediaReview && FALLBACK_HOMEPAGE_REVIEWS.includes(mediaReview)
    ? FALLBACK_HOMEPAGE_WORKS
    : works;

  const isHomePage =
    !activeMediaSlug &&
    !isAboutRoute &&
    !isContactRoute &&
    !isAllReviewsRoute &&
    !isBlogRoute &&
    !activeServiceObj;

  return (
    <div className="min-h-screen bg-white text-slate-900 selection:bg-indigo-100 selection:text-indigo-900 font-sans">
      {/* Clean Sticky Navigation Header with Services Dropdown & Dedicated Pages */}
      <Navbar
        services={services}
        activeServiceSlug={activeServiceObj?.slug || ""}
        isHomePage={isHomePage}
        isAboutPage={isAboutRoute}
        isContactPage={isContactRoute}
        isBlogPage={isBlogRoute}
        onNavigateHome={handleNavigateHome}
        onNavigateAbout={handleNavigateAbout}
        onNavigateContact={handleNavigateContact}
        onNavigateService={handleNavigateService}
        onNavigateBlog={handleNavigateBlog}
        onOpenOnboarding={() => handleOpenOnboarding(activeServiceObj?.title || "")}
      />

      {activeMediaSlug ? (
        <main>
          <Suspense fallback={<PageLoader />}>
            <ProjectMediaPage
              review={mediaReview}
              works={mediaWorks}
              loading={!bootstrapLoaded}
              onBack={() => handleNavigateHome("client-say")}
              onOpenOnboarding={(scope) => handleOpenOnboarding(scope)}
            />
          </Suspense>
        </main>
      ) : isAboutRoute ? (
        <main>
          <Suspense fallback={<PageLoader />}>
            <AboutPage
              teamMembers={teamMembers}
              teamLayout={teamLayout}
              onNavigateHome={handleNavigateHome}
              onNavigateContact={handleNavigateContact}
              onOpenOnboarding={(scope) => handleOpenOnboarding(scope)}
            />
          </Suspense>
        </main>
      ) : isContactRoute ? (
        <main>
          <Suspense fallback={<PageLoader />}>
            <ContactPage
              onNavigateHome={handleNavigateHome}
              onNavigateAbout={handleNavigateAbout}
              onOpenOnboarding={(scope) => handleOpenOnboarding(scope)}
              onLeadSubmitted={fetchBackendData}
            />
          </Suspense>
        </main>
      ) : isAllReviewsRoute ? (
        <main>
          <Suspense fallback={<PageLoader />}>
            <ReviewsPage
              reviews={reviews}
              works={works}
              onNavigateHome={handleNavigateHome}
              onOpenReviewPage={handleOpenReviewPage}
              onOpenProjectMedia={handleOpenProjectMedia}
              onOpenOnboarding={(scope) => handleOpenOnboarding(scope)}
            />
          </Suspense>
        </main>
      ) : isBlogRoute ? (
        <main>
          <Suspense fallback={<PageLoader />}>
            <BlogPage
              blogs={blogs}
              activeBlogSlug={activeBlogSlug}
              onNavigateHome={handleNavigateHome}
              onNavigateBlog={handleNavigateBlog}
              onOpenOnboarding={(scope) => handleOpenOnboarding(scope)}
            />
          </Suspense>
        </main>
      ) : activeServiceObj ? (
        <main>
          <Suspense fallback={<PageLoader />}>
            <ServiceDetailPage
              service={activeServiceObj}
              allServices={services}
              works={works}
              reviews={reviews}
              blogs={blogs}
              onNavigateHome={handleNavigateHome}
              onNavigateService={handleNavigateService}
              onOpenBlog={handleNavigateBlog}
              onOpenOnboarding={(scope) => handleOpenOnboarding(scope)}
              onLeadSubmitted={fetchBackendData}
            />
          </Suspense>
        </main>
      ) : (
        <main>
          <Hero
            worksCount={works.length}
            reviewsCount={reviews.length}
            onOpenOnboarding={(scope) => handleOpenOnboarding(scope)}
            onNavigateService={handleNavigateService}
            onLeadSubmitted={fetchBackendData}
          />

          <ServicesShowcase
            services={services}
            selectedServiceId={selectedServiceId}
            onSelectService={(id) => setSelectedServiceId(id)}
            onNavigateService={handleNavigateService}
            onOpenOnboarding={(svc) => handleOpenOnboarding(svc)}
          />

          <StudioAddon
            onOpenOnboarding={(scope) => handleOpenOnboarding(scope || "In-House 4K Studio Shoot")}
          />

          <FeaturedWorks
            works={works}
            focusedWorkSlug={focusedWorkSlug}
            onClearFocusedWork={() => setFocusedWorkSlug("")}
            onOpenOnboarding={(scope) => handleOpenOnboarding(scope)}
          />

          <ProcessTimeline onOpenOnboarding={() => handleOpenOnboarding()} />

          <CaseStudies
            caseStudies={caseStudies}
            onOpenOnboarding={(scope) => handleOpenOnboarding(scope)}
          />

          <ClientSaySection
            reviews={reviews}
            works={works}
            onOpenReviewPage={handleOpenReviewPage}
            onNavigateAllReviews={handleNavigateAllReviews}
            onOpenProjectMedia={handleOpenProjectMedia}
          />

          <PackagesSection
            packages={packages}
            onOpenOnboarding={(pkg) => handleOpenOnboarding(pkg)}
          />

          <WhyUsAndTerms onOpenOnboarding={() => handleOpenOnboarding()} />

          <ContactSection
            onOpenOnboarding={(scope) => handleOpenOnboarding(scope)}
            onLeadSubmitted={fetchBackendData}
          />
        </main>
      )}

      <Footer
        onOpenOnboarding={() => handleOpenOnboarding(activeServiceObj?.title || "")}
        onNavigateService={handleNavigateService}
        onNavigateHome={handleNavigateHome}
        onNavigateAbout={handleNavigateAbout}
        onNavigateContact={handleNavigateContact}
        onNavigateBlog={handleNavigateBlog}
      />

      {onboardingOpen && (
        <Suspense fallback={null}>
          <OnboardingModal
            isOpen={onboardingOpen}
            onClose={() => setOnboardingOpen(false)}
            initialPackage={selectedPackageForOnboarding}
            packages={packages}
            onSubmitted={fetchBackendData}
          />
        </Suspense>
      )}

      <TimedContactPopup
        activeService={activeServiceObj}
        isBlocked={onboardingOpen || isContactRoute}
        onLeadSubmitted={fetchBackendData}
      />
    </div>
  );
}
