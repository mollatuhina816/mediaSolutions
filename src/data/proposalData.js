export const proposalData = {
  company: {
    name: "Aspiring Media Solutions",
    tagline: "Websites, Mobile Apps, Social Media, Ads & 4K Studio — All Under One Roof",
    domain: "aspiringmediasolutions.in",
    website: "https://aspiringmediasolutions.in",
    phone: "+91 9051224240",
    phoneHref: "+919051224240",
    whatsappUrl: "https://wa.me/919051224240",
    email: "connect@aspiringmediasolutions.in",
    address: "BB 71, Shantipally, Naskarhat, Rajdanga, Kolkata, 700107, West Bengal",
    mapUrl:
      "https://www.google.com/maps/place/Aspiring+Life-Study+MBBS+in+Nepal/@22.5153327,88.3936744,17z/data=!3m1!4b1!4m6!3m5!1s0x3a02714c5e0d6657:0xb1a2e1dcc94d56f1!8m2!3d22.5153278!4d88.3962493!16s%2Fg%2F11smqnpbvs?entry=ttu&g_ep=EgoyMDI2MTIwMi4wIKXMDSoASAFQAw%3D%3D",
    mapEmbedUrl: "https://maps.google.com/maps?q=22.5153278,88.3962493&z=17&output=embed",
    badge: "ASPIRING MEDIA SOLUTIONS",
  },
  studioAddon: {
    badge: "IN-HOUSE 4K STUDIO",
    title: "Our Own 4K Video & Photo Studio",
    subtitle: "Walk in, shoot in a few hours, and get edited videos ready in 48 hours.",
    note: "No need to rent an outside studio or hire a separate camera crew. Film your reels, product photos, and founder videos right at our Kolkata studio — faster and at a much lower cost.",
    features: [
      {
        title: "Made for Every Profession",
        description:
          "Perfect for doctors, teachers, business owners, chefs, creators, and brands shooting reels, interviews, or product photos.",
        icon: "Camera",
      },
      {
        title: "We Handle Everything",
        description:
          "From script ideas and camera lighting to clear audio and final video editing — you just show up and speak.",
        icon: "Wand2",
      },
      {
        title: "Ready in 48 Hours",
        description:
          "Because we shoot and edit in-house, your finished videos go straight into your social media schedule without long waits.",
        icon: "Zap",
      },
    ],
    scenes: [
      {
        id: "doctor",
        profession: "Doctors & Clinics",
        headline: "Clear, Trust-Building Health Videos",
        tagline:
          "Share helpful medical tips and clinic updates in clean 4K video that helps patients trust and choose you.",
        specs: "4K Video · Soft Studio Lighting · Clear Voice Mic",
        image:
          "https://images.unsplash.com/photo-1622253692010-333f2da6031d?q=80&w=1000&auto=format&fit=crop",
      },
      {
        id: "culinary",
        profession: "Food & Restaurants",
        headline: "Mouth-Watering Food Photos & Reels",
        tagline:
          "Crisp close-up shots and smooth slow-motion videos that make your menu look irresistible on Instagram.",
        specs: "Slow-Motion Shots · Close-Up Lens · Top-Down Camera",
        image:
          "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?q=80&w=1000&auto=format&fit=crop",
      },
      {
        id: "tech",
        profession: "Founders & Coaches",
        headline: "Podcasts, Courses & Founder Stories",
        tagline:
          "Look confident on camera with two camera angles and an easy-to-read script screen (teleprompter) so you never forget a line.",
        specs: "2-Camera Setup · Easy Script Screen · Quiet Studio",
        image:
          "https://images.unsplash.com/photo-1511578314322-379afb476865?q=80&w=1000&auto=format&fit=crop",
      },
      {
        id: "creator",
        profession: "Brands & Creators",
        headline: "Scroll-Stopping Reels & Shorts",
        tagline:
          "Record a full month of Instagram Reels and YouTube Shorts in one relaxed 3-hour session.",
        specs: "Vertical Reels Setup · Creative Lighting · 48-Hr Edit",
        image:
          "https://images.unsplash.com/photo-1598899134739-24c46f58b8c0?q=80&w=1000&auto=format&fit=crop",
      },
    ],
  },
  deliveryProcess: [
    {
      phase: "Step 01",
      name: "Understand",
      time: "Days 1–3",
      activities:
        "We talk with you to learn about your business, customers, goals, and what you want to achieve.",
      milestone: "Clear project plan & timeline",
    },
    {
      phase: "Step 02",
      name: "Plan & Design",
      time: "Week 1",
      activities:
        "We share design previews, content ideas, or ad plans so you know exactly how everything will look.",
      milestone: "Design & content plan approved by you",
    },
    {
      phase: "Step 03",
      name: "Build & Shoot",
      time: "Weeks 2–4",
      activities:
        "Our team builds your website or app, shoots & edits your videos, and prepares your campaigns.",
      milestone: "Working preview ready for your review",
    },
    {
      phase: "Step 04",
      name: "Go Live",
      time: "Launch Week",
      activities:
        "We test everything on phones and computers, launch your project smoothly, and make sure leads come in.",
      milestone: "Live website, app, or active ad campaign",
    },
    {
      phase: "Step 05",
      name: "Grow Monthly",
      time: "Ongoing",
      activities:
        "We track what works best, share simple monthly reports, and keep improving your leads and sales.",
      milestone: "Steady growth in calls, leads & sales",
    },
  ],
  packages: [
    {
      id: "brand-starter",
      name: "Brand Starter",
      billingType: "One-time",
      priceIndicator: "Best for New Businesses",
      recommendedFor: "New businesses that need a clean logo, brand look, and starter website.",
      inclusions: [
        "Professional logo design (main logo + icon version)",
        "Brand colors, fonts & simple style guide",
        "Visiting card, letterhead & company profile templates",
        "Clean 1-page mobile-friendly business website",
        "2 free rounds of changes included",
      ],
      highlight: false,
      tag: "Starter",
    },
    {
      id: "growth-web-seo",
      name: "Website + Google SEO",
      billingType: "One-time + Monthly",
      priceIndicator: "Best for Steady Leads",
      recommendedFor: "Businesses that want a fast website and regular customers from Google Search.",
      inclusions: [
        "Complete custom website (works smoothly on phone & desktop)",
        "Fast page loading & easy contact / WhatsApp inquiry forms",
        "Google SEO setup so local & national buyers find you",
        "Google Analytics & visitor tracking setup",
        "Simple monthly ranking & lead summary report",
      ],
      highlight: false,
      tag: "Website & Google",
    },
    {
      id: "social-booster",
      name: "Social Media Growth",
      billingType: "Monthly",
      priceIndicator: "Best for Daily Presence",
      recommendedFor: "Businesses that want active, professional Instagram, Facebook & LinkedIn pages.",
      inclusions: [
        "Complete monthly post & reel plan approved by you",
        "12 custom posts & edited short videos (Reels) every month",
        "Captions, hashtags & on-time posting handled for you",
        "Replying to comments & managing your page inbox",
        "Monthly growth report showing reach & inquiries",
      ],
      highlight: false,
      tag: "Social Media",
    },
    {
      id: "performance",
      name: "Lead Generation Ads",
      billingType: "Monthly",
      priceIndicator: "Best for Fast Sales",
      recommendedFor: "Businesses ready to get daily calls, WhatsApp messages, and orders from ads.",
      inclusions: [
        "Google Search Ads + Instagram & Facebook Ads management",
        "Targeting the exact cities and customers who buy from you",
        "Scroll-stopping ad videos, graphics & clear ad copy",
        "High-converting inquiry page for better lead quality",
        "Weekly checks & simple cost-per-lead reporting",
      ],
      highlight: false,
      tag: "Paid Ads",
    },
    {
      id: "content-studio-pack",
      name: "Content + Studio Pack",
      billingType: "Monthly",
      priceIndicator: "Most Popular Bundle",
      recommendedFor: "Founders & brands who want monthly studio shoots + edited reels all in one plan.",
      inclusions: [
        "1 full studio shoot every month at our Kolkata 4K studio",
        "Edited reels, photos & website visuals delivered in 48 hrs",
        "We handle lighting, mic audio, scripting & camera direction",
        "Synced directly with your monthly Instagram & YouTube plan",
        "Great for founder videos, product shoots & client interviews",
      ],
      highlight: true,
      tag: "Most Popular",
    },
  ],
  caseStudies: [
    {
      client: "Online Fashion & Retail Brand",
      category: "Online Store & Paid Ads",
      description:
        "Redesigned their online store for faster mobile checkout and ran targeted Instagram & Google ads.",
      metrics: [
        { label: "Ad Return (Before)", value: "1.4x", type: "baseline" },
        { label: "Ad Return (After)", value: "4.2x", type: "surge", highlight: true },
        { label: "More Orders", value: "+182%", type: "growth" },
      ],
      summary: "Every ₹1 spent on ads started bringing ₹4.2 in sales, with nearly 3x more monthly orders.",
    },
    {
      client: "B2B Service & Consulting Firm",
      category: "Google SEO & Studio Reels",
      description:
        "Improved their website for Google Search and shot short expert videos at our studio to build buyer trust.",
      metrics: [
        { label: "Google Visitors", value: "+240%", type: "surge", highlight: true },
        { label: "Quality Leads", value: "3.8x", type: "surge", highlight: true },
        { label: "Lower Ad Cost", value: "-45%", type: "growth" },
      ],
      summary: "Reached top 3 Google positions for key search terms and nearly quadrupled client inquiries.",
    },
  ],
  featuredWorks: [
    {
      id: "app-development",
      category: "App Development",
      categoryIndex: 1,
      client: "FinFlow Mobile App",
      title: "Fast & Secure Android & iOS Business App",
      tagline: "Easy-to-use mobile app with instant notifications, offline access & fingerprint login",
      deliverable:
        "Built a smooth Android and iOS app that works even on slow networks, with quick fingerprint login and full Google Play & App Store launch.",
      metrics: "4.9★ Store Rating · 250K+ Active Users",
      badge: "Mobile App",
      year: "2025",
      os: "iOS & Android",
      demoUrl: "https://aspiringmediasolutions.in/services/app-development",
      image:
        "https://images.unsplash.com/photo-1551650975-87deedd944c3?q=80&w=1200&auto=format&fit=crop",
      galleryImages: [
        "https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?q=80&w=1200&auto=format&fit=crop",
        "https://images.unsplash.com/photo-1555774698-0b77e0d5fac6?q=80&w=1200&auto=format&fit=crop",
      ],
      accent: "from-blue-500/20 to-indigo-500/5",
      aspectRatio: "mobile",
      highlights: [
        "Android & iOS Support",
        "Works Even Offline",
        "Fingerprint & Face Login",
        "Instant Push Alerts",
      ],
    },
    {
      id: "promotional-videos",
      category: "Promotional Videos",
      categoryIndex: 2,
      client: "Cubix Control Systems",
      title: "Make In India — Company Promo Video",
      tagline: "High-energy factory & product story video made for YouTube, LinkedIn & trade expos",
      deliverable:
        "Shot and edited a crisp 90-second company video with clean animated titles, factory footage, and short ad cuts for social media.",
      metrics: "3.4x More Inquiries · 92% Watch Completion",
      badge: "Promo Video",
      year: "2025",
      duration: "01:30",
      demoUrl: "https://cubixcontrols.com",
      videoUrl: "https://www.youtube.com/watch?v=aqz-KE-bpKQ",
      image:
        "https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?q=80&w=1200&auto=format&fit=crop",
      galleryImages: [
        "https://images.unsplash.com/photo-1492691527719-9d1e07e534b4?q=80&w=1200&auto=format&fit=crop",
        "https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?q=80&w=1200&auto=format&fit=crop",
      ],
      accent: "from-rose-500/20 to-red-500/5",
      aspectRatio: "video",
      highlights: [
        "Clean Animated Titles",
        "Make in India Story",
        "Factory & Product Shots",
        "Ready for Ads & Expos",
      ],
    },
    {
      id: "websites",
      category: "Websites",
      categoryIndex: 3,
      client: "Cubix Control Systems Pvt Ltd",
      title: "Fast Business Website & Product Catalog",
      tagline: "Modern mobile-friendly website where buyers can browse products and request quotes easily",
      deliverable:
        "Designed a super-fast website with clean product pages, downloadable brochures, and an easy quote form that doubled daily business inquiries.",
      metrics: "Opens Under 1 Second · +240% Quote Inquiries",
      badge: "Website",
      year: "2025",
      demoUrl: "https://cubixcontrols.com",
      image:
        "https://images.unsplash.com/photo-1518770660439-4636190af475?q=80&w=1200&auto=format&fit=crop",
      galleryImages: [
        "https://images.unsplash.com/photo-1460925895917-afdab827c52f?q=80&w=1200&auto=format&fit=crop",
        "https://images.unsplash.com/photo-1581291518857-4e27b48ff24e?q=80&w=1200&auto=format&fit=crop",
      ],
      accent: "from-cyan-500/20 to-blue-500/5",
      aspectRatio: "browser",
      highlights: [
        "Loads Under 1 Second",
        "Easy Product Catalog",
        "Direct Quote Inquiry Form",
        "Works Great on Mobile",
      ],
    },
    {
      id: "branding",
      category: "Branding",
      categoryIndex: 4,
      client: "Hindware",
      title: "Complete Brand Identity & Showroom Design Kit",
      tagline: "Clean brand look, printed catalogs, and consistent showroom display designs",
      deliverable:
        "Created a complete brand guide covering logos, colors, fonts, office stationery, and uniform display kits used across 450+ stores.",
      metrics: "Consistent Look Across 450+ Retail Stores",
      badge: "Branding",
      year: "2025",
      demoUrl: "https://www.hindwarehomes.com",
      colorPalette: ["#18181b", "#dc2626", "#f4f4f5", "#a1a1aa"],
      image:
        "https://images.unsplash.com/photo-1542744094-3a31f272c490?q=80&w=1200&auto=format&fit=crop",
      galleryImages: [
        "https://images.unsplash.com/photo-1507679799987-c73779587ccf?q=80&w=1200&auto=format&fit=crop",
        "https://images.unsplash.com/photo-1522542550221-31fd19575a2d?q=80&w=1200&auto=format&fit=crop",
      ],
      accent: "from-emerald-500/20 to-teal-500/5",
      aspectRatio: "showcase",
      highlights: [
        "Complete Brand Guide",
        "Print & Digital Templates",
        "Clear Colors & Fonts",
        "Showroom Display Kits",
      ],
    },
  ],
  whyUs: [
    {
      title: "All Services, One Team",
      description:
        "Website, app, videos, social media, and ads — all handled by one team so you don't chase 5 different agencies.",
    },
    {
      title: "Focus on Real Results",
      description:
        "We care about real calls, messages, and sales — not confusing charts or empty vanity numbers.",
    },
    {
      title: "Plans for Every Budget",
      description:
        "Whether you are just starting out or scaling fast, we customize your package to fit your goals.",
    },
    {
      title: "Our Own 4K Studio",
      description:
        "Shoot right at our Kolkata studio with zero outside rental costs and super-fast 48-hour delivery.",
    },
    {
      title: "Simple Weekly Updates",
      description:
        "No guesswork. You always know what is being worked on, when it goes live, and what results it brings.",
    },
  ],
  commercials: [
    {
      title: "Simple Payments",
      details:
        "Pay 50% to start and 50% when your project is ready. Monthly plans are billed cleanly at the start of each month.",
    },
    {
      title: "Free Revisions",
      details:
        "Every design and video includes 2 free rounds of changes so you are 100% happy before anything goes live.",
    },
    {
      title: "Flexible Studio Dates",
      details:
        "Need to move your shoot date? Let us know 24 hours in advance for a free reschedule or full deposit refund.",
    },
    {
      title: "100% Yours",
      details:
        "Once completed, you fully own your website code, app, brand files, and videos — backed by a clear written agreement.",
    },
  ],
  onboardingSteps: [
    "1. Pick the service or package you need",
    "2. Share your business details & logo",
    "3. Choose a time for a quick kickoff call",
  ],
  clientTestimonials: [
    {
      id: "priya-cubix",
      name: "Priya Sharma",
      role: "Head of Marketing",
      company: "Cubix Control Systems",
      avatar:
        "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?q=80&w=400&auto=format&fit=crop",
      category: "Video & Web",
      service: "Promo Video & Website",
      rating: 5,
      date: "October 2025",
      comment:
        "Aspiring Media turned our company story into an awesome promo video and rebuilt our website so it opens in under a second. Within 3 months, our business inquiries more than doubled.",
      metrics: "+240% More Inquiries",
      highlight: "Company promo film & fast new website",
      verified: true,
    },
    {
      id: "rajesh-hindware",
      name: "Rajesh Singhania",
      role: "Managing Director (Retail)",
      company: "Hindware Bath & Living",
      avatar:
        "https://images.unsplash.com/photo-1560250097-0b93528c311a?q=80&w=400&auto=format&fit=crop",
      category: "Branding",
      service: "Brand Identity & Store Kits",
      rating: 5,
      date: "August 2025",
      comment:
        "Creating a clean, uniform brand look across 450+ stores on a tight deadline felt huge — but Aspiring Media delivered every guide, catalog, and display template right on time.",
      metrics: "450+ Stores Standardized",
      highlight: "Complete brand guide & showroom rollout",
      verified: true,
    },
    {
      id: "david-finflow",
      name: "David Miller",
      role: "Founder & CEO",
      company: "FinFlow Mobile Suite",
      avatar:
        "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=400&auto=format&fit=crop",
      category: "App Development",
      service: "Android & iOS Mobile App",
      rating: 5,
      date: "November 2025",
      comment:
        "They took our app from an idea to a live launch in just 12 weeks. Users love how smooth and fast it feels, and we already have over 250K active users with a 4.9-star rating.",
      metrics: "4.9★ Rating · 250K+ Users",
      highlight: "Launched in 12 weeks on Android & iOS",
      verified: true,
    },
    {
      id: "kavita-somany",
      name: "Kavita Desai",
      role: "Head of Digital Marketing",
      company: "Somany Ceramics",
      avatar:
        "https://images.unsplash.com/photo-1580489944761-15a19d654956?q=80&w=400&auto=format&fit=crop",
      category: "Video & Studio",
      service: "Company Film & Studio Shoot",
      rating: 5,
      date: "September 2025",
      comment:
        "Having their own 4K studio saved us weeks of delay. From factory drone shots to clean lighting and editing, the final corporate video impressed our entire leadership team.",
      metrics: "4.8x More Video Views",
      highlight: "In-house 4K shoot & factory film",
      verified: true,
    },
    {
      id: "vikram-logisync",
      name: "Vikram Malhotra",
      role: "Chief Operating Officer",
      company: "LogiSync Global Supply",
      avatar:
        "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=400&auto=format&fit=crop",
      category: "SEO & Performance",
      service: "Google SEO & Paid Ads",
      rating: 5,
      date: "July 2025",
      comment:
        "Earlier we were wasting money on Google Ads with very few serious inquiries. Aspiring Media fixed our website SEO and landing pages — now our Google leads are up 3x and cost per lead dropped by 42%.",
      metrics: "42% Lower Ad Cost · 3x Leads",
      highlight: "Better Google rankings & lower ad spend",
      verified: true,
    },
    {
      id: "elena-lumina",
      name: "Elena Rostova",
      role: "Creative Director",
      company: "Lumina Studio Apparel",
      avatar:
        "https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=400&auto=format&fit=crop",
      category: "Social & Content",
      service: "Instagram Reels & Social Media",
      rating: 5,
      date: "October 2025",
      comment:
        "They don't just post pretty pictures — they know how to make people stop scrolling and watch. Our Instagram and LinkedIn engagement jumped 6x in the very first month.",
      metrics: "6.2x More Engagement",
      highlight: "Viral reels & daily social media handling",
      verified: true,
    },
    {
      id: "arjun-apex",
      name: "Arjun Nambiar",
      role: "Co-Founder",
      company: "Apex Cloud",
      avatar:
        "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?q=80&w=400&auto=format&fit=crop",
      category: "Web Solutions",
      service: "Custom Website & Admin Panel",
      rating: 5,
      date: "September 2025",
      comment:
        "Super clean website, smooth animations, and an easy admin panel where our team can update pages in seconds without calling a developer.",
      metrics: "99.8% Speed Score",
      highlight: "Fast custom website with easy updates",
      verified: true,
    },
    {
      id: "meera-zeta",
      name: "Meera Sengupta",
      role: "Director of Growth",
      company: "Zeta Commerce",
      avatar:
        "https://images.unsplash.com/photo-1544005313-94ddf0286df2?q=80&w=400&auto=format&fit=crop",
      category: "App Development",
      service: "Mobile Shopping App",
      rating: 5,
      date: "August 2025",
      comment:
        "After they simplified our mobile checkout with quick UPI and one-tap payments, 28% more customers completed their orders. Communication was smooth from day one.",
      metrics: "28% More Completed Orders",
      highlight: "Faster one-tap mobile checkout",
      verified: true,
    },
  ],
};
