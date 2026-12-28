from datetime import datetime, timezone
from sqlalchemy import Column, Integer, String, Text, Boolean, Float, DateTime, JSON
from database import Base


def utcnow():
    return datetime.now(timezone.utc)


def current_month_year():
    return datetime.now().strftime("%B %Y")


def current_iso_date():
    return datetime.now().strftime("%Y-%m-%d")


class AdminSession(Base):
    __tablename__ = "admin_sessions"

    id = Column(Integer, primary_key=True, index=True)
    token_hash = Column(String(64), unique=True, index=True, nullable=False)
    expires_at = Column(DateTime, nullable=False)
    created_at = Column(DateTime, default=utcnow)


class PortfolioWork(Base):
    __tablename__ = "portfolio_works"

    id = Column(Integer, primary_key=True, index=True)
    slug = Column(String(120), unique=True, index=True, nullable=False)
    category = Column(String(100), index=True, nullable=False)  # Video Editing, Social Media, Websites, App Development, Branding, Promotional Videos
    category_index = Column(Integer, default=1)
    client = Column(String(150), nullable=False)
    title = Column(String(250), nullable=False)
    tagline = Column(String(350), nullable=False)
    deliverable = Column(Text, nullable=False)
    metrics = Column(String(200), nullable=False)
    badge = Column(String(100), default="Featured Work")
    year = Column(String(20), default="2025")
    os = Column(String(80), nullable=True)
    duration = Column(String(40), nullable=True)
    demo_url = Column(String(255), nullable=True)
    video_url = Column(String(500), nullable=True)  # YouTube/Vimeo/MP4 link for video editing showcase
    image = Column(String(500), nullable=False)
    gallery_images = Column(JSON, default=list)  # Additional project photos for lightbox gallery
    accent = Column(String(120), default="from-purple-500/20 to-indigo-500/5")
    aspect_ratio = Column(String(50), default="video")  # mobile, video, browser, showcase
    highlights = Column(JSON, default=list)  # list of strings
    color_palette = Column(JSON, default=list)  # list of hex strings
    is_featured_on_scroll = Column(Boolean, default=True)
    created_at = Column(DateTime, default=utcnow)


class ClientReview(Base):
    __tablename__ = "client_reviews"

    id = Column(Integer, primary_key=True, index=True)
    slug = Column(String(120), unique=True, index=True, nullable=False)
    name = Column(String(150), nullable=False)
    role = Column(String(150), nullable=False)
    company = Column(String(150), nullable=False)
    avatar = Column(Text, nullable=False)
    category = Column(String(100), index=True, nullable=False)  # Video & Studio, App Development, Web Solutions, Branding, SEO & Performance, Social & Content
    service = Column(String(180), nullable=False)
    rating = Column(Integer, default=5)
    date = Column(String(60), default=current_month_year)
    comment = Column(Text, nullable=False)
    metrics = Column(String(180), nullable=False)
    highlight = Column(String(250), nullable=False)
    verified = Column(Boolean, default=True)
    approved = Column(Boolean, default=True)  # False when submitted by client via public link until admin approves
    likes_count = Column(Integer, default=12)
    work_slug = Column(String(120), nullable=True)  # Links to a PortfolioWork slug
    client_photo = Column(Text, nullable=True)  # Uploaded client photo URL (shown in review lightbox)
    work_photo = Column(Text, nullable=True)  # First work photo URL (kept for compatibility)
    work_photos = Column(JSON, default=list)  # All uploaded work photo URLs
    work_video = Column(Text, nullable=True)  # Uploaded work video URL
    website_url = Column(String(500), nullable=True)
    youtube_url = Column(String(500), nullable=True)
    work_videos = Column(JSON, default=list)  # All project video URLs (uploaded files or YouTube/Vimeo links)
    homepage_slot = Column(Integer, nullable=True, index=True)  # 1-3 = shown on the homepage spotlight in that order
    project_title = Column(String(250), nullable=True)  # Project shown on the review card / media page
    project_tagline = Column(String(350), nullable=True)
    project_badge = Column(String(100), nullable=True)
    project_description = Column(Text, nullable=True)
    project_highlights = Column(JSON, default=list)
    media_display = Column(String(30), default="standard")  # standard | mobile (phone-screen style photos)
    created_at = Column(DateTime, default=utcnow)


class BlogPost(Base):
    __tablename__ = "blog_posts"

    id = Column(Integer, primary_key=True, index=True)
    slug = Column(String(180), unique=True, index=True, nullable=False)
    title = Column(String(280), nullable=False)
    excerpt = Column(Text, nullable=False)
    content = Column(Text, nullable=False)  # Markdown / Rich paragraphs
    category = Column(String(100), index=True, nullable=False)  # Video Editing, Social Media, Web & App Dev, SEO & Performance, Brand Strategy
    tags = Column(JSON, default=list)
    cover_image = Column(String(500), nullable=False)
    video_embed_url = Column(String(500), nullable=True)
    author_name = Column(String(120), default="Aspiring Media Editorial")
    author_role = Column(String(120), default="Creative & Growth Strategy")
    read_time = Column(String(40), default="4 min read")
    published = Column(Boolean, default=True)
    featured = Column(Boolean, default=False)
    views_count = Column(Integer, default=0)
    published_date = Column(String(60), default=current_iso_date)
    expires_at = Column(String(60), nullable=True)  # Optional YYYY-MM-DD auto-remove date
    updated_at = Column(String(60), nullable=True)
    created_at = Column(DateTime, default=utcnow)


class ServicePackage(Base):
    __tablename__ = "service_packages"

    id = Column(Integer, primary_key=True, index=True)
    slug = Column(String(100), unique=True, index=True, nullable=False)
    name = Column(String(150), nullable=False)
    billing_type = Column(String(80), nullable=False)  # One-time, Monthly, One-time + Monthly
    price_indicator = Column(String(100), default="Custom Quote")
    recommended_for = Column(String(280), nullable=False)
    inclusions = Column(JSON, default=list)
    highlight = Column(Boolean, default=False)
    tag = Column(String(80), default="Core Suite")
    sort_order = Column(Integer, default=1)


class CaseStudyItem(Base):
    __tablename__ = "case_studies"

    id = Column(Integer, primary_key=True, index=True)
    client = Column(String(180), nullable=False)
    category = Column(String(120), nullable=False)
    description = Column(Text, nullable=False)
    metrics = Column(JSON, default=list)  # list of {label, value, type, highlight}
    summary = Column(Text, nullable=False)
    sort_order = Column(Integer, default=1)


class OnboardingSubmission(Base):
    __tablename__ = "onboarding_submissions"

    id = Column(Integer, primary_key=True, index=True)
    selected_package = Column(String(180), nullable=False)
    client_name = Column(String(150), nullable=False)
    company_name = Column(String(180), nullable=False)
    client_email = Column(String(180), nullable=False)
    client_phone = Column(String(80), nullable=False)
    discovery_date = Column(String(60), nullable=True)
    brand_hex_codes = Column(String(200), nullable=True)
    brand_notes = Column(Text, nullable=True)
    signature_type = Column(String(30), default="draw")  # draw or type
    signature_data = Column(Text, nullable=True)  # Base64 PNG data URL or typed name
    source = Column(String(80), default="website_form")  # timed_contact_popup, hero_form, service_page, onboarding_modal
    page_path = Column(String(200), default="/")
    status = Column(String(50), default="new")  # new, contacted, discovery_scheduled, onboarded
    created_at = Column(DateTime, default=utcnow)


class ReviewInvite(Base):
    __tablename__ = "review_invites"

    id = Column(Integer, primary_key=True, index=True)
    code = Column(String(20), unique=True, index=True, nullable=False)
    client_name = Column(String(150), default="")
    company = Column(String(150), default="")
    service = Column(String(180), default="Video Editing & Social Media Handling")
    category = Column(String(100), default="Video & Studio")
    created_at = Column(DateTime, default=utcnow)


class ServiceOffering(Base):
    __tablename__ = "service_offerings"

    id = Column(Integer, primary_key=True, index=True)
    slug = Column(String(100), unique=True, index=True, nullable=False)
    legacy_id = Column(String(60), nullable=True)
    number = Column(String(10), default="01")
    title = Column(String(200), nullable=False)
    short_title = Column(String(120), nullable=False)
    badge = Column(String(80), default="Core Service")
    icon = Column(String(60), default="Layers")
    short_desc = Column(String(350), nullable=False)
    hero_headline = Column(String(300), nullable=False)
    hero_subheadline = Column(Text, nullable=False)
    deliverables = Column(JSON, default=list)
    benefits = Column(Text, nullable=False)
    kpis = Column(JSON, default=list)
    tools = Column(JSON, default=list)
    tags = Column(JSON, default=list)
    image = Column(String(500), nullable=False)
    work_keywords = Column(JSON, default=list)
    review_keywords = Column(JSON, default=list)
    blog_keywords = Column(JSON, default=list)
    faqs = Column(JSON, default=list)
    sort_order = Column(Integer, default=1)


class TeamMember(Base):
    __tablename__ = "team_members"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(150), nullable=False)
    role = Column(String(150), nullable=False)
    department = Column(String(100), default="Leadership")
    bio = Column(Text, default="")
    photo = Column(Text, nullable=False)
    photo_pos_x = Column(Integer, default=50)  # 0..100 horizontal focal point (%)
    photo_pos_y = Column(Integer, default=50)  # 0..100 vertical focal point (%)
    photo_zoom = Column(Integer, default=100)  # 100..250 zoom percentage (%)
    experience = Column(String(60), default="")
    linkedin_url = Column(String(500), nullable=True)
    sort_order = Column(Integer, default=1)
    active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=utcnow)


class SiteSetting(Base):
    """Simple key/value store for admin-controlled site settings (e.g. team grid layout)."""
    __tablename__ = "site_settings"

    key = Column(String(100), primary_key=True)
    value = Column(Text, nullable=True)
    updated_at = Column(DateTime, default=utcnow, onupdate=utcnow)
