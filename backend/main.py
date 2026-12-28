import os
import re
import uuid
import base64
import secrets
import hashlib
import hmac
import time
from collections import defaultdict, deque
from datetime import datetime, timedelta, timezone
from pathlib import Path
from typing import List, Optional
from fastapi import FastAPI, Depends, HTTPException, Header, Query, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from sqlalchemy import text
from sqlalchemy.orm import Session
from dotenv import load_dotenv

from database import engine, Base, get_db, ACTIVE_DB_ENGINE, SessionLocal
from models import (
    AdminSession,
    PortfolioWork,
    ClientReview,
    BlogPost,
    ServicePackage,
    CaseStudyItem,
    OnboardingSubmission,
    ReviewInvite,
    ServiceOffering,
    TeamMember,
    SiteSetting,
)
from schemas import (
    PortfolioWorkBase,
    PortfolioWorkResponse,
    ClientReviewBase,
    ClientReviewResponse,
    BlogPostBase,
    BlogPostResponse,
    ServicePackageBase,
    ServicePackageResponse,
    CaseStudyBase,
    CaseStudyResponse,
    OnboardingSubmissionCreate,
    OnboardingSubmissionResponse,
    ReviewInviteCreate,
    ReviewInviteResponse,
    HomepageSlotUpdate,
    ServiceOfferingUpdate,
    ServiceOfferingResponse,
    TeamMemberBase,
    TeamMemberResponse,
    TeamLayout,
)
from seed import seed_initial_data

BASE_DIR = Path(__file__).resolve().parent
load_dotenv(BASE_DIR / ".env")

ADMIN_PASSWORD = os.getenv("ADMIN_PASSWORD", "admin123")
AUTO_APPROVE_PUBLIC_REVIEWS = os.getenv("AUTO_APPROVE_PUBLIC_REVIEWS", "false").lower() == "true"

if ADMIN_PASSWORD == "admin123":
    print(
        "[Security Warning] ADMIN_PASSWORD is using the default 'admin123'. "
        "Set a strong ADMIN_PASSWORD in backend/.env before deploying to production!"
    )

# Create all tables & seed initial data on startup
Base.metadata.create_all(bind=engine)
with engine.begin() as conn:
    for col_name in ["expires_at", "updated_at"]:
        try:
            conn.execute(text(f"ALTER TABLE blog_posts ADD COLUMN {col_name} VARCHAR(60)"))
        except Exception:
            pass
    try:
        conn.execute(text("ALTER TABLE client_reviews ALTER COLUMN avatar TYPE TEXT"))
    except Exception:
        pass
    for col_name, col_type in [("source", "VARCHAR(80)"), ("page_path", "VARCHAR(200)")]:
        try:
            conn.execute(text(f"ALTER TABLE onboarding_submissions ADD COLUMN {col_name} {col_type}"))
        except Exception:
            pass
    try:
        conn.execute(text("ALTER TABLE portfolio_works ADD COLUMN gallery_images JSON"))
    except Exception:
        pass
for col_name, col_type in [
    ("client_photo", "TEXT"),
    ("work_photo", "TEXT"),
    ("work_photos", "JSON"),
    ("work_video", "TEXT"),
    ("website_url", "VARCHAR(500)"),
    ("youtube_url", "VARCHAR(500)"),
    ("work_videos", "JSON"),
    ("homepage_slot", "INTEGER"),
    ("project_title", "VARCHAR(250)"),
    ("project_tagline", "VARCHAR(350)"),
    ("project_badge", "VARCHAR(100)"),
    ("project_description", "TEXT"),
    ("project_highlights", "JSON"),
    ("media_display", "VARCHAR(30)"),
]:
    # Separate transaction per column: on PostgreSQL a failed ALTER (column exists)
    # aborts the surrounding transaction.
    try:
        with engine.begin() as conn:
            conn.execute(text(f"ALTER TABLE client_reviews ADD COLUMN {col_name} {col_type}"))
    except Exception:
        pass
for col_name, col_default in [
    ("photo_pos_x", 50),
    ("photo_pos_y", 50),
    ("photo_zoom", 100),
]:
    try:
        with engine.begin() as conn:
            conn.execute(text(f"ALTER TABLE team_members ADD COLUMN {col_name} INTEGER DEFAULT {col_default}"))
    except Exception:
        pass

with SessionLocal() as startup_db:
    seed_initial_data(startup_db)


MAX_AVATAR_BYTES = 30 * 1024  # 30 KB limit


def validate_review_avatar(avatar_value: Optional[str]):
    """
    If the client uploaded a photo as a Data URL, strictly enforce:
    - Format must be JPG (image/jpeg) or PNG (image/png)
    - Decoded file size must be <= 30 KB
    """
    if not avatar_value or not avatar_value.startswith("data:"):
        return
    match = re.match(r"^data:(image/(?:jpeg|jpg|png));base64,(.+)$", avatar_value, re.IGNORECASE | re.DOTALL)
    if not match:
        raise HTTPException(
            status_code=400,
            detail="Only JPG or PNG photo formats are allowed.",
        )
    try:
        raw_bytes = base64.b64decode(match.group(2), validate=True)
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid uploaded photo encoding.")
    if len(raw_bytes) > MAX_AVATAR_BYTES:
        size_kb = round(len(raw_bytes) / 1024, 1)
        raise HTTPException(
            status_code=400,
            detail=f"Photo size is {size_kb} KB. Maximum allowed photo size is 30 KB.",
        )


REVIEW_MEDIA_FIELDS = ("client_photo", "work_photo", "work_video", "website_url", "youtube_url")


def clean_optional_url(value: Optional[str]) -> Optional[str]:
    value = (value or "").strip()
    if not value:
        return None
    if value.lower().startswith(("javascript:", "data:text", "vbscript:")):
        raise HTTPException(status_code=400, detail="Invalid URL.")
    return value


def clean_url_list(values: Optional[List[str]]) -> List[str]:
    out: List[str] = []
    for v in values or []:
        url = clean_optional_url(v)
        if url and url not in out:
            out.append(url)
    return out


HOMEPAGE_SLOTS = (1, 2, 3)
REVIEW_TEXT_FIELDS = ("project_title", "project_tagline", "project_badge", "project_description")


def clean_homepage_slot(value) -> Optional[int]:
    if value in (None, "", 0, "0"):
        return None
    try:
        slot = int(value)
    except (TypeError, ValueError):
        raise HTTPException(status_code=400, detail="Homepage slot must be 1, 2 or 3.")
    if slot not in HOMEPAGE_SLOTS:
        raise HTTPException(status_code=400, detail="Homepage slot must be 1, 2 or 3.")
    return slot


def clean_media_display(value: Optional[str]) -> str:
    return "mobile" if (value or "").strip().lower() == "mobile" else "standard"


def clean_text_list(values: Optional[List[str]]) -> List[str]:
    return [v.strip() for v in (values or []) if v and v.strip()]


def assign_homepage_slot(db: Session, review: ClientReview, slot: Optional[int]):
    """Each homepage slot holds exactly one review: taking a slot frees it from any other review."""
    if slot is not None:
        db.query(ClientReview).filter(
            ClientReview.homepage_slot == slot, ClientReview.id != (review.id or -1)
        ).update({ClientReview.homepage_slot: None}, synchronize_session=False)
    review.homepage_slot = slot


def review_videos(r: ClientReview) -> List[str]:
    videos = list(r.work_videos or [])
    if r.work_video and r.work_video not in videos:
        videos.insert(0, r.work_video)
    return videos


def generate_short_code(length: int = 5) -> str:
    alphabet = "abcdefghjkmnpqrstuvwxyz23456789"
    return "".join(secrets.choice(alphabet) for _ in range(length))


def is_blog_currently_live(b: BlogPost) -> bool:
    """
    Checks if a blog post should be visible on the public frontend based on:
    1) published == True (not hidden/draft)
    2) published_date <= today (if YYYY-MM-DD formatted, supports future scheduling)
    3) expires_at is empty OR expires_at >= today (auto-removes expired campaign posts)
    """
    if not b.published:
        return False
    today_str = datetime.now().strftime("%Y-%m-%d")
    pub_date = (b.published_date or "").strip()
    if re.match(r"^\d{4}-\d{2}-\d{2}$", pub_date) and pub_date > today_str:
        return False
    exp_date = (getattr(b, "expires_at", None) or "").strip()
    if re.match(r"^\d{4}-\d{2}-\d{2}$", exp_date) and exp_date < today_str:
        return False
    return True

app = FastAPI(
    title="Aspiring Media Solutions — Backend API & CMS",
    description="FastAPI + PostgreSQL backend for managing Portfolio Works, Client Reviews, Blog Posts, Packages, and Onboarding Leads.",
    version="1.0.0",
)

DEFAULT_CORS_ORIGINS = [
    "https://aspiringmediasolutions.in",
    "https://www.aspiringmediasolutions.in",
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://localhost:4173",
    "http://127.0.0.1:4173",
]
_env_origins = os.getenv("CORS_ORIGINS", "").strip()
ALLOWED_ORIGINS = (
    [o.strip() for o in _env_origins.split(",") if o.strip()]
    if _env_origins
    else DEFAULT_CORS_ORIGINS
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allow_headers=["Authorization", "Content-Type"],
)

# ---------------------------------------------------------------------------
# Uploaded media (review client/work photos & videos)
# Files are written to UPLOAD_DIR (default backend/uploads) and served at /api/media/<file>.
# On hosts with an ephemeral filesystem, point UPLOAD_DIR at a persistent disk/volume.
# ---------------------------------------------------------------------------
UPLOAD_DIR = Path(os.getenv("UPLOAD_DIR", str(BASE_DIR / "uploads"))).resolve()
UPLOAD_DIR.mkdir(parents=True, exist_ok=True)
MAX_UPLOAD_IMAGE_BYTES = int(os.getenv("MAX_UPLOAD_IMAGE_MB", "100")) * 1024 * 1024
MAX_UPLOAD_VIDEO_BYTES = int(os.getenv("MAX_UPLOAD_VIDEO_MB", "200")) * 1024 * 1024
UPLOAD_TYPES = {
    "image/jpeg": ".jpg",
    "image/jpg": ".jpg",
    "image/png": ".png",
    "image/webp": ".webp",
    "image/gif": ".gif",
    "image/avif": ".avif",
    "image/bmp": ".bmp",
    "video/mp4": ".mp4",
    "video/webm": ".webm",
    "video/quicktime": ".mov",
}
app.mount("/api/media", StaticFiles(directory=str(UPLOAD_DIR)), name="media")


def _sniff_image_type(head: bytes):
    """Fallback format detection from magic bytes when a browser omits Content-Type."""
    if head.startswith(b"\xff\xd8\xff"):
        return "image/jpeg", ".jpg"
    if head.startswith(b"\x89PNG\r\n\x1a\n"):
        return "image/png", ".png"
    if len(head) >= 12 and head[:4] == b"RIFF" and head[8:12] == b"WEBP":
        return "image/webp", ".webp"
    if head.startswith((b"GIF87a", b"GIF89a")):
        return "image/gif", ".gif"
    if len(head) >= 12 and head[4:8] == b"ftyp" and head[8:12] in (b"avif", b"avis"):
        return "image/avif", ".avif"
    if head.startswith(b"BM"):
        return "image/bmp", ".bmp"
    return None, None


def slugify(text: str) -> str:
    slug = re.sub(r"[^a-zA-Z0-9]+", "-", text.lower()).strip("-")
    return slug or f"item-{uuid.uuid4().hex[:6]}"


# ---------------------------------------------------------------------------
# RATE LIMITER (Sliding window per client IP & bucket)
# ---------------------------------------------------------------------------
_rate_buckets: dict[str, deque] = defaultdict(deque)


def _client_ip(request: Request) -> str:
    forwarded = request.headers.get("x-forwarded-for", "")
    if forwarded:
        return forwarded.split(",")[0].strip()
    return request.client.host if request.client else "unknown"


def enforce_rate_limit(request: Request, bucket: str, max_requests: int, window_seconds: int):
    now = time.monotonic()
    key = f"{bucket}:{_client_ip(request)}"
    dq = _rate_buckets[key]
    cutoff = now - window_seconds
    while dq and dq[0] < cutoff:
        dq.popleft()
    if len(dq) >= max_requests:
        raise HTTPException(
            status_code=429,
            detail="Too many requests. Please wait a few minutes and try again.",
        )
    dq.append(now)


# ---------------------------------------------------------------------------
# ADMIN AUTH: password login -> DB-persisted SHA-256 hashed Bearer session token.
# Works safely across restarts and multi-worker uvicorn deployments.
# ---------------------------------------------------------------------------
ADMIN_SESSION_TTL = timedelta(minutes=int(os.getenv("ADMIN_SESSION_MINUTES", "120")))


def _hash_token(token: str) -> str:
    return hashlib.sha256(token.encode("utf-8")).hexdigest()


def _as_utc(dt: datetime) -> datetime:
    return dt.replace(tzinfo=timezone.utc) if dt.tzinfo is None else dt.astimezone(timezone.utc)


def _extract_bearer_token(authorization: Optional[str]) -> str:
    if authorization and authorization.lower().startswith("bearer "):
        return authorization[7:].strip()
    return ""


def _has_valid_admin_session(authorization: Optional[str], db: Session) -> bool:
    token = _extract_bearer_token(authorization)
    if not token:
        return False
    token_hash = _hash_token(token)
    session_row = db.query(AdminSession).filter(AdminSession.token_hash == token_hash).first()
    if not session_row:
        return False
    now = datetime.now(timezone.utc)
    if _as_utc(session_row.expires_at) <= now:
        db.delete(session_row)
        db.commit()
        return False
    return True


def verify_admin(
    authorization: Optional[str] = Header(default=None),
    db: Session = Depends(get_db),
):
    if not _has_valid_admin_session(authorization, db):
        raise HTTPException(status_code=401, detail="Not authenticated. Please log in again.")
    return True


# ---------------------------------------------------------------------------
# 1. SYSTEM & BOOTSTRAP ENDPOINT (Single-request load for entire frontend)
# ---------------------------------------------------------------------------
@app.get("/api/health")
def health_check(db: Session = Depends(get_db)):
    return {
        "status": "ok",
        "database_engine": ACTIVE_DB_ENGINE,
        "uploads_writable": os.access(UPLOAD_DIR, os.W_OK),
        "max_upload_image_mb": MAX_UPLOAD_IMAGE_BYTES // (1024 * 1024),
        "counts": {
            "works": db.query(PortfolioWork).count(),
            "reviews": db.query(ClientReview).filter(ClientReview.approved == True).count(),
            "pending_reviews": db.query(ClientReview).filter(ClientReview.approved == False).count(),
            "blogs": db.query(BlogPost).filter(BlogPost.published == True).count(),
            "packages": db.query(ServicePackage).count(),
            "leads": db.query(OnboardingSubmission).count(),
        },
    }


@app.post("/api/admin/login")
def admin_login(payload: dict, request: Request, db: Session = Depends(get_db)):
    enforce_rate_limit(request, "admin_login", max_requests=10, window_seconds=300)
    password = str(payload.get("password", ""))
    if not hmac.compare_digest(password.encode(), ADMIN_PASSWORD.encode()):
        raise HTTPException(status_code=401, detail="Incorrect admin password")

    now = datetime.now(timezone.utc)
    db.query(AdminSession).filter(AdminSession.expires_at <= now.replace(tzinfo=None)).delete(
        synchronize_session=False
    )
    token = secrets.token_urlsafe(32)
    expires_at = now + ADMIN_SESSION_TTL
    db.add(
        AdminSession(
            token_hash=_hash_token(token),
            expires_at=expires_at.replace(tzinfo=None),
        )
    )
    db.commit()
    return {"authenticated": True, "token": token, "expires_at": expires_at.isoformat()}


@app.post("/api/admin/logout")
def admin_logout(authorization: Optional[str] = Header(default=None), db: Session = Depends(get_db)):
    token = _extract_bearer_token(authorization)
    if token:
        db.query(AdminSession).filter(AdminSession.token_hash == _hash_token(token)).delete(
            synchronize_session=False
        )
        db.commit()
    return {"logged_out": True}


@app.get("/api/admin/session")
def admin_session(_admin: bool = Depends(verify_admin)):
    return {"authenticated": True}


@app.get("/api/bootstrap")
def get_frontend_bootstrap(db: Session = Depends(get_db)):
    """
    Returns all dynamic agency data in a single request so the React frontend
    renders Portfolio Works, Client Reviews, Blog Posts, Packages, and Case Studies
    instantly.
    """
    works = db.query(PortfolioWork).order_by(PortfolioWork.category_index.asc(), PortfolioWork.id.desc()).all()
    reviews = (
        db.query(ClientReview)
        .filter(ClientReview.approved == True)
        .order_by(ClientReview.id.desc())
        .all()
    )
    all_blogs = (
        db.query(BlogPost)
        .order_by(BlogPost.featured.desc(), BlogPost.id.desc())
        .all()
    )
    blogs = [b for b in all_blogs if is_blog_currently_live(b)]
    packages = db.query(ServicePackage).order_by(ServicePackage.sort_order.asc()).all()
    cases = db.query(CaseStudyItem).order_by(CaseStudyItem.sort_order.asc()).all()
    services = db.query(ServiceOffering).order_by(ServiceOffering.sort_order.asc()).all()
    team = (
        db.query(TeamMember)
        .filter(TeamMember.active == True)
        .order_by(TeamMember.sort_order.asc(), TeamMember.id.asc())
        .all()
    )

    return {
        "database_engine": ACTIVE_DB_ENGINE,
        "services": [
            {
                "id": s.id,
                "slug": s.slug,
                "legacyId": s.legacy_id,
                "number": s.number,
                "title": s.title,
                "shortTitle": s.short_title,
                "badge": s.badge,
                "icon": s.icon,
                "shortDesc": s.short_desc,
                "heroHeadline": s.hero_headline,
                "heroSubheadline": s.hero_subheadline,
                "deliverables": s.deliverables or [],
                "benefits": s.benefits,
                "kpis": s.kpis or [],
                "tools": s.tools or [],
                "tags": s.tags or [],
                "image": s.image,
                "workKeywords": s.work_keywords or [],
                "reviewKeywords": s.review_keywords or [],
                "blogKeywords": s.blog_keywords or [],
                "faqs": s.faqs or [],
            }
            for s in services
        ],
        "works": [
            {
                "dbId": w.id,
                "id": w.slug,
                "slug": w.slug,
                "category": w.category,
                "categoryIndex": w.category_index,
                "client": w.client,
                "title": w.title,
                "tagline": w.tagline,
                "deliverable": w.deliverable,
                "metrics": w.metrics,
                "badge": w.badge,
                "year": w.year,
                "os": w.os,
                "duration": w.duration,
                "demoUrl": w.demo_url,
                "videoUrl": w.video_url,
                "image": w.image,
                "galleryImages": w.gallery_images or [],
                "accent": w.accent,
                "aspectRatio": w.aspect_ratio,
                "highlights": w.highlights or [],
                "colorPalette": w.color_palette or [],
                "isFeaturedOnScroll": w.is_featured_on_scroll,
            }
            for w in works
        ],
        "reviews": [
            {
                "dbId": r.id,
                "id": r.slug,
                "slug": r.slug,
                "name": r.name,
                "role": r.role,
                "company": r.company,
                "avatar": r.avatar,
                "category": r.category,
                "service": r.service,
                "rating": r.rating,
                "date": r.date,
                "comment": r.comment,
                "metrics": r.metrics,
                "highlight": r.highlight,
                "verified": r.verified,
                "approved": r.approved,
                "likesCount": r.likes_count,
                "workSlug": r.work_slug,
                "clientPhoto": r.client_photo,
                "workPhoto": r.work_photo,
                "workPhotos": r.work_photos or ([r.work_photo] if r.work_photo else []),
                "workVideo": r.work_video,
                "websiteUrl": r.website_url,
                "youtubeUrl": r.youtube_url,
                "workVideos": review_videos(r),
                "homepageSlot": r.homepage_slot,
                "projectTitle": r.project_title,
                "projectTagline": r.project_tagline,
                "projectBadge": r.project_badge,
                "projectDescription": r.project_description,
                "projectHighlights": r.project_highlights or [],
                "mediaDisplay": r.media_display or "standard",
            }
            for r in reviews
        ],
        "blogs": [
            {
                "id": b.id,
                "slug": b.slug,
                "title": b.title,
                "excerpt": b.excerpt,
                "content": b.content,
                "category": b.category,
                "tags": b.tags or [],
                "coverImage": b.cover_image,
                "videoEmbedUrl": b.video_embed_url,
                "authorName": b.author_name,
                "authorRole": b.author_role,
                "readTime": b.read_time,
                "published": b.published,
                "featured": b.featured,
                "viewsCount": b.views_count,
                "publishedDate": b.published_date,
                "expiresAt": getattr(b, "expires_at", None),
                "updatedAt": getattr(b, "updated_at", None),
            }
            for b in blogs
        ],
        "packages": [
            {
                "dbId": p.id,
                "id": p.slug,
                "name": p.name,
                "billingType": p.billing_type,
                "priceIndicator": p.price_indicator,
                "recommendedFor": p.recommended_for,
                "inclusions": p.inclusions or [],
                "highlight": p.highlight,
                "tag": p.tag,
            }
            for p in packages
        ],
        "caseStudies": [
            {
                "id": c.id,
                "client": c.client,
                "category": c.category,
                "description": c.description,
                "metrics": c.metrics or [],
                "summary": c.summary,
            }
            for c in cases
        ],
        "teamLayout": get_team_layout(db),
        "teamMembers": [
            {
                "id": t.id,
                "name": t.name,
                "role": t.role,
                "department": t.department,
                "bio": t.bio,
                "photo": t.photo,
                "photoPosX": t.photo_pos_x if t.photo_pos_x is not None else 50,
                "photoPosY": t.photo_pos_y if t.photo_pos_y is not None else 50,
                "photoZoom": t.photo_zoom if t.photo_zoom is not None else 100,
                "photo_pos_x": t.photo_pos_x if t.photo_pos_x is not None else 50,
                "photo_pos_y": t.photo_pos_y if t.photo_pos_y is not None else 50,
                "photo_zoom": t.photo_zoom if t.photo_zoom is not None else 100,
                "experience": t.experience,
                "linkedinUrl": t.linkedin_url,
                "sortOrder": t.sort_order,
                "active": t.active,
            }
            for t in team
        ],
    }


# ---------------------------------------------------------------------------
# 1B. SERVICES CATALOG ENDPOINTS (Standalone Service Pages)
# ---------------------------------------------------------------------------
@app.get("/api/services", response_model=List[ServiceOfferingResponse])
def list_services(db: Session = Depends(get_db)):
    return db.query(ServiceOffering).order_by(ServiceOffering.sort_order.asc()).all()


@app.get("/api/services/{slug}", response_model=ServiceOfferingResponse)
def get_service_by_slug(slug: str, db: Session = Depends(get_db)):
    clean = slug.lower().strip()
    svc = (
        db.query(ServiceOffering)
        .filter((ServiceOffering.slug == clean) | (ServiceOffering.legacy_id == clean))
        .first()
    )
    if not svc:
        raise HTTPException(status_code=404, detail="Service not found")
    return svc


@app.put("/api/services/{service_id}", response_model=ServiceOfferingResponse)
def update_service(
    service_id: int,
    payload: ServiceOfferingUpdate,
    db: Session = Depends(get_db),
    _admin: bool = Depends(verify_admin),
):
    svc = db.query(ServiceOffering).filter(ServiceOffering.id == service_id).first()
    if not svc:
        raise HTTPException(status_code=404, detail="Service not found")
    for field, value in payload.model_dump(exclude_unset=True).items():
        if value is not None:
            setattr(svc, field, value)
    db.commit()
    db.refresh(svc)
    return svc


# ---------------------------------------------------------------------------
# 2. PORTFOLIO WORKS / CLIENT PROJECTS CRUD
# ---------------------------------------------------------------------------
@app.get("/api/works", response_model=List[PortfolioWorkResponse])
def list_works(category: Optional[str] = None, db: Session = Depends(get_db)):
    q = db.query(PortfolioWork)
    if category and category.lower() != "all":
        q = q.filter(PortfolioWork.category.ilike(f"%{category}%"))
    return q.order_by(PortfolioWork.category_index.asc(), PortfolioWork.id.desc()).all()


@app.post("/api/works", response_model=PortfolioWorkResponse)
def create_work(payload: PortfolioWorkBase, db: Session = Depends(get_db), _admin: bool = Depends(verify_admin)):
    base_slug = payload.slug or slugify(f"{payload.client}-{payload.title}")
    slug = base_slug
    if db.query(PortfolioWork).filter(PortfolioWork.slug == slug).first():
        slug = f"{base_slug}-{uuid.uuid4().hex[:4]}"

    new_work = PortfolioWork(
        slug=slug,
        category=payload.category,
        category_index=payload.category_index or (db.query(PortfolioWork).count() + 1),
        client=payload.client,
        title=payload.title,
        tagline=payload.tagline,
        deliverable=payload.deliverable,
        metrics=payload.metrics,
        badge=payload.badge or payload.category,
        year=payload.year or "2026",
        os=payload.os,
        duration=payload.duration,
        demo_url=payload.demo_url,
        video_url=payload.video_url,
        image=payload.image,
        gallery_images=payload.gallery_images or [],
        accent=payload.accent or "from-purple-500/20 to-indigo-500/5",
        aspect_ratio=payload.aspect_ratio or "video",
        highlights=payload.highlights,
        color_palette=payload.color_palette,
        is_featured_on_scroll=payload.is_featured_on_scroll if payload.is_featured_on_scroll is not None else True,
    )
    db.add(new_work)
    db.commit()
    db.refresh(new_work)
    return new_work


@app.put("/api/works/{work_id}", response_model=PortfolioWorkResponse)
def update_work(
    work_id: int,
    payload: PortfolioWorkBase,
    db: Session = Depends(get_db),
    _admin: bool = Depends(verify_admin),
):
    work = db.query(PortfolioWork).filter(PortfolioWork.id == work_id).first()
    if not work:
        raise HTTPException(status_code=404, detail="Work not found")

    for field, value in payload.model_dump(exclude_unset=True).items():
        if field == "slug" and not value:
            continue
        setattr(work, field, value)

    db.commit()
    db.refresh(work)
    return work


@app.delete("/api/works/{work_id}")
def delete_work(work_id: int, db: Session = Depends(get_db), _admin: bool = Depends(verify_admin)):
    work = db.query(PortfolioWork).filter(PortfolioWork.id == work_id).first()
    if not work:
        raise HTTPException(status_code=404, detail="Work not found")
    db.delete(work)
    db.commit()
    return {"deleted": True, "id": work_id}


# ---------------------------------------------------------------------------
# 3. CLIENT REVIEWS & TESTIMONIALS CRUD (+ PUBLIC CLIENT SUBMISSION)
# ---------------------------------------------------------------------------
@app.get("/api/reviews", response_model=List[ClientReviewResponse])
def list_reviews(
    include_pending: bool = Query(default=False),
    authorization: Optional[str] = Header(default=None),
    db: Session = Depends(get_db),
):
    if include_pending:
        verify_admin(authorization, db)  # pending (unapproved) reviews are admin-only
    q = db.query(ClientReview)
    if not include_pending:
        q = q.filter(ClientReview.approved == True)
    return q.order_by(ClientReview.id.desc()).all()


@app.post("/api/reviews", response_model=ClientReviewResponse)
def create_review_admin(
    payload: ClientReviewBase,
    db: Session = Depends(get_db),
    _admin: bool = Depends(verify_admin),
):
    validate_review_avatar(payload.avatar)
    base_slug = payload.slug or slugify(f"{payload.name}-{payload.company}")
    slug = base_slug
    if db.query(ClientReview).filter(ClientReview.slug == slug).first():
        slug = f"{base_slug}-{uuid.uuid4().hex[:4]}"

    review = ClientReview(
        slug=slug,
        name=payload.name,
        role=payload.role,
        company=payload.company,
        avatar=payload.avatar or "https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=400&auto=format&fit=crop",
        category=payload.category,
        service=payload.service,
        rating=max(1, min(5, payload.rating)),
        date=payload.date or datetime.now().strftime("%B %Y"),
        comment=payload.comment,
        metrics=payload.metrics or "100% Verified Deliverable",
        highlight=payload.highlight or payload.service,
        verified=True,
        approved=payload.approved if payload.approved is not None else True,
        likes_count=payload.likes_count or 15,
        work_slug=payload.work_slug,
        client_photo=clean_optional_url(payload.client_photo),
        work_photos=clean_url_list(payload.work_photos),
        work_photo=(clean_url_list(payload.work_photos) or [None])[0] if payload.work_photos is not None else clean_optional_url(payload.work_photo),
        work_video=clean_optional_url(payload.work_video),
        website_url=clean_optional_url(payload.website_url),
        youtube_url=clean_optional_url(payload.youtube_url),
        project_title=(payload.project_title or "").strip() or None,
        project_tagline=(payload.project_tagline or "").strip() or None,
        project_badge=(payload.project_badge or "").strip() or None,
        project_description=(payload.project_description or "").strip() or None,
        project_highlights=clean_text_list(payload.project_highlights),
        media_display=clean_media_display(payload.media_display),
    )
    videos = clean_url_list(payload.work_videos)
    if payload.work_videos is not None:
        review.work_videos = videos
        review.work_video = videos[0] if videos else None
    else:
        review.work_videos = [review.work_video] if review.work_video else []
    db.add(review)
    db.flush()
    assign_homepage_slot(db, review, clean_homepage_slot(payload.homepage_slot))
    db.commit()
    db.refresh(review)
    return review


@app.put("/api/reviews/{review_id}", response_model=ClientReviewResponse)
def update_review_admin(
    review_id: int,
    payload: ClientReviewBase,
    db: Session = Depends(get_db),
    _admin: bool = Depends(verify_admin),
):
    review = db.query(ClientReview).filter(ClientReview.id == review_id).first()
    if not review:
        raise HTTPException(status_code=404, detail="Review not found")
    validate_review_avatar(payload.avatar)
    for field, value in payload.model_dump(exclude_unset=True).items():
        if field in ("slug", "invite_code", "website"):
            continue
        if field == "rating" and value is not None:
            value = max(1, min(5, int(value)))
        if field == "work_photos":
            photos = clean_url_list(value)
            review.work_photos = photos
            review.work_photo = photos[0] if photos else None
            continue
        if field == "work_photo" and payload.work_photos is not None:
            continue  # derived from work_photos above
        if field == "work_videos":
            videos = clean_url_list(value)
            review.work_videos = videos
            review.work_video = videos[0] if videos else None
            continue
        if field == "work_video" and payload.work_videos is not None:
            continue  # derived from work_videos above
        if field == "homepage_slot":
            assign_homepage_slot(db, review, clean_homepage_slot(value))
            continue
        if field in REVIEW_TEXT_FIELDS:
            setattr(review, field, (value or "").strip() or None)
            continue
        if field == "project_highlights":
            review.project_highlights = clean_text_list(value)
            continue
        if field == "media_display":
            review.media_display = clean_media_display(value)
            continue
        if field in REVIEW_MEDIA_FIELDS:
            # Empty string clears the field.
            setattr(review, field, clean_optional_url(value))
            continue
        if value is not None:
            setattr(review, field, value)
    db.commit()
    db.refresh(review)
    return review


@app.patch("/api/reviews/{review_id}/homepage-slot", response_model=ClientReviewResponse)
def set_review_homepage_slot(
    review_id: int,
    payload: HomepageSlotUpdate,
    db: Session = Depends(get_db),
    _admin: bool = Depends(verify_admin),
):
    """Put a review in homepage slot 1-3 (replacing whoever held it), or remove it with slot=null."""
    review = db.query(ClientReview).filter(ClientReview.id == review_id).first()
    if not review:
        raise HTTPException(status_code=404, detail="Review not found")
    assign_homepage_slot(db, review, clean_homepage_slot(payload.slot))
    db.commit()
    db.refresh(review)
    return review


@app.post("/api/uploads")
async def upload_media(
    request: Request,
    _admin: bool = Depends(verify_admin),
):
    """
    Admin-only raw upload. Send the file bytes as the request body with the file's
    MIME type as Content-Type. Returns {"filename", "path", "content_type"} where
    path is relative to the API base (e.g. "/media/abc.jpg").
    """
    content_type = (request.headers.get("content-type") or "").split(";")[0].strip().lower()
    ext = UPLOAD_TYPES.get(content_type)
    allow_sniff = content_type in ("", "application/octet-stream")
    if not ext and not allow_sniff:
        raise HTTPException(
            status_code=400,
            detail="Unsupported file type. Allowed: JPG, PNG, WEBP, GIF, AVIF, MP4, WEBM, MOV.",
        )

    limit = MAX_UPLOAD_VIDEO_BYTES if content_type.startswith("video/") else MAX_UPLOAD_IMAGE_BYTES
    declared = request.headers.get("content-length")
    if declared and declared.isdigit() and int(declared) > limit:
        raise HTTPException(status_code=413, detail=f"File too large. Max {limit // (1024 * 1024)} MB.")

    try:
        UPLOAD_DIR.mkdir(parents=True, exist_ok=True)
    except OSError as exc:
        raise HTTPException(
            status_code=500,
            detail=f"Upload directory is not accessible on the server: {exc}",
        )

    dest: Optional[Path] = None
    filename = ""
    size = 0
    fh = None
    try:
        async for chunk in request.stream():
            if not chunk:
                continue
            if fh is None:
                if not ext:
                    sniffed_type, sniffed_ext = _sniff_image_type(chunk[:32])
                    if not sniffed_ext:
                        raise HTTPException(
                            status_code=400,
                            detail="Unsupported file type. Please upload a JPG, PNG, WEBP, GIF, or AVIF image.",
                        )
                    content_type = sniffed_type
                    ext = sniffed_ext
                filename = f"{uuid.uuid4().hex}{ext}"
                dest = UPLOAD_DIR / filename
                try:
                    fh = open(dest, "wb")
                except PermissionError:
                    raise HTTPException(
                        status_code=500,
                        detail="Server upload folder is not writable. Fix ownership of backend/uploads on the server.",
                    )
            size += len(chunk)
            if size > limit:
                raise HTTPException(status_code=413, detail=f"File too large. Max {limit // (1024 * 1024)} MB.")
            fh.write(chunk)
    except BaseException:
        if fh is not None:
            fh.close()
        if dest is not None:
            dest.unlink(missing_ok=True)
        raise
    if fh is not None:
        fh.close()
    if size == 0 or not filename:
        if dest is not None:
            dest.unlink(missing_ok=True)
        raise HTTPException(status_code=400, detail="Empty file.")
    return {"filename": filename, "path": f"/media/{filename}", "content_type": content_type}


@app.post("/api/reviews/submit", response_model=ClientReviewResponse)
def submit_public_client_review(
    payload: ClientReviewBase,
    request: Request,
    db: Session = Depends(get_db),
):
    """
    Allows a client to submit their own review from /review or /r/{code}
    with a validated <= 30 KB JPG/PNG photo.
    Reviews submitted via a valid admin-generated /r/{code} invite are auto-approved;
    uninvited public submissions queue for admin approval unless AUTO_APPROVE_PUBLIC_REVIEWS=true.
    """
    if (payload.website or "").strip():
        raise HTTPException(status_code=400, detail="Invalid submission.")
    enforce_rate_limit(request, "public_review", max_requests=5, window_seconds=600)
    validate_review_avatar(payload.avatar)

    has_valid_invite = False
    clean_code = (payload.invite_code or "").lower().strip()
    if clean_code:
        invite = db.query(ReviewInvite).filter(ReviewInvite.code == clean_code).first()
        has_valid_invite = invite is not None

    base_slug = slugify(f"{payload.name}-{payload.company}")
    slug = f"{base_slug}-{uuid.uuid4().hex[:4]}"

    review = ClientReview(
        slug=slug,
        name=payload.name.strip(),
        role=payload.role.strip(),
        company=payload.company.strip(),
        avatar=payload.avatar or "https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=400&auto=format&fit=crop",
        category=payload.category,
        service=payload.service,
        rating=max(1, min(5, payload.rating)),
        date=payload.date or datetime.now().strftime("%B %Y"),
        comment=payload.comment.strip(),
        metrics=payload.metrics or "100% Verified Client Partner",
        highlight=payload.highlight or payload.service,
        verified=has_valid_invite,
        approved=has_valid_invite or AUTO_APPROVE_PUBLIC_REVIEWS,
        likes_count=12,
        work_slug=payload.work_slug,
    )
    db.add(review)
    db.commit()
    db.refresh(review)
    return review


# ---------------------------------------------------------------------------
# 3B. SHORT CLIENT REVIEW INVITE LINKS (/r/{code})
# ---------------------------------------------------------------------------
@app.post("/api/review-invites", response_model=ReviewInviteResponse)
def create_review_invite(
    payload: ReviewInviteCreate,
    db: Session = Depends(get_db),
    _admin: bool = Depends(verify_admin),
):
    code = generate_short_code(5)
    while db.query(ReviewInvite).filter(ReviewInvite.code == code).first():
        code = generate_short_code(5)

    invite = ReviewInvite(
        code=code,
        client_name=(payload.client_name or "").strip(),
        company=(payload.company or "").strip(),
        service=(payload.service or "Video Editing & Social Media Handling").strip(),
        category=(payload.category or "Video & Studio").strip(),
    )
    db.add(invite)
    db.commit()
    db.refresh(invite)
    return invite


@app.get("/api/review-invites/{code}", response_model=ReviewInviteResponse)
def get_review_invite(code: str, db: Session = Depends(get_db)):
    invite = db.query(ReviewInvite).filter(ReviewInvite.code == code.lower().strip()).first()
    if not invite:
        raise HTTPException(status_code=404, detail="Review link not found")
    return invite


@app.patch("/api/reviews/{review_id}/approve", response_model=ClientReviewResponse)
def toggle_review_approval(
    review_id: int,
    db: Session = Depends(get_db),
    _admin: bool = Depends(verify_admin),
):
    review = db.query(ClientReview).filter(ClientReview.id == review_id).first()
    if not review:
        raise HTTPException(status_code=404, detail="Review not found")
    review.approved = not review.approved
    db.commit()
    db.refresh(review)
    return review


@app.post("/api/reviews/{review_slug}/like")
def like_review(review_slug: str, db: Session = Depends(get_db)):
    review = db.query(ClientReview).filter(ClientReview.slug == review_slug).first()
    if not review:
        raise HTTPException(status_code=404, detail="Review not found")
    review.likes_count = (review.likes_count or 0) + 1
    db.commit()
    return {"slug": review.slug, "likesCount": review.likes_count}


@app.delete("/api/reviews/{review_id}")
def delete_review(review_id: int, db: Session = Depends(get_db), _admin: bool = Depends(verify_admin)):
    review = db.query(ClientReview).filter(ClientReview.id == review_id).first()
    if not review:
        raise HTTPException(status_code=404, detail="Review not found")
    db.delete(review)
    db.commit()
    return {"deleted": True, "id": review_id}


# ---------------------------------------------------------------------------
# 4. BLOG & AGENCY INSIGHTS CRUD (WITH DATES, SCHEDULING, EXPIRY & 1-CLICK HIDE)
# ---------------------------------------------------------------------------
@app.get("/api/blogs", response_model=List[BlogPostResponse])
def list_blogs(
    category: Optional[str] = None,
    include_drafts: bool = Query(default=False),
    authorization: Optional[str] = Header(default=None),
    db: Session = Depends(get_db),
):
    if include_drafts:
        verify_admin(authorization, db)  # hidden / scheduled / expired posts are admin-only
    q = db.query(BlogPost)
    if category and category.lower() != "all":
        q = q.filter(BlogPost.category.ilike(f"%{category}%"))
    items = q.order_by(BlogPost.featured.desc(), BlogPost.id.desc()).all()
    if not include_drafts:
        items = [b for b in items if is_blog_currently_live(b)]
    return items


@app.get("/api/blogs/{slug}", response_model=BlogPostResponse)
def get_blog_by_slug(
    slug: str,
    authorization: Optional[str] = Header(default=None),
    db: Session = Depends(get_db),
):
    blog = db.query(BlogPost).filter(BlogPost.slug == slug).first()
    if not blog:
        raise HTTPException(status_code=404, detail="Blog post not found")
    is_live = is_blog_currently_live(blog)
    if not is_live:
        if not _has_valid_admin_session(authorization, db):
            raise HTTPException(status_code=404, detail="Blog post not found")
        return blog
    blog.views_count = (blog.views_count or 0) + 1
    db.commit()
    db.refresh(blog)
    return blog


@app.post("/api/blogs", response_model=BlogPostResponse)
def create_blog(payload: BlogPostBase, db: Session = Depends(get_db), _admin: bool = Depends(verify_admin)):
    base_slug = payload.slug or slugify(payload.title)
    slug = base_slug
    if db.query(BlogPost).filter(BlogPost.slug == slug).first():
        slug = f"{base_slug}-{uuid.uuid4().hex[:4]}"

    words = len(payload.content.split())
    estimated_read = f"{max(2, round(words / 180))} min read"
    today_str = datetime.now().strftime("%Y-%m-%d")

    blog = BlogPost(
        slug=slug,
        title=payload.title,
        excerpt=payload.excerpt,
        content=payload.content,
        category=payload.category,
        tags=payload.tags,
        cover_image=payload.cover_image,
        video_embed_url=payload.video_embed_url,
        author_name=payload.author_name or "Aspiring Media Editorial",
        author_role=payload.author_role or "Creative & Growth Strategy",
        read_time=payload.read_time or estimated_read,
        published=payload.published if payload.published is not None else True,
        featured=payload.featured or False,
        published_date=payload.published_date or today_str,
        expires_at=payload.expires_at or None,
        updated_at=today_str,
    )
    db.add(blog)
    db.commit()
    db.refresh(blog)
    return blog


@app.put("/api/blogs/{blog_id}", response_model=BlogPostResponse)
def update_blog(
    blog_id: int,
    payload: BlogPostBase,
    db: Session = Depends(get_db),
    _admin: bool = Depends(verify_admin),
):
    blog = db.query(BlogPost).filter(BlogPost.id == blog_id).first()
    if not blog:
        raise HTTPException(status_code=404, detail="Blog post not found")

    for field, value in payload.model_dump(exclude_unset=True).items():
        if field == "slug" and not value:
            continue
        setattr(blog, field, value)

    words = len((blog.content or "").split())
    blog.read_time = f"{max(2, round(words / 180))} min read"
    blog.updated_at = datetime.now().strftime("%Y-%m-%d")

    db.commit()
    db.refresh(blog)
    return blog


@app.patch("/api/blogs/{blog_id}/publish", response_model=BlogPostResponse)
def toggle_blog_published(
    blog_id: int,
    db: Session = Depends(get_db),
    _admin: bool = Depends(verify_admin),
):
    blog = db.query(BlogPost).filter(BlogPost.id == blog_id).first()
    if not blog:
        raise HTTPException(status_code=404, detail="Blog post not found")
    blog.published = not blog.published
    blog.updated_at = datetime.now().strftime("%Y-%m-%d")
    db.commit()
    db.refresh(blog)
    return blog


@app.delete("/api/blogs/{blog_id}")
def delete_blog(blog_id: int, db: Session = Depends(get_db), _admin: bool = Depends(verify_admin)):
    blog = db.query(BlogPost).filter(BlogPost.id == blog_id).first()
    if not blog:
        raise HTTPException(status_code=404, detail="Blog post not found")
    db.delete(blog)
    db.commit()
    return {"deleted": True, "id": blog_id}


# ---------------------------------------------------------------------------
# 4B. SERVICE PACKAGES & CASE STUDIES CRUD (Admin CMS Management)
# ---------------------------------------------------------------------------
@app.get("/api/packages", response_model=List[ServicePackageResponse])
def list_packages(db: Session = Depends(get_db)):
    return db.query(ServicePackage).order_by(ServicePackage.sort_order.asc(), ServicePackage.id.asc()).all()


@app.post("/api/packages", response_model=ServicePackageResponse)
def create_package(
    payload: ServicePackageBase,
    db: Session = Depends(get_db),
    _admin: bool = Depends(verify_admin),
):
    base_slug = payload.slug or slugify(payload.name)
    slug = base_slug
    if db.query(ServicePackage).filter(ServicePackage.slug == slug).first():
        slug = f"{base_slug}-{uuid.uuid4().hex[:4]}"
    pkg = ServicePackage(
        slug=slug,
        name=payload.name,
        billing_type=payload.billing_type,
        price_indicator=payload.price_indicator or "Custom Quote",
        recommended_for=payload.recommended_for,
        inclusions=payload.inclusions or [],
        highlight=bool(payload.highlight),
        tag=payload.tag or "Core Suite",
        sort_order=payload.sort_order or (db.query(ServicePackage).count() + 1),
    )
    db.add(pkg)
    db.commit()
    db.refresh(pkg)
    return pkg


@app.put("/api/packages/{package_id}", response_model=ServicePackageResponse)
def update_package(
    package_id: int,
    payload: ServicePackageBase,
    db: Session = Depends(get_db),
    _admin: bool = Depends(verify_admin),
):
    pkg = db.query(ServicePackage).filter(ServicePackage.id == package_id).first()
    if not pkg:
        raise HTTPException(status_code=404, detail="Package not found")
    for field, value in payload.model_dump(exclude_unset=True).items():
        if field == "slug" and not value:
            continue
        setattr(pkg, field, value)
    db.commit()
    db.refresh(pkg)
    return pkg


@app.delete("/api/packages/{package_id}")
def delete_package(package_id: int, db: Session = Depends(get_db), _admin: bool = Depends(verify_admin)):
    pkg = db.query(ServicePackage).filter(ServicePackage.id == package_id).first()
    if not pkg:
        raise HTTPException(status_code=404, detail="Package not found")
    db.delete(pkg)
    db.commit()
    return {"deleted": True, "id": package_id}


@app.get("/api/case-studies", response_model=List[CaseStudyResponse])
def list_case_studies(db: Session = Depends(get_db)):
    return db.query(CaseStudyItem).order_by(CaseStudyItem.sort_order.asc(), CaseStudyItem.id.asc()).all()


@app.post("/api/case-studies", response_model=CaseStudyResponse)
def create_case_study(
    payload: CaseStudyBase,
    db: Session = Depends(get_db),
    _admin: bool = Depends(verify_admin),
):
    case = CaseStudyItem(
        client=payload.client,
        category=payload.category,
        description=payload.description,
        metrics=payload.metrics or [],
        summary=payload.summary,
        sort_order=payload.sort_order or (db.query(CaseStudyItem).count() + 1),
    )
    db.add(case)
    db.commit()
    db.refresh(case)
    return case


@app.put("/api/case-studies/{case_id}", response_model=CaseStudyResponse)
def update_case_study(
    case_id: int,
    payload: CaseStudyBase,
    db: Session = Depends(get_db),
    _admin: bool = Depends(verify_admin),
):
    case = db.query(CaseStudyItem).filter(CaseStudyItem.id == case_id).first()
    if not case:
        raise HTTPException(status_code=404, detail="Case study not found")
    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(case, field, value)
    db.commit()
    db.refresh(case)
    return case


@app.delete("/api/case-studies/{case_id}")
def delete_case_study(case_id: int, db: Session = Depends(get_db), _admin: bool = Depends(verify_admin)):
    case = db.query(CaseStudyItem).filter(CaseStudyItem.id == case_id).first()
    if not case:
        raise HTTPException(status_code=404, detail="Case study not found")
    db.delete(case)
    db.commit()
    return {"deleted": True, "id": case_id}


# ---------------------------------------------------------------------------
# 5. CLIENT ONBOARDING LEADS & DIGITAL SIGNATURES
# ---------------------------------------------------------------------------
@app.post("/api/onboarding", response_model=OnboardingSubmissionResponse)
def submit_onboarding_proposal(
    payload: OnboardingSubmissionCreate,
    request: Request,
    db: Session = Depends(get_db),
):
    if (payload.website or "").strip():
        raise HTTPException(status_code=400, detail="Invalid submission.")
    enforce_rate_limit(request, "lead_submit", max_requests=10, window_seconds=600)
    lead = OnboardingSubmission(
        selected_package=payload.selected_package,
        client_name=payload.client_name,
        company_name=(payload.company_name or "Website Visitor").strip(),
        client_email=(payload.client_email or "").strip(),
        client_phone=payload.client_phone,
        discovery_date=payload.discovery_date,
        brand_hex_codes=payload.brand_hex_codes,
        brand_notes=payload.brand_notes,
        signature_type=payload.signature_type or "draw",
        signature_data=payload.signature_data,
        source=payload.source or "website_form",
        page_path=payload.page_path or "/",
        status="new",
    )
    db.add(lead)
    db.commit()
    db.refresh(lead)
    return lead


@app.post("/api/contact-popup", response_model=OnboardingSubmissionResponse)
def submit_contact_popup_lead(
    payload: OnboardingSubmissionCreate,
    request: Request,
    db: Session = Depends(get_db),
):
    """
    Captures leads from the smart timed exploration contact pop-up and stores them
    directly in onboarding_submissions so they appear immediately in /admin/leads.
    """
    if (payload.website or "").strip():
        raise HTTPException(status_code=400, detail="Invalid submission.")
    enforce_rate_limit(request, "lead_submit", max_requests=10, window_seconds=600)
    lead = OnboardingSubmission(
        selected_package=payload.selected_package or "General Agency Consultation",
        client_name=payload.client_name,
        company_name=(payload.company_name or "Popup Inquiry").strip(),
        client_email=(payload.client_email or "").strip(),
        client_phone=payload.client_phone,
        discovery_date=payload.discovery_date or "Callback Requested",
        brand_hex_codes="",
        brand_notes=payload.brand_notes or "",
        signature_type="contact_popup",
        signature_data=payload.signature_data or "Timed Contact Pop-Up",
        source=payload.source or "timed_contact_popup",
        page_path=payload.page_path or "/",
        status="new",
    )
    db.add(lead)
    db.commit()
    db.refresh(lead)
    return lead


@app.get("/api/onboarding", response_model=List[OnboardingSubmissionResponse])
def list_onboarding_leads(db: Session = Depends(get_db), _admin: bool = Depends(verify_admin)):
    return db.query(OnboardingSubmission).order_by(OnboardingSubmission.id.desc()).all()


@app.patch("/api/onboarding/{lead_id}/status", response_model=OnboardingSubmissionResponse)
def update_lead_status(
    lead_id: int,
    payload: dict,
    db: Session = Depends(get_db),
    _admin: bool = Depends(verify_admin),
):
    lead = db.query(OnboardingSubmission).filter(OnboardingSubmission.id == lead_id).first()
    if not lead:
        raise HTTPException(status_code=404, detail="Lead not found")
    lead.status = payload.get("status", lead.status)
    db.commit()
    db.refresh(lead)
    return lead


# ---------------------------------------------------------------------------
# 6. TEAM MEMBERS CRUD (About Us Page & Admin CMS)
# ---------------------------------------------------------------------------
@app.get("/api/team", response_model=List[TeamMemberResponse])
def list_team_members(
    include_inactive: bool = Query(default=False),
    authorization: Optional[str] = Header(default=None),
    db: Session = Depends(get_db),
):
    if include_inactive:
        verify_admin(authorization, db)
    q = db.query(TeamMember)
    if not include_inactive:
        q = q.filter(TeamMember.active == True)
    return q.order_by(TeamMember.sort_order.asc(), TeamMember.id.asc()).all()


@app.post("/api/team", response_model=TeamMemberResponse)
def create_team_member(
    payload: TeamMemberBase,
    db: Session = Depends(get_db),
    _admin: bool = Depends(verify_admin),
):
    member = TeamMember(
        name=payload.name.strip(),
        role=payload.role.strip(),
        department=(payload.department or "Leadership").strip(),
        bio=(payload.bio or "").strip(),
        photo=clean_optional_url(payload.photo)
        or "https://images.unsplash.com/photo-1560250097-0b93528c311a?q=80&w=600&auto=format&fit=crop",
        photo_pos_x=50 if payload.photo_pos_x is None else max(0, min(100, int(payload.photo_pos_x))),
        photo_pos_y=50 if payload.photo_pos_y is None else max(0, min(100, int(payload.photo_pos_y))),
        photo_zoom=100 if payload.photo_zoom is None else max(100, min(250, int(payload.photo_zoom))),
        experience=(payload.experience or "").strip(),
        linkedin_url=clean_optional_url(payload.linkedin_url),
        sort_order=payload.sort_order or (db.query(TeamMember).count() + 1),
        active=True if payload.active is None else bool(payload.active),
    )
    db.add(member)
    db.commit()
    db.refresh(member)
    return member


@app.put("/api/team/{member_id}", response_model=TeamMemberResponse)
def update_team_member(
    member_id: int,
    payload: TeamMemberBase,
    db: Session = Depends(get_db),
    _admin: bool = Depends(verify_admin),
):
    member = db.query(TeamMember).filter(TeamMember.id == member_id).first()
    if not member:
        raise HTTPException(status_code=404, detail="Team member not found")
    for field, value in payload.model_dump(exclude_unset=True).items():
        if field in ("photo", "linkedin_url"):
            value = clean_optional_url(value)
            if field == "photo" and not value:
                continue
        elif field in ("photo_pos_x", "photo_pos_y"):
            value = 50 if value is None else max(0, min(100, int(value)))
        elif field == "photo_zoom":
            value = 100 if value is None else max(100, min(250, int(value)))
        setattr(member, field, value)
    db.commit()
    db.refresh(member)
    return member


@app.delete("/api/team/{member_id}")
def delete_team_member(
    member_id: int,
    db: Session = Depends(get_db),
    _admin: bool = Depends(verify_admin),
):
    member = db.query(TeamMember).filter(TeamMember.id == member_id).first()
    if not member:
        raise HTTPException(status_code=404, detail="Team member not found")
    db.delete(member)
    db.commit()
    return {"deleted": True, "id": member_id}


# ---------------------------------------------------------------------------
# 7. TEAM GRID LAYOUT (how many rows / members per row on the About Us page)
# ---------------------------------------------------------------------------
TEAM_LAYOUT_DEFAULT = {"rows": 0, "per_row": 4}


def _read_int_setting(db: Session, key: str, default: int, lo: int, hi: int) -> int:
    row = db.query(SiteSetting).filter(SiteSetting.key == key).first()
    try:
        value = int(row.value) if row and row.value is not None else default
    except (TypeError, ValueError):
        value = default
    return max(lo, min(hi, value))


def get_team_layout(db: Session) -> dict:
    return {
        "rows": _read_int_setting(db, "team_rows", TEAM_LAYOUT_DEFAULT["rows"], 0, 50),
        "per_row": _read_int_setting(db, "team_per_row", TEAM_LAYOUT_DEFAULT["per_row"], 1, 6),
    }


@app.get("/api/settings/team-layout", response_model=TeamLayout)
def read_team_layout(db: Session = Depends(get_db)):
    return get_team_layout(db)


@app.put("/api/settings/team-layout", response_model=TeamLayout)
def update_team_layout(
    payload: TeamLayout,
    db: Session = Depends(get_db),
    _admin: bool = Depends(verify_admin),
):
    for key, value in (("team_rows", payload.rows), ("team_per_row", payload.per_row)):
        row = db.query(SiteSetting).filter(SiteSetting.key == key).first()
        if row:
            row.value = str(value)
        else:
            db.add(SiteSetting(key=key, value=str(value)))
    db.commit()
    return get_team_layout(db)
