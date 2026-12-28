from typing import List, Optional, Any
from datetime import datetime
from pydantic import BaseModel, ConfigDict, Field, field_validator


class PortfolioWorkBase(BaseModel):
    slug: Optional[str] = None
    category: str
    category_index: Optional[int] = 1
    client: str
    title: str
    tagline: str
    deliverable: str
    metrics: str
    badge: Optional[str] = "Featured Work"
    year: Optional[str] = "2026"
    os: Optional[str] = None
    duration: Optional[str] = None
    demo_url: Optional[str] = None
    video_url: Optional[str] = None
    image: str
    gallery_images: List[str] = []
    accent: Optional[str] = "from-purple-500/20 to-indigo-500/5"
    aspect_ratio: Optional[str] = "video"  # mobile, video, browser, showcase
    highlights: List[str] = []
    color_palette: List[str] = []
    is_featured_on_scroll: Optional[bool] = True


class PortfolioWorkResponse(PortfolioWorkBase):
    id: int
    created_at: Optional[datetime] = None
    model_config = ConfigDict(from_attributes=True)


class ClientReviewBase(BaseModel):
    slug: Optional[str] = None
    name: str
    role: str
    company: str
    avatar: Optional[str] = "https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=400&auto=format&fit=crop"
    category: str
    service: str
    rating: int = 5
    date: Optional[str] = None
    comment: str
    metrics: Optional[str] = "100% Client Satisfaction"
    highlight: Optional[str] = "End-to-end agency execution"
    verified: Optional[bool] = True
    approved: Optional[bool] = True
    likes_count: Optional[int] = 15
    work_slug: Optional[str] = None
    client_photo: Optional[str] = None
    work_photo: Optional[str] = None
    work_photos: Optional[List[str]] = None
    work_video: Optional[str] = None
    website_url: Optional[str] = None
    youtube_url: Optional[str] = None
    work_videos: Optional[List[str]] = None
    homepage_slot: Optional[int] = None
    project_title: Optional[str] = None
    project_tagline: Optional[str] = None
    project_badge: Optional[str] = None
    project_description: Optional[str] = None
    project_highlights: Optional[List[str]] = None
    media_display: Optional[str] = "standard"
    invite_code: Optional[str] = None
    website: Optional[str] = None  # Honeypot anti-spam field


class HomepageSlotUpdate(BaseModel):
    slot: Optional[int] = None  # 1-3, or null to remove from the homepage


class ClientReviewResponse(ClientReviewBase):
    id: int
    created_at: Optional[datetime] = None
    model_config = ConfigDict(from_attributes=True)


class BlogPostBase(BaseModel):
    slug: Optional[str] = None
    title: str
    excerpt: str
    content: str
    category: str
    tags: List[str] = []
    cover_image: str
    video_embed_url: Optional[str] = None
    author_name: Optional[str] = "Aspiring Media Editorial"
    author_role: Optional[str] = "Creative & Growth Strategy"
    read_time: Optional[str] = None
    published: Optional[bool] = True
    featured: Optional[bool] = False
    published_date: Optional[str] = None
    expires_at: Optional[str] = None
    updated_at: Optional[str] = None


class BlogPostResponse(BlogPostBase):
    id: int
    views_count: int = 0
    created_at: Optional[datetime] = None
    model_config = ConfigDict(from_attributes=True)


class ServicePackageBase(BaseModel):
    slug: Optional[str] = None
    name: str
    billing_type: str
    price_indicator: Optional[str] = "Custom Quote"
    recommended_for: str
    inclusions: List[str] = []
    highlight: Optional[bool] = False
    tag: Optional[str] = "Core Suite"
    sort_order: Optional[int] = 1


class ServicePackageResponse(ServicePackageBase):
    id: int
    model_config = ConfigDict(from_attributes=True)


class CaseStudyBase(BaseModel):
    client: str
    category: str
    description: str
    metrics: List[Any] = []
    summary: str
    sort_order: Optional[int] = 1


class CaseStudyResponse(CaseStudyBase):
    id: int
    model_config = ConfigDict(from_attributes=True)


class OnboardingSubmissionCreate(BaseModel):
    selected_package: str = Field(..., min_length=1)
    client_name: str = Field(..., min_length=2)
    company_name: Optional[str] = "Website Visitor"
    client_email: Optional[str] = ""
    client_phone: str = Field(..., min_length=6)
    discovery_date: Optional[str] = ""
    brand_hex_codes: Optional[str] = ""
    brand_notes: Optional[str] = ""
    signature_type: Optional[str] = "draw"
    signature_data: Optional[str] = ""
    source: Optional[str] = "website_form"
    page_path: Optional[str] = "/"
    website: Optional[str] = None  # Honeypot anti-spam field

    @field_validator("client_name", "client_phone", "selected_package")
    @classmethod
    def must_not_be_blank(cls, value: str) -> str:
        cleaned = (value or "").strip()
        if not cleaned:
            raise ValueError("Field cannot be empty")
        return cleaned


class OnboardingSubmissionResponse(OnboardingSubmissionCreate):
    id: int
    status: str
    created_at: Optional[datetime] = None
    model_config = ConfigDict(from_attributes=True)


class ReviewInviteCreate(BaseModel):
    client_name: Optional[str] = ""
    company: Optional[str] = ""
    service: Optional[str] = "Video Editing & Social Media Handling"
    category: Optional[str] = "Video & Studio"


class ReviewInviteResponse(ReviewInviteCreate):
    code: str
    created_at: Optional[datetime] = None
    model_config = ConfigDict(from_attributes=True)


class ServiceOfferingUpdate(BaseModel):
    title: Optional[str] = None
    short_title: Optional[str] = None
    badge: Optional[str] = None
    short_desc: Optional[str] = None
    hero_headline: Optional[str] = None
    hero_subheadline: Optional[str] = None
    deliverables: Optional[List[str]] = None
    benefits: Optional[str] = None
    kpis: Optional[List[Any]] = None
    tools: Optional[List[str]] = None
    tags: Optional[List[str]] = None
    image: Optional[str] = None
    faqs: Optional[List[Any]] = None
    sort_order: Optional[int] = None


class ServiceOfferingResponse(BaseModel):
    id: int
    slug: str
    legacy_id: Optional[str] = None
    number: str
    title: str
    short_title: str
    badge: str
    icon: str
    short_desc: str
    hero_headline: str
    hero_subheadline: str
    deliverables: List[str] = []
    benefits: str
    kpis: List[Any] = []
    tools: List[str] = []
    tags: List[str] = []
    image: str
    work_keywords: List[str] = []
    review_keywords: List[str] = []
    blog_keywords: List[str] = []
    faqs: List[Any] = []
    sort_order: int = 1
    model_config = ConfigDict(from_attributes=True)


class TeamMemberBase(BaseModel):
    name: str
    role: str
    department: Optional[str] = "Leadership"
    bio: Optional[str] = ""
    photo: Optional[str] = "https://images.unsplash.com/photo-1560250097-0b93528c311a?q=80&w=600&auto=format&fit=crop"
    photo_pos_x: Optional[int] = Field(default=50, ge=0, le=100)
    photo_pos_y: Optional[int] = Field(default=50, ge=0, le=100)
    photo_zoom: Optional[int] = Field(default=100, ge=100, le=250)
    experience: Optional[str] = ""
    linkedin_url: Optional[str] = None
    sort_order: Optional[int] = 1
    active: Optional[bool] = True


class TeamMemberResponse(TeamMemberBase):
    id: int
    created_at: Optional[datetime] = None
    model_config = ConfigDict(from_attributes=True)


class TeamLayout(BaseModel):
    # rows = 0 means "show every team member" (no row limit)
    rows: int = Field(default=0, ge=0, le=50)
    per_row: int = Field(default=4, ge=1, le=6)
