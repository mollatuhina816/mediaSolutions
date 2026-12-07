import innovationClientPhoto from "../assets/innovation-education-client.webp";
import telecallerScreen1 from "../assets/telecaller-screen-1-dashboard.jpg";
import telecallerScreen2 from "../assets/telecaller-screen-2-dialer.jpg";
import telecallerScreen3 from "../assets/telecaller-screen-3-attendance.jpg";
import telecallerScreen4 from "../assets/telecaller-screen-4-mywork.jpg";

// Offline fallback for the homepage spotlight. The live homepage reviews come from the backend
// (reviews with a homepage slot, managed in /admin/reviews); these are only shown if the API is unreachable.
export const FALLBACK_HOMEPAGE_WORKS = [
  {
    id: "telecaller-app-innovation",
    slug: "telecaller-app-innovation",
    category: "App Development",
    client: "Innovation Education",
    title: "Telecaller App — Easy Lead & Calling App",
    tagline: "Fast Android & iOS calling app with auto-dialer, follow-up reminders & staff tracking",
    deliverable:
      "Built a custom Telecaller App for education counselors with one-tap auto-dialing, call notes, shift attendance, and daily work tracking.",
    metrics: "2.8x More Daily Calls · Real-Time Updates",
    badge: "Telecaller App",
    year: "2026",
    aspectRatio: "mobile",
    demoUrl: "https://aspiringmediasolutions.in/services/app-development",
    image: telecallerScreen1,
    galleryImages: [telecallerScreen2, telecallerScreen3, telecallerScreen4],
    mockupScreens: [
      { src: telecallerScreen4, alt: "My Work & Project Report" },
      { src: telecallerScreen3, alt: "Attendance & Shifts" },
      { src: telecallerScreen2, alt: "Automatic Dialer" },
      { src: telecallerScreen1, alt: "Telecaller Dashboard" },
    ],
    highlights: [
      "One-Tap Auto Dialer",
      "Automated Follow-Up Alerts",
      "Counselor Performance Dashboard",
      "Instant CRM Lead Sync",
    ],
  },
  {
    id: "cubix-promotional-videos",
    slug: "cubix-promotional-videos",
    category: "Promotional Videos",
    client: "Cubix Control Systems",
    title: "Make In India — National Manufacturing Success Story",
    tagline: "Dynamic typography & high-voltage industrial promotional campaign",
    deliverable:
      "Fast-paced motion graphic typography, precision automation footage, and digital ad cuts across LinkedIn and YouTube for industrial decision-makers.",
    metrics: "3.4x B2B Lead Conversion · 92% Completion Rate",
    badge: "Promotional Film",
    year: "2025",
    demoUrl: "https://cubixcontrols.com",
    videoUrl: "https://www.youtube.com/watch?v=aqz-KE-bpKQ",
    image:
      "https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?q=80&w=1200&auto=format&fit=crop",
    galleryImages: [
      "https://images.unsplash.com/photo-1492691527719-9d1e07e534b4?q=80&w=1200&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?q=80&w=1200&auto=format&fit=crop",
    ],
    highlights: [
      "Kinetic Typography",
      "Make in India Theme",
      "Industrial Robotics Footage",
      "Trade Expo Hero Reel",
    ],
  },
  {
    id: "hindware-branding",
    slug: "hindware-branding",
    category: "Branding",
    client: "Hindware Bath & Living",
    title: "Comprehensive Brand Identity, Guidelines & Collateral Suite",
    tagline: "Enterprise visual identity manual, retail collateral & digital design system",
    deliverable:
      "Harmonized typography system, dark & light mode color architecture, 120-page brand manual, and showroom rollout kits across 450+ outlets.",
    metrics: "100% Brand Consistency Across 450+ Retail Touchpoints",
    badge: "Brand Identity",
    year: "2025",
    demoUrl: "https://www.hindwarehomes.com",
    image:
      "https://images.unsplash.com/photo-1542744094-3a31f272c490?q=80&w=1200&auto=format&fit=crop",
    galleryImages: [
      "https://images.unsplash.com/photo-1507679799987-c73779587ccf?q=80&w=1200&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1522542550221-31fd19575a2d?q=80&w=1200&auto=format&fit=crop",
    ],
    highlights: [
      "120-Page Design Manual",
      "Omnichannel Collateral",
      "Typography Hierarchy",
      "Showroom Display Guidelines",
    ],
  },
];

export const FALLBACK_HOMEPAGE_REVIEWS = [
  {
    id: "innovation-education-telecaller",
    slug: "innovation-education-telecaller",
    name: "Innovation Education Lead",
    role: "Director",
    company: "Innovation Education",
    avatar: innovationClientPhoto,
    category: "App Development",
    service: "Telecaller App",
    rating: 5,
    date: "Latest Review",
    comment:
      "Aspiring Media Solutions built our Telecaller App exactly the way our counselors work. With the automatic dialer, quick follow-up reminders, and shift tracking all in one place, our team makes nearly 3x more student calls every day.",
    metrics: "2.8x More Daily Calls",
    highlight: "Custom Telecaller App for Innovation Education",
    verified: true,
    likesCount: 32,
    workSlug: "telecaller-app-innovation",
  },
  {
    id: "priya-cubix",
    slug: "priya-cubix",
    name: "Priya Sharma",
    role: "VP of Brand & Marketing",
    company: "Cubix Control Systems",
    avatar:
      "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?q=80&w=400&auto=format&fit=crop",
    category: "Video & Web",
    service: "Promotional Film & Web Platform",
    rating: 5,
    date: "October 2025",
    comment:
      "Aspiring Media turned our company story into an awesome promo video and rebuilt our website so it opens in under a second. Within 3 months, our business inquiries more than doubled.",
    metrics: "+240% Qualified Inquiries",
    highlight: "Cinema-grade industrial film & 0.8s load speed",
    verified: true,
    likesCount: 28,
    workSlug: "cubix-promotional-videos",
  },
  {
    id: "rajesh-hindware",
    slug: "rajesh-hindware",
    name: "Rajesh Singhania",
    role: "Managing Director (Retail)",
    company: "Hindware Bath & Living",
    avatar:
      "https://images.unsplash.com/photo-1560250097-0b93528c311a?q=80&w=400&auto=format&fit=crop",
    category: "Branding",
    service: "Brand Identity & Guidelines Manual",
    rating: 5,
    date: "August 2025",
    comment:
      "Creating a clean, uniform brand look across 450+ stores on a tight deadline felt huge — but Aspiring Media delivered every guide, catalog, and display template right on time.",
    metrics: "100% Brand Consistency (450+ Outlets)",
    highlight: "120-page guidelines & 450+ showroom rollout",
    verified: true,
    likesCount: 34,
    workSlug: "hindware-branding",
  },
];

// Homepage spotlight = approved reviews that hold a homepage slot (1-3), managed in /admin/reviews.
export function selectHomepageReviews(reviews = []) {
  return (reviews || [])
    .filter((r) => Number(r.homepageSlot || r.homepage_slot) >= 1)
    .sort((a, b) => Number(a.homepageSlot || a.homepage_slot) - Number(b.homepageSlot || b.homepage_slot))
    .slice(0, 3);
}
