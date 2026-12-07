from sqlalchemy.orm import Session
from models import PortfolioWork, ClientReview, BlogPost, ServicePackage, CaseStudyItem, ServiceOffering, TeamMember


def seed_initial_data(db: Session):
    """
    Populates the PostgreSQL / SQLite database with Aspiring Media Solutions'
    initial portfolio works, client testimonials, packages, case studies, and
    SEO blog posts if the tables are currently empty.
    """
    if db.query(PortfolioWork).count() == 0:
        works = [
            PortfolioWork(
                slug="app-development",
                category="App Development",
                category_index=1,
                client="Enterprise FinTech & Logistics Suite",
                title="High-Performance iOS & Android Mobile Application",
                tagline="Cross-platform native mobile experience with real-time analytics & biometric security",
                deliverable="Custom React Native & Flutter mobile architecture, offline-first synchronization, sub-second biometric auth, automated App Store & Play Store deployment pipeline.",
                metrics="4.9★ App Store Rating · 250K+ Monthly Active Users",
                badge="Native Mobile App",
                year="2025",
                os="iOS & Android",
                demo_url="https://aspiringmediasolutions.in/services/app-development",
                image="https://images.unsplash.com/photo-1551650975-87deedd944c3?q=80&w=1200&auto=format&fit=crop",
                gallery_images=[
                    "https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?q=80&w=1200&auto=format&fit=crop",
                    "https://images.unsplash.com/photo-1555774698-0b77e0d5fac6?q=80&w=1200&auto=format&fit=crop",
                ],
                accent="from-blue-500/20 to-indigo-500/5",
                aspect_ratio="mobile",
                highlights=[
                    "React Native / Flutter Engine",
                    "Offline-First Sync Architecture",
                    "Biometric FaceID / TouchID Auth",
                    "Real-Time Push Notification Engine",
                ],
                is_featured_on_scroll=True,
            ),
            PortfolioWork(
                slug="promotional-videos",
                category="Promotional Videos",
                category_index=2,
                client="Cubix Control Systems",
                title="Make In India — National Manufacturing Success Story",
                tagline="Dynamic typography & high-voltage industrial promotional campaign",
                deliverable="Fast-paced motion graphic typography, precision automation footage, digital ads across LinkedIn and YouTube for industrial decision-makers.",
                metrics="3.4x B2B lead conversion · 92% completion rate",
                badge="Promotional Film",
                year="2025",
                duration="01:30",
                demo_url="https://cubixcontrols.com",
                video_url="https://www.youtube.com/watch?v=aqz-KE-bpKQ",
                image="https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?q=80&w=1200&auto=format&fit=crop",
                gallery_images=[
                    "https://images.unsplash.com/photo-1492691527719-9d1e07e534b4?q=80&w=1200&auto=format&fit=crop",
                    "https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?q=80&w=1200&auto=format&fit=crop",
                ],
                accent="from-rose-500/20 to-red-500/5",
                aspect_ratio="video",
                highlights=[
                    "Kinetic Typography",
                    "Make in India Theme",
                    "Industrial Robotics Footage",
                    "Trade Expo Hero Reel",
                ],
                is_featured_on_scroll=True,
            ),
            PortfolioWork(
                slug="websites",
                category="Websites",
                category_index=3,
                client="Cubix Control Systems Pvt Ltd",
                title="Enterprise Industrial Automation & Control Platform",
                tagline="Next-gen responsive engineering website & dynamic product catalog",
                deliverable="Custom UX/UI architecture, interactive component spec sheets, 99.8% Core Web Vitals, automated RFQ inquiry capture system.",
                metrics="0.8s load speed · +240% qualified RFQ inquiries",
                badge="Web Platform",
                year="2025",
                demo_url="https://cubixcontrols.com",
                image="https://images.unsplash.com/photo-1518770660439-4636190af475?q=80&w=1200&auto=format&fit=crop",
                gallery_images=[
                    "https://images.unsplash.com/photo-1460925895917-afdab827c52f?q=80&w=1200&auto=format&fit=crop",
                    "https://images.unsplash.com/photo-1581291518857-4e27b48ff24e?q=80&w=1200&auto=format&fit=crop",
                ],
                accent="from-cyan-500/20 to-blue-500/5",
                aspect_ratio="browser",
                highlights=[
                    "Headless Speed Optimization",
                    "Dynamic Spec Sheet Engine",
                    "Interactive RFQ Funnel",
                    "Mobile First Architecture",
                ],
                is_featured_on_scroll=True,
            ),
            PortfolioWork(
                slug="branding",
                category="Branding",
                category_index=4,
                client="Hindware",
                title="Comprehensive Brand Identity, Guidelines & Collateral Suite",
                tagline="Enterprise visual identity manual, retail collateral & digital design system",
                deliverable="Harmonized typography system, dark & light mode color architecture, 120-page brand manual, physical print stationery and showroom kits.",
                metrics="100% brand consistency across 450+ retail touchpoints",
                badge="Brand Identity",
                year="2025",
                demo_url="https://www.hindwarehomes.com",
                color_palette=["#18181b", "#dc2626", "#f4f4f5", "#a1a1aa"],
                image="https://images.unsplash.com/photo-1542744094-3a31f272c490?q=80&w=1200&auto=format&fit=crop",
                gallery_images=[
                    "https://images.unsplash.com/photo-1507679799987-c73779587ccf?q=80&w=1200&auto=format&fit=crop",
                    "https://images.unsplash.com/photo-1522542550221-31fd19575a2d?q=80&w=1200&auto=format&fit=crop",
                ],
                accent="from-emerald-500/20 to-teal-500/5",
                aspect_ratio="showcase",
                highlights=[
                    "120-Page Design Manual",
                    "Omnichannel Collateral",
                    "Typography Hierarchy",
                    "Showroom Display Guidelines",
                ],
                is_featured_on_scroll=True,
            ),
            PortfolioWork(
                slug="lumina-viral-reels-campaign",
                category="Social Media Handling",
                category_index=5,
                client="Lumina Studio Apparel",
                title="30-Day Viral Reels & Omni-Channel Social Growth Engine",
                tagline="High-retention vertical video editing & hooks that multiplied engagement 6.2x",
                deliverable="Edited 20 vertical 9:16 reels in our 4K in-house studio, engineered custom motion graphics captions, and managed daily Instagram & LinkedIn publishing.",
                metrics="6.2x Social Engagement Growth · 1.8M+ Organic Reel Views",
                badge="Social & Reels",
                year="2025",
                duration="00:45",
                demo_url="https://aspiringmediasolutions.in/services/social-media",
                video_url="https://www.youtube.com/watch?v=aqz-KE-bpKQ",
                image="https://images.unsplash.com/photo-1611162617474-5b21e879e113?q=80&w=1200&auto=format&fit=crop",
                gallery_images=[
                    "https://images.unsplash.com/photo-1598899134739-24c46f58b8c0?q=80&w=1200&auto=format&fit=crop",
                    "https://images.unsplash.com/photo-1611162616305-c69b3fa7fbe0?q=80&w=1200&auto=format&fit=crop",
                ],
                accent="from-purple-500/20 to-pink-500/5",
                aspect_ratio="video",
                highlights=[
                    "20 Studio Reels Edited",
                    "3-Second Hook Engineering",
                    "Dynamic Sound Design & Foley",
                    "Automated Comment DM Funnel",
                ],
                is_featured_on_scroll=False,
            ),
        ]
        db.add_all(works)

    if db.query(ClientReview).count() == 0:
        reviews = [
            ClientReview(
                slug="priya-cubix",
                name="Priya Sharma",
                role="VP of Brand & Marketing",
                company="Cubix Control Systems",
                avatar="https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?q=80&w=400&auto=format&fit=crop",
                category="Video & Web",
                service="Promotional Film & Web Platform",
                rating=5,
                date="October 2025",
                comment="Aspiring Media transformed our Make in India industrial story into an electrifying cinema-grade promotional campaign. The website load speed dropped to 0.8s, and qualified RFQ inbound inquiries shot up by 240% within 90 days. Their end-to-end execution is unlike any agency we've ever engaged.",
                metrics="+240% Qualified Inquiries",
                highlight="Cinema-grade industrial film & 0.8s load speed",
                verified=True,
                approved=True,
                likes_count=28,
                work_slug="promotional-videos",
            ),
            ClientReview(
                slug="rajesh-hindware",
                name="Rajesh Singhania",
                role="Managing Director (Retail)",
                company="Hindware Bath & Living",
                avatar="https://images.unsplash.com/photo-1560250097-0b93528c311a?q=80&w=400&auto=format&fit=crop",
                category="Branding",
                service="Brand Identity & Guidelines Manual",
                rating=5,
                date="August 2025",
                comment="Delivering a cohesive 120-page brand manual and visual identity system across 450+ retail touchpoints seemed impossible on our deadline. Aspiring Media executed every guideline, showroom fixture specification, and dark/light collateral template with surgical precision.",
                metrics="100% Brand Consistency (450+ Outlets)",
                highlight="120-page guidelines & 450+ showroom rollout",
                verified=True,
                approved=True,
                likes_count=34,
                work_slug="branding",
            ),
            ClientReview(
                slug="david-finflow",
                name="David Miller",
                role="Founder & CEO",
                company="FinFlow Mobile Suite",
                avatar="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=400&auto=format&fit=crop",
                category="App Development",
                service="React Native / iOS & Android",
                rating=5,
                date="November 2025",
                comment="From zero to App Store launch in 12 weeks. The native biometric security, offline sync, and sub-100ms micro-interactions made our fintech app an instant hit with 250K+ active users. The user feedback on UI smoothness has been non-stop praise.",
                metrics="4.9★ App Store Rating · 250K MAU",
                highlight="Zero to App Store in 12 weeks with FaceID sync",
                verified=True,
                approved=True,
                likes_count=41,
                work_slug="app-development",
            ),
            ClientReview(
                slug="kavita-somany",
                name="Kavita Desai",
                role="Head of Digital Marketing",
                company="Somany Ceramics Campaign Division",
                avatar="https://images.unsplash.com/photo-1580489944761-15a19d654956?q=80&w=400&auto=format&fit=crop",
                category="Video & Studio",
                service="Corporate Facility Film & Studio Shoot",
                rating=5,
                date="September 2025",
                comment="Having their in-house video & photo studio eliminated middleman delays completely. The plant drone walkthroughs and 4K lighting rig gave our corporate film an international architectural polish that won our board's unanimous standing ovation.",
                metrics="4.8x B2B Video Engagement",
                highlight="In-house 4K studio shoot with drone walkthroughs",
                verified=True,
                approved=True,
                likes_count=19,
                work_slug="promotional-videos",
            ),
            ClientReview(
                slug="vikram-logisync",
                name="Vikram Malhotra",
                role="Chief Operating Officer",
                company="LogiSync Global Supply",
                avatar="https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=400&auto=format&fit=crop",
                category="SEO & Performance",
                service="Technical SEO & Paid Performance",
                rating=5,
                date="July 2025",
                comment="We were burning cash on Google Ads with low-intent clicks. Aspiring Media re-architected our technical SEO, fixed indexation bottlenecks, and structured high-intent landing pages. Organic pipeline surged by 310% and cost-per-acquisition dropped by 42%.",
                metrics="-42% CPA · +310% Organic Pipeline",
                highlight="Technical SEO overhaul cut CPA by 42%",
                verified=True,
                approved=True,
                likes_count=22,
                work_slug="websites",
            ),
            ClientReview(
                slug="elena-lumina",
                name="Elena Rostova",
                role="Creative Director",
                company="Lumina Studio Apparel",
                avatar="https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=400&auto=format&fit=crop",
                category="Social & Content",
                service="Viral Reels & Omni-Channel Content",
                rating=5,
                date="October 2025",
                comment="Their creative team doesn't just make aesthetic graphics; they understand hook rates, watch-time psychology, and high-converting editorial calendars. Our Instagram and LinkedIn engagement multiplied 6-fold within the first month alone.",
                metrics="6.2x Social Engagement Growth",
                highlight="6.2x social engagement jump via viral reels",
                verified=True,
                approved=True,
                likes_count=37,
                work_slug="lumina-viral-reels-campaign",
            ),
            ClientReview(
                slug="arjun-apex",
                name="Arjun Nambiar",
                role="Co-Founder & VP Product",
                company="Apex Cloud Infrastructure",
                avatar="https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?q=80&w=400&auto=format&fit=crop",
                category="Web Solutions",
                service="Headless Web Experience & CMS",
                rating=5,
                date="September 2025",
                comment="Clean code, zero bloat, and insane attention to micro-animations. Our engineering team was blown away by their headless architecture and component reusability. It feels like browsing lazy.so or Stripe — pure perfection.",
                metrics="99.8% Core Web Vitals",
                highlight="Stripe-level micro-animations & 99.8% Core Vitals",
                verified=True,
                approved=True,
                likes_count=29,
                work_slug="websites",
            ),
            ClientReview(
                slug="meera-zeta",
                name="Meera Sengupta",
                role="Senior Director of Growth",
                company="Zeta Commerce Platforms",
                avatar="https://images.unsplash.com/photo-1544005313-94ddf0286df2?q=80&w=400&auto=format&fit=crop",
                category="App Development",
                service="Mobile E-Commerce & Checkout Suite",
                rating=5,
                date="August 2025",
                comment="Checkout abandonment dropped by 28% after they rebuilt our mobile checkout flow with one-tap payment sheet integrations. Their sprint communication and 2-round SLA review process made delivery seamless.",
                metrics="-28% Cart Abandonment Rate",
                highlight="-28% cart abandonment with Apple Pay & Google Pay",
                verified=True,
                approved=True,
                likes_count=25,
                work_slug="app-development",
            ),
        ]
        db.add_all(reviews)

    if db.query(BlogPost).count() == 0:
        blogs = [
            BlogPost(
                slug="why-short-form-video-editing-drives-6x-social-retention",
                title="How Precision Video Editing & 3-Second Hooks Multiply Social Media Retention by 6.2x",
                excerpt="Discover our in-house 4K studio editing workflow: from kinetic typography and J-cuts to audio foley engineering that turns passive scrollers into high-intent buyers.",
                content="""In today's attention economy, the first 2.5 seconds of a vertical video determine 80% of its organic reach. At **Aspiring Media Solutions**, our video editing and social media handling teams studied over 450+ viral reels across Instagram, YouTube Shorts, and LinkedIn video feeds to engineer a repeatable retention framework.

### 1. The 3-Second Visual & Audio Pattern Interrupt
Most brand videos fail because they open with a slow logo intro. Instead, high-converting edits begin mid-action with a bold visual hook, paired with crisp foley sound design and dynamic kinetic typography that anchors the viewer's eye.

### 2. Pacing, J-Cuts, and Sub-Second Micro-Transitions
Every 4 to 6 seconds, the visual frame must evolve—whether through a subtle camera punch-in, a B-roll overlay shot in our in-house 4K soundstage, or an interactive data callout. By using J-cuts (where the audio of the next scene arrives 0.3 seconds before the visual cut), the viewer's brain stays locked into the narrative flow.

### 3. Color Grading for Brand Authority
Consistency builds subconscious trust. When we handle a client's monthly social media calendar, we build custom LUTs (Look-Up Tables) matched to their exact brand hex palette so every reel looks like a cinema-grade commercial rather than a generic template.""",
                category="Video Editing",
                tags=["Video Editing", "Viral Reels", "Social Media Growth", "4K Studio"],
                cover_image="https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?q=80&w=1200&auto=format&fit=crop",
                author_name="Aspiring Media Production Lead",
                author_role="Head of Video & Post-Production",
                read_time="4 min read",
                published=True,
                featured=True,
                views_count=342,
                published_date="November 2026",
            ),
            BlogPost(
                slug="sub-second-web-development-how-08s-load-times-double-b2b-leads",
                title="Sub-Second Web Architecture: Why Dropping Load Speed to 0.8s Increased Client RFQs by +240%",
                excerpt="A deep dive into how modern React + FastAPI + PostgreSQL architectures outperform legacy bloated templates in SEO rankings and direct lead conversion.",
                content="""When an enterprise buyer or D2C customer clicks your ad, every 100 milliseconds of page delay costs up to 7% in conversion drop-off. When we rebuilt the digital platform for **Cubix Control Systems**, our primary engineering KPI was simple: achieve a sub-second Largest Contentful Paint (LCP) while maintaining rich 3D visual interactivity.

### 1. Eliminating Third-Party Plugin Bloat
Legacy website builders load dozens of render-blocking scripts before showing a single headline. By architecting custom React frontends backed by an ultra-fast Python API and PostgreSQL database, we deliver 99.8% Core Web Vitals out of the box.

### 2. Frictionless Conversion Funnels
A beautiful website is an expense if it doesn't capture leads. We replace multi-page contact mazes with interactive command palettes (`⌘K`), instant package selectors, and 3-step onboarding flows that let clients book discovery calls in under 45 seconds.

### 3. Technical SEO Built into the DOM
Clean semantic markup, automated OpenGraph meta tags, and lightning-fast mobile responsiveness signal to Google that your domain is the authoritative leader in your category.""",
                category="Website Development",
                tags=["Website Development", "React", "Technical SEO", "Conversion Rate"],
                cover_image="https://images.unsplash.com/photo-1460925895917-afdab827c52f?q=80&w=1200&auto=format&fit=crop",
                author_name="Aspiring Media Engineering",
                author_role="Lead Full-Stack Architect",
                read_time="5 min read",
                published=True,
                featured=True,
                views_count=289,
                published_date="November 2026",
            ),
            BlogPost(
                slug="social-media-handling-playbook-for-founders-and-d2c-brands",
                title="The 2026 Social Media Handling Playbook: Turning Content Calendars into Predictable Revenue",
                excerpt="Posting random graphics no longer works. Learn how we structure 12+ monthly posts, studio reels, and paid amplification to scale ROAS from 1.4x to 4.2x.",
                content="""Many businesses treat social media management as a checkbox—posting three static festival graphics a week and wondering why inbound leads remain flat. True social media handling combines editorial storytelling, community management, and data-driven performance marketing.

### 1. The 4-Pillar Monthly Content Matrix
Every monthly calendar we run balances four distinct content pillars:
- **Viral Discovery Reels (40%)**: Short-form video engineered to reach non-followers.
- **Educational Carousels (25%)**: Deep-dive swipeable guides that drive saves and shares.
- **Client Proof & Case Studies (20%)**: Real before-and-after metrics and video testimonials.
- **Direct Offer & Lead Magnet Posts (15%)**: Clear calls-to-action that move followers into your sales pipeline.

### 2. Batch Filming in One Monthly Studio Session
Instead of disrupting a founder's schedule every day, our clients visit our in-house 4K Video & Photo Studio once a month for a turnkey 3-hour shoot. We script, light, direct, and edit the entire month's video pipeline in 48 hours.""",
                category="Social Media Handling",
                tags=["Social Media Handling", "Content Calendar", "ROAS", "Brand Strategy"],
                cover_image="https://images.unsplash.com/photo-1611162616305-c69b3fa7fbe0?q=80&w=1200&auto=format&fit=crop",
                author_name="Aspiring Media Growth Team",
                author_role="Social & Performance Director",
                read_time="4 min read",
                published=True,
                featured=False,
                views_count=215,
                published_date="October 2026",
            ),
        ]
        db.add_all(blogs)

    if db.query(ServicePackage).count() == 0:
        packages = [
            ServicePackage(
                slug="brand-starter",
                name="Brand Starter",
                billing_type="One-time",
                price_indicator="Custom One-Time Scope",
                recommended_for="New ventures & rapid rebranding",
                inclusions=[
                    "Comprehensive logo suite (Primary, Secondary, Monogram)",
                    "Complete Brand Guidelines (Color, Typography, Voice)",
                    "Executive stationery & presentation templates",
                    "Basic high-converting website landing page",
                    "Two rounds of creative revisions included",
                ],
                highlight=False,
                tag="Foundation",
                sort_order=1,
            ),
            ServicePackage(
                slug="growth-web-seo",
                name="Growth Web + SEO",
                billing_type="One-time + Monthly",
                price_indicator="Project + Retainer",
                recommended_for="Businesses seeking consistent inbound organic leads",
                inclusions=[
                    "Full custom responsive website (Desktop / Tablet / Mobile)",
                    "Full technical SEO audit & site speed optimisation",
                    "6 high-intent keywords per month with content strategy",
                    "Analytics, conversion goals & heatmaps setup",
                    "Monthly rank tracking & organic performance review",
                ],
                highlight=False,
                tag="Inbound Engine",
                sort_order=2,
            ),
            ServicePackage(
                slug="social-booster",
                name="Social Booster",
                billing_type="Monthly",
                price_indicator="Monthly Retainer",
                recommended_for="Active brand building & audience retention",
                inclusions=[
                    "Strategic monthly content calendar",
                    "12 high-impact posts & short-form video reels per month",
                    "Paid social campaign management (ad spend extra)",
                    "Active community management & comment monitoring",
                    "Monthly engagement & viral growth reports",
                ],
                highlight=False,
                tag="Social Presence",
                sort_order=3,
            ),
            ServicePackage(
                slug="performance",
                name="Performance",
                billing_type="Monthly",
                price_indicator="Monthly Growth Retainer",
                recommended_for="E-Commerce & B2B seeking predictable ROI",
                inclusions=[
                    "Full-funnel Paid Search (Google) + Social Ads (Meta/LinkedIn)",
                    "Targeted audience segmentation & creative A/B testing",
                    "Conversion rate optimisation & dedicated landing page audits",
                    "Advanced pixel, offline conversions & CAPI tracking",
                    "Real-time KPI dashboard & weekly/monthly reports",
                ],
                highlight=False,
                tag="Revenue Scale",
                sort_order=4,
            ),
            ServicePackage(
                slug="content-studio-pack",
                name="Content + Studio Pack",
                billing_type="Monthly",
                price_indicator="Flagship Monthly Suite",
                recommended_for="Brands wanting premium in-house visual assets without the agency markup",
                inclusions=[
                    "Integrates 1 in-house studio shoot per month",
                    "Curated edited assets for social media and website",
                    "Full turnkey direction, lighting, pro audio & 4K capture",
                    "Rapid turnaround synced with your social publishing calendar",
                    "Headshots, product macro shoots, or executive interview reels",
                ],
                highlight=True,
                tag="Most Popular",
                sort_order=5,
            ),
        ]
        db.add_all(packages)

    if db.query(CaseStudyItem).count() == 0:
        cases = [
            CaseStudyItem(
                client="E-Commerce Scale-up (D2C Brand)",
                category="D2C Brand Scaling",
                description="Overhauled product branding, rebuilt responsive storefront, and deployed targeted PPC campaigns.",
                metrics=[
                    {"label": "ROAS (Before)", "value": "1.4x", "type": "baseline"},
                    {"label": "ROAS (After)", "value": "4.2x", "type": "surge", "highlight": True},
                    {"label": "Conversion Rate", "value": "+182%", "type": "growth"},
                ],
                summary="3x increase in blended ad efficiency with automated remarketing and modernized brand guidelines.",
                sort_order=1,
            ),
            CaseStudyItem(
                client="Professional Services (B2B Lead Gen)",
                category="B2B Executive Positioning",
                description="SEO technical restructuring and thought-leadership studio reel production for executive visibility.",
                metrics=[
                    {"label": "Organic Traffic", "value": "+240%", "type": "surge", "highlight": True},
                    {"label": "Qualified Leads", "value": "3.8x", "type": "surge", "highlight": True},
                    {"label": "Cost Per Lead", "value": "-45%", "type": "growth"},
                ],
                summary="Secured top-3 rankings across high-intent industry terms and quadrupled client consultation inquiries.",
                sort_order=2,
            ),
        ]
        db.add_all(cases)

    if db.query(ServiceOffering).count() == 0:
        services = [
            ServiceOffering(
                slug="branding",
                legacy_id="branding",
                number="01",
                title="Branding & Visual Identity",
                short_title="Branding & Identity",
                badge="Core Service",
                icon="Palette",
                short_desc="Polished logo suites, typography systems, brand manuals, and omnichannel collateral.",
                hero_headline="Build an Unforgettable Brand Identity That Commands Trust.",
                hero_subheadline="We craft cohesive visual identities, 120-page brand guidelines, and showroom/digital design systems that turn visitors into loyal customers across every touchpoint.",
                deliverables=[
                    "Comprehensive brand audit & competitor positioning",
                    "Primary, secondary & monogram logo suite",
                    "Typography hierarchy & dark/light color architecture",
                    "Complete brand guidelines documentation manual",
                    "Executive stationery & pitch presentation templates",
                    "Omnichannel social media & print collateral kits",
                ],
                benefits="Consistent, executive-grade presentation across digital and physical channels raises perceived value, builds immediate credibility, and lifts campaign conversion rates.",
                kpis=[{"label": "Brand Consistency", "value": "100%"}, {"label": "Retail Touchpoints", "value": "450+"}, {"label": "Revision Rounds", "value": "2 Included"}],
                tools=["Figma", "Adobe Illustrator", "Photoshop", "InDesign", "Design Tokens"],
                tags=["Logo Suite", "Brand Guidelines", "Design System"],
                image="https://images.unsplash.com/photo-1542744094-3a31f272c490?q=80&w=1200&auto=format&fit=crop",
                work_keywords=["brand", "identity", "hindware"],
                review_keywords=["brand", "identity", "guideline"],
                blog_keywords=["brand", "strategy", "identity"],
                faqs=[
                    {"q": "What files do we receive after branding is finalized?", "a": "You receive 100% IP ownership including editable vector source files (AI, SVG, EPS), web-ready PNGs, hex/CMYK palettes, and a complete PDF Brand Guidelines manual."},
                    {"q": "How long does a full brand identity project take?", "a": "Typical brand identity sprints take 2–3 weeks from discovery workshop to final guidelines delivery, including two structured revision rounds."},
                ],
                sort_order=1,
            ),
            ServiceOffering(
                slug="web-development",
                legacy_id="web",
                number="02",
                title="Website & Web Solutions",
                short_title="Website Development",
                badge="0.8s Load Speed",
                icon="Globe",
                short_desc="Sub-second responsive websites, custom React/FastAPI platforms, and conversion funnels.",
                hero_headline="High-Speed Websites Engineered to Convert Visitors Into Leads.",
                hero_subheadline="We design and build custom responsive web platforms with 99.8% Core Web Vitals, headless CMS backends, and frictionless RFQ lead capture funnels.",
                deliverables=[
                    "UX audit, user journey mapping & wireframing",
                    "Custom responsive UI design (Desktop, Tablet & Mobile)",
                    "Modern React / Vite / Next.js + Python FastAPI & PostgreSQL",
                    "Custom Admin CMS dashboard for zero-code updates",
                    "Core Web Vitals & sub-second speed optimization",
                    "GA4 analytics, pixel setup & technical SEO architecture",
                ],
                benefits="A blazing-fast, conversion-optimized website serves as the high-ROI destination for all your SEO, social, and paid ad campaigns—doubling qualified inbound inquiries.",
                kpis=[{"label": "Target Load Speed", "value": "0.8s LCP"}, {"label": "Core Web Vitals", "value": "99.8%"}, {"label": "Inbound RFQ Lift", "value": "+240%"}],
                tools=["React 19", "Tailwind CSS", "Python FastAPI", "PostgreSQL", "Vite / Next.js"],
                tags=["Custom Web", "Admin CMS", "Core Web Vitals"],
                image="https://images.unsplash.com/photo-1518770660439-4636190af475?q=80&w=1200&auto=format&fit=crop",
                work_keywords=["web", "site", "platform"],
                review_keywords=["web", "site", "cms"],
                blog_keywords=["web", "react", "speed"],
                faqs=[
                    {"q": "Will we be able to update blogs, portfolio works, and reviews ourselves?", "a": "Yes! We build a clean custom Admin CMS backed by PostgreSQL so your team can publish content, upload photos, and manage leads without ever touching code."},
                    {"q": "Are your websites mobile-friendly and SEO-ready?", "a": "Every website is designed mobile-first with clean semantic HTML, fast image delivery, structured metadata, and 95+ Lighthouse performance scores."},
                ],
                sort_order=2,
            ),
            ServiceOffering(
                slug="app-development",
                legacy_id="app",
                number="03",
                title="Mobile App Development (iOS & Android)",
                short_title="Mobile App Development",
                badge="iOS & Android",
                icon="Smartphone",
                short_desc="Cross-platform React Native & Flutter mobile apps built from MVP to enterprise scale.",
                hero_headline="Scalable iOS & Android Mobile Apps Built for Performance.",
                hero_subheadline="Transform your product vision into thumb-friendly native and cross-platform mobile apps with biometric security, offline sync, and automated App Store & Play Store launches.",
                deliverables=[
                    "Product discovery, user flows & interactive Figma prototypes",
                    "Cross-platform iOS & Android engineering (React Native / Flutter)",
                    "Offline-first data synchronization & real-time APIs",
                    "Biometric FaceID / TouchID authentication & role security",
                    "One-tap checkout, payment gateway & push notifications",
                    "App Store & Google Play compliance, launch & SLA support",
                ],
                benefits="Go from concept to App Store launch in 8–12 weeks with clean, scalable architecture capable of handling 250K+ monthly active users seamlessly.",
                kpis=[{"label": "App Store Rating", "value": "4.9★"}, {"label": "Active Users Scaled", "value": "250K+ MAU"}, {"label": "MVP Launch Window", "value": "8–12 Wks"}],
                tools=["React Native", "Flutter", "TypeScript", "Python FastAPI", "PostgreSQL", "Firebase"],
                tags=["React Native", "Flutter", "iOS & Android"],
                image="https://images.unsplash.com/photo-1551650975-87deedd944c3?q=80&w=1200&auto=format&fit=crop",
                work_keywords=["app", "mobile", "ios", "android"],
                review_keywords=["app", "mobile", "checkout"],
                blog_keywords=["app", "web", "react"],
                faqs=[
                    {"q": "Should we build in React Native, Flutter, or Native iOS/Android?", "a": "During Discovery, we align on your exact requirements. For most startups and enterprises, React Native or Flutter cuts cost by 40% while delivering 60fps native feel on both iOS and Android."},
                    {"q": "Do you handle App Store and Google Play Store submission?", "a": "Yes—our team manages store assets, compliance checks, beta testing, and full production release on both Apple App Store and Google Play."},
                ],
                sort_order=3,
            ),
            ServiceOffering(
                slug="video-editing",
                legacy_id="video",
                number="04",
                title="Video Editing & Corporate Films",
                short_title="Video Editing & Films",
                badge="Cinematic 4K",
                icon="Film",
                short_desc="High-retention reels editing, kinetic typography, commercial ads & corporate films.",
                hero_headline="Cinema-Grade Video Editing & Commercial Films That Hold Attention.",
                hero_subheadline="From 3-second viral hooks and dynamic motion graphics to 4K corporate facility films and product demos—our in-house editors engineer videos built to convert.",
                deliverables=[
                    "High-retention short-form Reels, Shorts & TikTok editing",
                    "Kinetic typography, motion graphics & animated callouts",
                    "Custom brand color grading (LUTs) & studio foley sound design",
                    "Corporate films, founder stories & product showcase videos",
                    "Client testimonial & executive interview post-production",
                    "Multi-aspect exports (16:9 Web/YouTube, 9:16 Reels, 1:1 Feed)",
                ],
                benefits="Elevate campaign engagement and watch-time dramatically with broadcast-grade editing delivered in 48 hours from our in-house production pipeline.",
                kpis=[{"label": "Completion Rate", "value": "92%"}, {"label": "B2B Lead Lift", "value": "3.4x"}, {"label": "Edit Turnaround", "value": "48 Hours"}],
                tools=["Premiere Pro", "After Effects", "DaVinci Resolve", "4K ProRes", "Sound Design"],
                tags=["Viral Reels", "Commercials", "Motion Graphics"],
                image="https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?q=80&w=1200&auto=format&fit=crop",
                work_keywords=["video", "promotional", "film", "reel"],
                review_keywords=["video", "film", "studio", "reel"],
                blog_keywords=["video", "reel", "editing"],
                faqs=[
                    {"q": "Can we send raw footage to you for editing, or do you shoot it too?", "a": "Both! You can send us raw clips for fast 48-hour editing, or film directly inside our private 4K Video & Photo Studio in Kolkata."},
                ],
                sort_order=4,
            ),
            ServiceOffering(
                slug="social-media",
                legacy_id="social",
                number="05",
                title="Social Media Strategy & Handling",
                short_title="Social Media Handling",
                badge="6.2x Engagement",
                icon="Share2",
                short_desc="Monthly content calendars, viral reels, carousels, community management & growth.",
                hero_headline="Turn Your Social Media Channels Into a Predictable Growth Engine.",
                hero_subheadline="We take complete ownership of your Instagram, LinkedIn, YouTube, and Facebook presence—combining hook psychology, studio reels, and daily community management.",
                deliverables=[
                    "Platform-specific editorial & content pillar strategy",
                    "Monthly content calendar (12–20+ posts, reels & carousels)",
                    "Scripting, graphic design & short-form video production",
                    "Daily publishing, caption copywriting & hashtag optimization",
                    "Active community management & DM/comment engagement",
                    "Monthly reach, watch-time & lead-conversion reporting",
                ],
                benefits="Consistent, scroll-stopping storytelling builds authority, grows followers organically, and fuels your paid retargeting funnel.",
                kpis=[{"label": "Engagement Growth", "value": "6.2x"}, {"label": "Organic Reel Views", "value": "1.8M+"}, {"label": "Monthly Deliverables", "value": "12–20+ Posts"}],
                tools=["Instagram", "LinkedIn", "YouTube Shorts", "Meta Business Suite", "Analytics"],
                tags=["Content Calendar", "Viral Reels", "Community Growth"],
                image="https://images.unsplash.com/photo-1611162617474-5b21e879e113?q=80&w=1200&auto=format&fit=crop",
                work_keywords=["social", "reel", "lumina"],
                review_keywords=["social", "reel", "content"],
                blog_keywords=["social", "calendar", "reels"],
                faqs=[
                    {"q": "Do we approve the content calendar before posts go live?", "a": "Absolutely. You review and approve every planned calendar, script, and finished creative before anything goes live."},
                ],
                sort_order=5,
            ),
            ServiceOffering(
                slug="seo",
                legacy_id="seo",
                number="06",
                title="Search Engine Optimization (SEO)",
                short_title="SEO & Organic Growth",
                badge="+240% Traffic",
                icon="Search",
                short_desc="Technical SEO audits, keyword strategy, local Kolkata/India SEO & authority backlinks.",
                hero_headline="Rank #1 on Google and Capture High-Intent Inbound Leads.",
                hero_subheadline="Reduce your dependence on paid ads with compounding organic visibility. We fix crawl bottlenecks, optimize on-page architecture, and target buyer-intent keywords.",
                deliverables=[
                    "Full technical SEO audit, Core Web Vitals & indexation fixes",
                    "Deep competitor gap & buyer-intent keyword research",
                    "On-page metadata, schema markup & internal link architecture",
                    "High-intent SEO blog & landing page content roadmaps",
                    "Local SEO & Google Business Profile optimization",
                    "White-hat authority backlinks & monthly rank reporting",
                ],
                benefits="Builds sustainable, compounding search traffic that lowers overall customer acquisition cost month after month.",
                kpis=[{"label": "Organic Traffic Lift", "value": "+240%"}, {"label": "Qualified Leads", "value": "3.8x"}, {"label": "Cost Per Lead Drop", "value": "-45%"}],
                tools=["Google Search Console", "GA4", "Ahrefs / SEMrush", "Schema.org", "Screaming Frog"],
                tags=["Technical SEO", "Local SEO", "Top Rankings"],
                image="https://images.unsplash.com/photo-1571786256017-aee7a0c009b6?q=80&w=1200&auto=format&fit=crop",
                work_keywords=["web", "seo", "platform"],
                review_keywords=["seo", "organic", "traffic"],
                blog_keywords=["seo", "web", "speed"],
                faqs=[
                    {"q": "How soon do SEO results start showing?", "a": "Technical fixes and local SEO improvements often lift impressions within 30–45 days, while competitive keywords compound steadily over 3–6 months."},
                ],
                sort_order=6,
            ),
            ServiceOffering(
                slug="performance-marketing",
                legacy_id="ppc",
                number="07",
                title="Digital Advertising & Performance Marketing",
                short_title="Performance Ads (PPC)",
                badge="4.2x ROAS",
                icon="TrendingUp",
                short_desc="Full-funnel Google Ads, Meta Ads & LinkedIn campaigns engineered for predictable ROI.",
                hero_headline="Data-Driven Paid Ads Engineered to Scale ROAS to 4.2x.",
                hero_subheadline="Stop burning ad spend on low-intent clicks. We combine high-converting video creatives, dedicated landing pages, and CAPI conversion tracking to scale profitable revenue.",
                deliverables=[
                    "Full-funnel campaign architecture & budget allocation",
                    "Google Search, Shopping, YouTube, Meta & LinkedIn Ads",
                    "High-converting ad creatives & persuasive direct-response copy",
                    "Dedicated conversion-optimized landing pages",
                    "Server-side tracking (GA4, Meta CAPI & offline conversions)",
                    "Weekly A/B creative testing, bid tuning & ROI dashboards",
                ],
                benefits="Predictable, measurable lead flow and profitable revenue scaling anchored to real Cost-Per-Lead (CPL) and Return on Ad Spend (ROAS).",
                kpis=[{"label": "Blended ROAS", "value": "4.2x"}, {"label": "CPA Reduction", "value": "-42%"}, {"label": "Tracked Conversions", "value": "41.4k+"}],
                tools=["Google Ads", "Meta Ads Manager", "LinkedIn Ads", "GA4 + CAPI", "Looker Studio"],
                tags=["Meta Ads", "Google Ads", "Direct Response"],
                image="https://images.unsplash.com/photo-1551288049-bebda4e38f71?q=80&w=1200&auto=format&fit=crop",
                work_keywords=["promotional", "social", "web"],
                review_keywords=["performance", "seo", "roas", "cpa"],
                blog_keywords=["roas", "social", "web"],
                faqs=[
                    {"q": "Is ad spend included in the agency retainer?", "a": "Ad spend is billed directly by Google/Meta to your own ad account so you maintain 100% billing transparency and data ownership."},
                ],
                sort_order=7,
            ),
            ServiceOffering(
                slug="orm",
                legacy_id="orm",
                number="08",
                title="Online Reputation Management (ORM)",
                short_title="Reputation Management",
                badge="Trust Shield",
                icon="ShieldCheck",
                short_desc="24/7 brand monitoring, review generation systems, sentiment curation & crisis protection.",
                hero_headline="Protect Your Brand Trust & Turn Happy Customers Into 5-Star Proof.",
                hero_subheadline="Your online reputation decides whether prospects call you or your competitor. We monitor mentions 24/7, grow verified 5-star reviews, and safeguard brand sentiment.",
                deliverables=[
                    "24/7 review & brand sentiment monitoring across platforms",
                    "Automated positive review generation funnels & QR/link flows",
                    "Pre-approved executive crisis response playbooks",
                    "Negative search result suppression via positive PR assets",
                    "Google Business, Trustpilot & industry directory optimization",
                    "Monthly reputation health & sentiment analytics reports",
                ],
                benefits="Higher trust scores directly improve ad click-through rates, inbound call volume, and enterprise deal closing rates.",
                kpis=[{"label": "Trust Index", "value": "99.4%"}, {"label": "Monitoring", "value": "24/7 Active"}, {"label": "Avg. Client Rating", "value": "4.9★+"}],
                tools=["Google Business", "Review Funnels", "Sentiment Alerts", "PR Publishing"],
                tags=["Brand Protection", "Review Growth", "Crisis Shield"],
                image="https://images.unsplash.com/photo-1563986768609-322da13575f3?q=80&w=1200&auto=format&fit=crop",
                work_keywords=["brand", "web"],
                review_keywords=["brand", "seo", "web"],
                blog_keywords=["brand", "social"],
                faqs=[
                    {"q": "How do you help us get more authentic 5-star reviews?", "a": "We deploy clean 1-click review collection links and automated follow-ups that make it effortless for happy clients to leave genuine feedback."},
                ],
                sort_order=8,
            ),
            ServiceOffering(
                slug="4k-studio",
                legacy_id="studio",
                number="09",
                title="In-House 4K Video & Photo Studio",
                short_title="In-House 4K Studio",
                badge="Kolkata Studio",
                icon="Camera",
                short_desc="Turnkey 4K cinematography, pro lighting, executive headshots, product macro & reels shoots.",
                hero_headline="Private In-House 4K Video & Photo Studio in Kolkata.",
                hero_subheadline="Eliminate external production delays and agency markups. Shoot executive interviews, healthcare reels, product macro footage, and batch social content under one roof.",
                deliverables=[
                    "Multi-cam 4K ProRes 60fps & 120fps slow-motion capture",
                    "Dual key softbox lighting, RGB accents & blackout soundstage",
                    "Broadcast wireless lavalier & boom studio audio recording",
                    "4K teleprompter setup for founders, doctors & educators",
                    "Macro product photography & culinary overhead filming rig",
                    "End-to-end direction + rapid 48-hour edited delivery",
                ],
                benefits="Batch-record an entire month's content in a single 3-hour studio session at BB 71, Shantipally, Rajdanga, Kolkata—with zero third-party studio markups.",
                kpis=[{"label": "Capture Quality", "value": "4K 60fps"}, {"label": "Turnaround", "value": "48 Hours"}, {"label": "Reschedule Policy", "value": "24h Free"}],
                tools=["4K Cinema Cameras", "Macro 100mm Rig", "Teleprompter", "Wireless Audio", "Softbox Array"],
                tags=["4K Soundstage", "Product Shoots", "Executive Reels"],
                image="https://images.unsplash.com/photo-1598899134739-24c46f58b8c0?q=80&w=1000&auto=format&fit=crop",
                work_keywords=["video", "promotional", "social", "film"],
                review_keywords=["studio", "video", "film"],
                blog_keywords=["video", "studio", "reels"],
                faqs=[
                    {"q": "Where is your In-House 4K Studio located?", "a": "Our office and studio are located at BB 71, Shantipally, Naskarhat, Rajdanga, Kolkata, 700107, West Bengal."},
                    {"q": "What if we need to reschedule our studio booking?", "a": "We offer a 100% refundable deposit and free rescheduling when notified at least 24 hours in advance."},
                ],
                sort_order=9,
            ),
        ]
        db.add_all(services)

    # Non-destructive backfill for existing seeded works & reviews so gallery photos,
    # video URLs, live work URLs ("See Me"), and review-to-work links are always populated.
    work_media_backfill = {
        "app-development": {
            "demo_url": "https://aspiringmediasolutions.in/services/app-development",
            "gallery_images": [
                "https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?q=80&w=1200&auto=format&fit=crop",
                "https://images.unsplash.com/photo-1555774698-0b77e0d5fac6?q=80&w=1200&auto=format&fit=crop",
            ],
        },
        "promotional-videos": {
            "demo_url": "https://cubixcontrols.com",
            "video_url": "https://www.youtube.com/watch?v=aqz-KE-bpKQ",
            "gallery_images": [
                "https://images.unsplash.com/photo-1492691527719-9d1e07e534b4?q=80&w=1200&auto=format&fit=crop",
                "https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?q=80&w=1200&auto=format&fit=crop",
            ],
        },
        "websites": {
            "demo_url": "https://cubixcontrols.com",
            "gallery_images": [
                "https://images.unsplash.com/photo-1460925895917-afdab827c52f?q=80&w=1200&auto=format&fit=crop",
                "https://images.unsplash.com/photo-1581291518857-4e27b48ff24e?q=80&w=1200&auto=format&fit=crop",
            ],
        },
        "branding": {
            "demo_url": "https://www.hindwarehomes.com",
            "gallery_images": [
                "https://images.unsplash.com/photo-1507679799987-c73779587ccf?q=80&w=1200&auto=format&fit=crop",
                "https://images.unsplash.com/photo-1522542550221-31fd19575a2d?q=80&w=1200&auto=format&fit=crop",
            ],
        },
        "lumina-viral-reels-campaign": {
            "demo_url": "https://aspiringmediasolutions.in/services/social-media",
            "video_url": "https://www.youtube.com/watch?v=aqz-KE-bpKQ",
            "gallery_images": [
                "https://images.unsplash.com/photo-1598899134739-24c46f58b8c0?q=80&w=1200&auto=format&fit=crop",
                "https://images.unsplash.com/photo-1611162616305-c69b3fa7fbe0?q=80&w=1200&auto=format&fit=crop",
            ],
        },
    }
    for slug, patch in work_media_backfill.items():
        w = db.query(PortfolioWork).filter(PortfolioWork.slug == slug).first()
        if not w:
            continue
        if not w.gallery_images:
            w.gallery_images = patch["gallery_images"]
        if not w.demo_url or w.demo_url == "cubixcontrols.com":
            w.demo_url = patch["demo_url"]
        if patch.get("video_url") and not w.video_url:
            w.video_url = patch["video_url"]

    review_work_backfill = {
        "kavita-somany": "promotional-videos",
        "vikram-logisync": "websites",
    }
    for r_slug, w_slug in review_work_backfill.items():
        r = db.query(ClientReview).filter(ClientReview.slug == r_slug).first()
        if r and not r.work_slug:
            r.work_slug = w_slug

    db.commit()
    seed_homepage_reviews(db)
    seed_team_members(db)


def seed_homepage_reviews(db: Session):
    """
    One-time migration of the three homepage spotlight reviews (previously hard-coded in
    ClientSaySection.jsx) into the database, so they can be edited from /admin/reviews.
    Runs only while no review holds a homepage slot and the Telecaller review doesn't exist yet,
    so clearing slots in the admin dashboard is never undone on restart.
    """
    if db.query(ClientReview).filter(ClientReview.homepage_slot.isnot(None)).count():
        return
    if db.query(ClientReview).filter(ClientReview.slug == "innovation-education-telecaller").first():
        return

    telecaller = ClientReview(
        slug="innovation-education-telecaller",
        name="Innovation Education Lead",
        role="Director",
        company="Innovation Education",
        avatar="/media/innovation-education-client.webp",
        category="App Development",
        service="Telecaller App",
        rating=5,
        date="Latest Review",
        comment=(
            "Dummy review content for Innovation Education's Telecaller App — Aspiring Media Solutions "
            "delivered a fast, intuitive calling workflow with smart lead follow-ups and clear daily "
            "reporting that helped our team stay organized and responsive."
        ),
        metrics="2.8x Calling Efficiency",
        highlight="Custom Telecaller App for Innovation Education",
        verified=True,
        approved=True,
        likes_count=32,
        work_photos=[
            "/media/telecaller-screen-1-dashboard.jpg",
            "/media/telecaller-screen-2-dialer.jpg",
            "/media/telecaller-screen-3-attendance.jpg",
            "/media/telecaller-screen-4-mywork.jpg",
        ],
        work_photo="/media/telecaller-screen-1-dashboard.jpg",
        work_videos=[],
        website_url="https://aspiringmediasolutions.in/services/app-development",
        project_title="Telecaller App — Smart Lead & Counselor Calling Suite",
        project_tagline="High-speed Android & iOS telecalling CRM with automated lead queues & follow-up tracking",
        project_badge="Telecaller App",
        project_description=(
            "Custom Telecaller App engineered for education counselors with one-tap auto-dialing, call "
            "status tagging, instant WhatsApp follow-ups, and live manager analytics."
        ),
        project_highlights=[
            "One-Tap Auto Dialer",
            "Automated Follow-Up Alerts",
            "Counselor Performance Dashboard",
            "Instant CRM Lead Sync",
        ],
        media_display="mobile",
        homepage_slot=1,
    )
    db.add(telecaller)

    for slug, slot in (("priya-cubix", 2), ("rajesh-hindware", 3)):
        r = db.query(ClientReview).filter(ClientReview.slug == slug).first()
        if r:
            r.homepage_slot = slot

    db.commit()


def seed_team_members(db: Session):
    if db.query(TeamMember).count() > 0:
        return
    db.add_all(
        [
            TeamMember(
                name="Founder & Creative Director",
                role="Founder & Strategy Lead",
                department="Leadership",
                bio="Leads client strategy, creative direction, and business growth plans across websites, apps, and brand campaigns.",
                photo="https://images.unsplash.com/photo-1560250097-0b93528c311a?q=80&w=600&auto=format&fit=crop",
                experience="8+ Years",
                sort_order=1,
                active=True,
            ),
            TeamMember(
                name="Head of Video & 4K Studio",
                role="Senior Director & Video Editor",
                department="4K Studio & Reels",
                bio="Directs studio shoots, reels, and commercial promo films at our Kolkata 4K studio with fast 48-hour delivery.",
                photo="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=600&auto=format&fit=crop",
                experience="6+ Years",
                sort_order=2,
                active=True,
            ),
            TeamMember(
                name="Lead Web & App Engineer",
                role="Full-Stack & Mobile Developer",
                department="Web & Mobile Apps",
                bio="Builds fast business websites, custom admin panels, and Android/iOS apps like the Telecaller App.",
                photo="https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?q=80&w=600&auto=format&fit=crop",
                experience="6+ Years",
                sort_order=3,
                active=True,
            ),
            TeamMember(
                name="Social Media & Ads Lead",
                role="Growth & Performance Manager",
                department="Marketing & Ads",
                bio="Manages monthly social calendars, Google rankings, and profitable Meta & Google Ad campaigns.",
                photo="https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?q=80&w=600&auto=format&fit=crop",
                experience="5+ Years",
                sort_order=4,
                active=True,
            ),
        ]
    )
    db.commit()
