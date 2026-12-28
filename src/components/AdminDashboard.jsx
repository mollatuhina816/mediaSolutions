import React, { useCallback, useEffect, useState } from "react";
import { adminApi, AuthError } from "../api/admin";
import { compressImageTo30KB } from "./ClientReviewInviteModal";

// Simple, functional admin dashboard.
// The session token is kept only in component state (never in storage), so
// every visit to /admin — including a page reload — requires logging in.

const TABS = [
  { id: "works", label: "Works" },
  { id: "reviews", label: "Reviews" },
  { id: "blogs", label: "Blogs" },
  { id: "packages", label: "Packages" },
  { id: "cases", label: "Case Studies" },
  { id: "services", label: "Services" },
  { id: "team", label: "Team" },
  { id: "leads", label: "Leads" },
];

const WORK_CATEGORIES = ["Video Editing", "Social Media Handling", "Websites", "App Development", "Promotional Videos", "Branding"];
const REVIEW_CATEGORIES = ["Video & Studio", "Social & Content", "App Development", "Branding", "SEO & Performance"];
const BLOG_CATEGORIES = ["Video Editing", "Social Media Handling", "Website Development", "Branding & SEO"];
const LEAD_STATUSES = ["new", "contacted", "discovery_scheduled", "onboarded"];

const today = () => new Date().toISOString().slice(0, 10);
const splitList = (text) => (text || "").split(",").map((s) => s.trim()).filter(Boolean);
const splitLines = (text) => (text || "").split("\n").map((s) => s.trim()).filter(Boolean);

const EMPTY_WORK = {
  category: WORK_CATEGORIES[0], client: "", title: "", tagline: "", deliverable: "", metrics: "",
  badge: "", year: "2026", os: "", duration: "", demo_url: "", video_url: "", image: "",
  galleryText: "", aspect_ratio: "video", highlightsText: "", paletteText: "",
};
const EMPTY_REVIEW = {
  name: "", role: "", company: "", avatar: "", category: REVIEW_CATEGORIES[0], service: "",
  rating: 5, comment: "", metrics: "", highlight: "", work_slug: "",
  client_photo: "", work_photos: [], work_videos: [], website_url: "", youtube_url: "",
  homepage_slot: "", project_title: "", project_tagline: "", project_badge: "", project_description: "",
  highlightsText: "", media_display: "standard", videoLinkDraft: "",
};
const HOMEPAGE_SLOTS = [1, 2, 3];
const reviewVideos = (r) =>
  Array.from(new Set([r.work_video, ...(r.work_videos || [])].filter(Boolean)));
const reviewPhotos = (r) =>
  r.work_photos?.length ? r.work_photos : r.work_photo ? [r.work_photo] : [];
const emptyBlog = () => ({
  title: "", category: BLOG_CATEGORIES[0], excerpt: "", content: "", tagsText: "", cover_image: "",
  video_embed_url: "", author_name: "Aspiring Media Editorial", published_date: today(), expires_at: "",
  published: true, featured: false,
});
const EMPTY_PACKAGE = {
  name: "", billing_type: "Monthly", price_indicator: "Custom Quote", tag: "Core Suite",
  recommended_for: "", inclusionsText: "", highlight: false, sort_order: 1,
};
const EMPTY_CASE = {
  client: "", category: "", description: "", summary: "", metricsText: "", sort_order: 1,
};
const EMPTY_TEAM_MEMBER = {
  name: "", role: "", department: "Core Team", bio: "", photo: "",
  photo_pos_x: 50, photo_pos_y: 50, photo_zoom: 100,
  experience: "", linkedin_url: "", sort_order: 1, active: true,
};
const EMPTY_INVITE = { client_name: "", company: "", service: "", category: REVIEW_CATEGORIES[0] };

function blogStatus(b) {
  const t = today();
  if (!b.published) return "Hidden";
  if (/^\d{4}-\d{2}-\d{2}$/.test(b.published_date || "") && b.published_date > t) return "Scheduled";
  if (/^\d{4}-\d{2}-\d{2}$/.test(b.expires_at || "") && b.expires_at < t) return "Expired";
  return "Live";
}

function parseMetricsLines(text) {
  return splitLines(text).map((line) => {
    const [label = "", value = "", type = "text"] = line.split("|").map((s) => s.trim());
    return { label, value, type: type || "text", highlight: true };
  });
}

function formatMetricsLines(metrics = []) {
  return (metrics || [])
    .map((m) => [m.label || "", m.value || "", m.type || "text"].join(" | "))
    .join("\n");
}

const STYLES = `
.adm { font-family: system-ui, sans-serif; font-size: 14px; color: #111; background: #fff; min-height: 100vh; padding: 16px; }
.adm h1 { font-size: 20px; margin: 0; } .adm h2 { font-size: 16px; margin: 20px 0 8px; }
.adm header { display: flex; gap: 12px; align-items: center; flex-wrap: wrap; border-bottom: 1px solid #ccc; padding-bottom: 10px; }
.adm header .spacer { flex: 1; }
.adm nav { display: flex; gap: 4px; margin: 12px 0; flex-wrap: wrap; }
.adm button { padding: 5px 10px; border: 1px solid #888; background: #f4f4f4; border-radius: 3px; cursor: pointer; font: inherit; }
.adm button:disabled { opacity: .5; cursor: default; }
.adm nav button.active { background: #111; color: #fff; border-color: #111; }
.adm button.danger { color: #b00; border-color: #b00; }
.adm input, .adm select, .adm textarea { font: inherit; padding: 5px; border: 1px solid #999; border-radius: 3px; width: 100%; box-sizing: border-box; }
.adm textarea { min-height: 70px; }
.adm form.grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(240px, 1fr)); gap: 8px 12px; border: 1px solid #ccc; padding: 12px; margin-bottom: 12px; }
.adm form.grid label { display: flex; flex-direction: column; gap: 3px; font-weight: 600; }
.adm form.grid .full { grid-column: 1 / -1; }
.adm form.grid .actions { grid-column: 1 / -1; display: flex; gap: 8px; flex-wrap: wrap; }
.adm label.check { flex-direction: row !important; align-items: center; } .adm label.check input { width: auto; }
.adm .table-wrap { overflow-x: auto; }
.adm table { border-collapse: collapse; width: 100%; }
.adm th, .adm td { border: 1px solid #ccc; padding: 6px; text-align: left; vertical-align: top; }
.adm th { background: #f0f0f0; }
.adm td.actions { white-space: nowrap; } .adm td.actions button { margin-right: 4px; }
.adm .msg { padding: 8px; margin: 8px 0; border: 1px solid #2a7; background: #eefaf3; }
.adm .msg.error { border-color: #b00; background: #fdeeee; }
.adm .muted { color: #666; font-size: 12px; }
.adm form.grid h3 { grid-column: 1 / -1; font-size: 14px; margin: 10px 0 0; padding-top: 8px; border-top: 1px solid #ddd; }
.adm form.grid h3:first-child { border-top: 0; margin-top: 0; padding-top: 0; }
.adm .slots { display: grid; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); gap: 10px; margin-bottom: 12px; }
.adm .slot { border: 1px solid #ccc; padding: 10px; display: flex; flex-direction: column; gap: 6px; }
.adm .slot .row { display: flex; gap: 6px; flex-wrap: wrap; align-items: center; }
.adm .slot img { width: 44px; height: 44px; object-fit: cover; border-radius: 6px; }
.adm .warn { color: #b06000; font-size: 12px; }
.adm .thumbs { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 6px; }
.adm .thumbs > span { display: flex; flex-direction: column; align-items: center; gap: 4px; }
.adm-login { max-width: 320px; margin: 15vh auto 0; display: flex; flex-direction: column; gap: 10px; }
`;

function Field({ label, full, children }) {
  return (
    <label className={full ? "full" : undefined}>
      {label}
      {children}
    </label>
  );
}

const IMAGE_EXT_RE = /\.(jpe?g|png|webp|gif|avif|bmp|jfif)$/i;
const HEIC_RE = /\.(heic|heif)$/i;

function validateTeamPhotoFile(file) {
  const mime = (file.type || "").toLowerCase();
  const name = file.name || "photo";

  if (mime === "image/heic" || mime === "image/heif" || HEIC_RE.test(name)) {
    throw new Error("iPhone HEIC/HEIF photos are not supported by browsers directly. Please convert to JPG, PNG, or WEBP and upload again.");
  }
  if ((mime && !mime.startsWith("image/") && !IMAGE_EXT_RE.test(name)) || (!mime && !IMAGE_EXT_RE.test(name))) {
    throw new Error("Please choose an image file (JPG, PNG, WEBP, GIF, AVIF, or BMP).");
  }
  return file;
}

function MediaUploadField({ label, hint, kind, value, uploading, disabled, onFile, onClear }) {
  return (
    <label>
      {label}
      <input
        type="file"
        accept={kind === "video" ? "video/mp4,video/webm,video/quicktime" : "image/*"}
        onChange={onFile}
        disabled={disabled || uploading}
      />
      {hint && <span className="muted" style={{ fontWeight: 400 }}>{hint}</span>}
      {uploading && <span className="muted">Uploading…</span>}
      {!uploading && value && (
        <span className="muted" style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
          {kind === "video" ? (
            <video src={value} style={{ maxWidth: 160, maxHeight: 90 }} muted controls />
          ) : (
            <img src={value} alt="" style={{ maxWidth: 90, maxHeight: 90, objectFit: "cover", objectPosition: "top", borderRadius: 6 }} />
          )}
          <a href={value} target="_blank" rel="noopener noreferrer">Open</a>
          <button type="button" onClick={(e) => { e.preventDefault(); onClear(); }}>Remove</button>
        </span>
      )}
    </label>
  );
}

function TeamPhotoFrameEditor({ photo, name, department, experience, posX, posY, zoom, disabled, onChange }) {
  const [dragging, setDragging] = useState(false);
  const [dragOrigin, setDragOrigin] = useState(null);

  if (!photo) return null;

  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, Math.round(v)));
  const x = clamp(posX ?? 50, 0, 100);
  const y = clamp(posY ?? 50, 0, 100);
  const z = clamp(zoom ?? 100, 100, 250);

  const handlePointerDown = (e) => {
    if (disabled) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragging(true);
    setDragOrigin({ clientX: e.clientX, clientY: e.clientY, startX: x, startY: y });
  };

  const handlePointerMove = (e) => {
    if (!dragging || !dragOrigin) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const dx = ((e.clientX - dragOrigin.clientX) / Math.max(rect.width, 1)) * 100;
    const dy = ((e.clientY - dragOrigin.clientY) / Math.max(rect.height, 1)) * 100;
    onChange({
      photo_pos_x: clamp(dragOrigin.startX - dx, 0, 100),
      photo_pos_y: clamp(dragOrigin.startY - dy, 0, 100),
    });
  };

  const handlePointerUp = () => {
    setDragging(false);
    setDragOrigin(null);
  };

  return (
    <div
      className="full"
      style={{
        display: "flex",
        flexWrap: "wrap",
        gap: 16,
        alignItems: "flex-start",
        padding: 12,
        border: "1px solid #d4d8e2",
        borderRadius: 8,
        background: "#f8fafc",
      }}
    >
      <div style={{ display: "flex", flexDirection: "column", gap: 6, alignItems: "center" }}>
        <div
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          title="Drag photo to adjust position inside the card frame"
          style={{
            position: "relative",
            width: 220,
            aspectRatio: "4 / 4.2",
            borderRadius: 16,
            overflow: "hidden",
            border: "2px solid #cbd5e1",
            background: "#e2e8f0",
            cursor: dragging ? "grabbing" : "grab",
            touchAction: "none",
            userSelect: "none",
          }}
        >
          <img
            src={photo}
            alt={name || "Preview"}
            draggable={false}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              objectPosition: `${x}% ${y}%`,
              transform: z !== 100 ? `scale(${z / 100})` : undefined,
              transformOrigin: `${x}% ${y}%`,
              pointerEvents: "none",
            }}
          />
          <div
            style={{
              position: "absolute",
              top: 10,
              left: 10,
              right: 10,
              display: "flex",
              justifyContent: "space-between",
              gap: 6,
              pointerEvents: "none",
            }}
          >
            {department && (
              <span
                style={{
                  padding: "3px 8px",
                  borderRadius: 999,
                  background: "rgba(255,255,255,0.95)",
                  fontSize: 10,
                  fontWeight: 700,
                  color: "#1e293b",
                  maxWidth: "55%",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                }}
              >
                {department}
              </span>
            )}
            {experience && (
              <span
                style={{
                  padding: "3px 8px",
                  borderRadius: 999,
                  background: "#4f46e5",
                  fontSize: 10,
                  fontWeight: 600,
                  color: "#fff",
                  whiteSpace: "nowrap",
                }}
              >
                {experience}
              </span>
            )}
          </div>
        </div>
        <span className="muted">Live card frame — drag image or use sliders</span>
      </div>

      <div style={{ flex: "1 1 220px", display: "flex", flexDirection: "column", gap: 10 }}>
        <strong style={{ fontSize: 13 }}>Adjust Photo Inside Frame</strong>

        <label style={{ fontWeight: 500 }}>
          <span>Vertical Position (Up / Down): <strong>{y}%</strong></span>
          <input
            type="range"
            min={0}
            max={100}
            value={y}
            disabled={disabled}
            onChange={(e) => onChange({ photo_pos_y: Number(e.target.value) })}
          />
        </label>

        <label style={{ fontWeight: 500 }}>
          <span>Horizontal Position (Left / Right): <strong>{x}%</strong></span>
          <input
            type="range"
            min={0}
            max={100}
            value={x}
            disabled={disabled}
            onChange={(e) => onChange({ photo_pos_x: Number(e.target.value) })}
          />
        </label>

        <label style={{ fontWeight: 500 }}>
          <span>Zoom: <strong>{z}%</strong></span>
          <input
            type="range"
            min={100}
            max={220}
            step={5}
            value={z}
            disabled={disabled}
            onChange={(e) => onChange({ photo_zoom: Number(e.target.value) })}
          />
        </label>

        <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
          <button type="button" disabled={disabled} onClick={() => onChange({ photo_pos_x: 50, photo_pos_y: 15, photo_zoom: 100 })}>
            Top Focus
          </button>
          <button type="button" disabled={disabled} onClick={() => onChange({ photo_pos_x: 50, photo_pos_y: 50, photo_zoom: 100 })}>
            Center
          </button>
          <button type="button" disabled={disabled} onClick={() => onChange({ photo_pos_x: 50, photo_pos_y: 80, photo_zoom: 120 })}>
            Lower / Crop Ceiling
          </button>
          <button type="button" disabled={disabled} onClick={() => onChange({ photo_pos_x: 50, photo_pos_y: 50, photo_zoom: 100 })}>
            Reset
          </button>
        </div>
      </div>
    </div>
  );
}

function LoginForm({ onLoggedIn, onClose }) {
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const res = await adminApi.login(password);
      onLoggedIn(res.token);
    } catch (err) {
      setError(err instanceof AuthError ? "Incorrect password." : `Login failed: ${err.message}`);
    } finally {
      setBusy(false);
      setPassword("");
    }
  };

  return (
    <div className="adm">
      <style>{STYLES}</style>
      <form className="adm-login" onSubmit={submit}>
        <h1>Admin login</h1>
        <input
          type="password"
          placeholder="Password"
          autoFocus
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
        <button type="submit" disabled={busy || !password}>{busy ? "Logging in..." : "Log in"}</button>
        {error && <div className="msg error">{error}</div>}
        <button type="button" onClick={onClose}>Back to website</button>
      </form>
    </div>
  );
}

export default function AdminDashboard({ onClose, initialTab = "works", onRefreshData }) {
  const [token, setToken] = useState(null);
  const [tab, setTab] = useState(TABS.some((t) => t.id === initialTab) ? initialTab : "works");
  const [message, setMessage] = useState(null);
  const [busy, setBusy] = useState(false);

  const [works, setWorks] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [blogs, setBlogs] = useState([]);
  const [packages, setPackages] = useState([]);
  const [cases, setCases] = useState([]);
  const [services, setServices] = useState([]);
  const [team, setTeam] = useState([]);
  const [leads, setLeads] = useState([]);

  const [workForm, setWorkForm] = useState(null);
  const [editingWorkId, setEditingWorkId] = useState(null);
  const [reviewForm, setReviewForm] = useState(null);
  const [editingReviewId, setEditingReviewId] = useState(null);
  const [uploadingField, setUploadingField] = useState(null);
  const [blogForm, setBlogForm] = useState(null);
  const [editingBlogId, setEditingBlogId] = useState(null);
  const [pkgForm, setPkgForm] = useState(null);
  const [editingPkgId, setEditingPkgId] = useState(null);
  const [caseForm, setCaseForm] = useState(null);
  const [editingCaseId, setEditingCaseId] = useState(null);
  const [serviceForm, setServiceForm] = useState(null);
  const [editingServiceId, setEditingServiceId] = useState(null);
  const [teamForm, setTeamForm] = useState(null);
  const [editingTeamId, setEditingTeamId] = useState(null);
  const [teamLayout, setTeamLayout] = useState({ rows: 0, per_row: 4 });

  const [inviteForm, setInviteForm] = useState(EMPTY_INVITE);
  const [inviteLink, setInviteLink] = useState("");

  const notify = (text, isError = false) => setMessage({ text, isError });

  const logout = useCallback(
    async (reason) => {
      if (token) adminApi.logout(token).catch(() => {});
      setToken(null);
      setWorks([]);
      setReviews([]);
      setBlogs([]);
      setPackages([]);
      setCases([]);
      setServices([]);
      setTeam([]);
      setLeads([]);
      setMessage(reason ? { text: reason, isError: true } : null);
    },
    [token]
  );

  const run = async (fn, successText) => {
    setBusy(true);
    setMessage(null);
    try {
      const result = await fn();
      if (successText) notify(successText);
      return result;
    } catch (err) {
      if (err instanceof AuthError) {
        logout("Your session has expired. Please log in again.");
      } else {
        notify(err.message, true);
      }
      return undefined;
    } finally {
      setBusy(false);
    }
  };

  const loadAll = useCallback(async () => {
    if (!token) return;
    try {
      const [w, r, b, p, c, s, t, l, tl] = await Promise.all([
        adminApi.listWorks(token),
        adminApi.listReviews(token),
        adminApi.listBlogs(token),
        adminApi.listPackages(token),
        adminApi.listCaseStudies(token),
        adminApi.listServices(token),
        adminApi.listTeam(token),
        adminApi.listLeads(token),
        adminApi.getTeamLayout(token),
      ]);
      setWorks(w);
      setReviews(r);
      setBlogs(b);
      setPackages(p);
      setCases(c);
      setServices(s);
      setTeam(t);
      setLeads(l);
      if (tl) setTeamLayout({ rows: tl.rows ?? 0, per_row: tl.per_row ?? 4 });
    } catch (err) {
      if (err instanceof AuthError) logout("Your session has expired. Please log in again.");
      else setMessage({ text: `Could not load data: ${err.message}`, isError: true });
    }
  }, [token, logout]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  useEffect(() => {
    if (token) window.history.replaceState({}, "", `/admin/${tab}`);
  }, [tab, token]);

  const afterChange = async () => {
    await loadAll();
    onRefreshData?.();
  };

  if (!token) {
    return <LoginForm onLoggedIn={setToken} onClose={onClose} />;
  }

  // ---------- Works ----------
  const startEditWork = (w) => {
    setEditingWorkId(w.id);
    setWorkForm({
      category: w.category || WORK_CATEGORIES[0],
      client: w.client || "",
      title: w.title || "",
      tagline: w.tagline || "",
      deliverable: w.deliverable || "",
      metrics: w.metrics || "",
      badge: w.badge || "",
      year: w.year || "2026",
      os: w.os || "",
      duration: w.duration || "",
      demo_url: w.demo_url || "",
      video_url: w.video_url || "",
      image: w.image || "",
      galleryText: (w.gallery_images || []).join("\n"),
      aspect_ratio: w.aspect_ratio || "video",
      highlightsText: (w.highlights || []).join(", "),
      paletteText: (w.color_palette || []).join(", "),
    });
  };

  const saveWork = async (e) => {
    e.preventDefault();
    const { highlightsText, paletteText, galleryText, ...rest } = workForm;
    const payload = {
      ...rest,
      os: rest.os || null,
      duration: rest.duration || null,
      demo_url: rest.demo_url || null,
      video_url: rest.video_url || null,
      gallery_images: splitLines(galleryText),
      highlights: splitList(highlightsText),
      color_palette: splitList(paletteText),
      badge: rest.badge || rest.category,
    };
    const ok = editingWorkId
      ? await run(() => adminApi.updateWork(token, editingWorkId, payload), `Updated work "${payload.title}".`)
      : await run(() => adminApi.createWork(token, payload), `Added work "${payload.title}".`);
    if (ok) {
      setWorkForm(null);
      setEditingWorkId(null);
      afterChange();
    }
  };

  const deleteWork = async (w) => {
    if (!window.confirm(`Delete work "${w.title}"? This cannot be undone.`)) return;
    if (await run(() => adminApi.deleteWork(token, w.id), "Work deleted.")) afterChange();
  };

  // ---------- Reviews ----------
  const startEditReview = (r) => {
    setEditingReviewId(r.id);
    setReviewForm({
      name: r.name || "",
      role: r.role || "",
      company: r.company || "",
      avatar: r.avatar || "",
      category: r.category || REVIEW_CATEGORIES[0],
      service: r.service || "",
      rating: r.rating || 5,
      comment: r.comment || "",
      metrics: r.metrics || "",
      highlight: r.highlight || "",
      work_slug: r.work_slug || "",
      client_photo: r.client_photo || "",
      work_photos: reviewPhotos(r),
      work_videos: reviewVideos(r),
      website_url: r.website_url || "",
      youtube_url: r.youtube_url || "",
      homepage_slot: r.homepage_slot ? String(r.homepage_slot) : "",
      project_title: r.project_title || "",
      project_tagline: r.project_tagline || "",
      project_badge: r.project_badge || "",
      project_description: r.project_description || "",
      highlightsText: (r.project_highlights || []).join(", "),
      media_display: r.media_display === "mobile" ? "mobile" : "standard",
      videoLinkDraft: "",
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const onWorkVideosUpload = async (e) => {
    const files = Array.from(e.target.files || []);
    e.target.value = "";
    if (!files.length) return;
    const bad = files.filter((f) => !f.type.startsWith("video/"));
    if (bad.length) {
      notify(`Not a video: ${bad.map((f) => f.name).join(", ")}. Choose MP4, WEBM or MOV files.`, true);
      return;
    }
    setUploadingField("work_videos");
    const urls = await run(async () => {
      const uploaded = [];
      for (const file of files) uploaded.push(await adminApi.uploadFile(token, file));
      return uploaded;
    }, `${files.length} video${files.length > 1 ? "s" : ""} uploaded — click Save to keep ${files.length > 1 ? "them" : "it"}.`);
    setUploadingField(null);
    if (urls) setReviewForm((f) => ({ ...f, work_videos: [...(f.work_videos || []), ...urls] }));
  };

  const addVideoLink = () => {
    const link = (reviewForm.videoLinkDraft || "").trim();
    if (!/^https?:\/\//i.test(link)) {
      notify("Enter a full video link starting with https:// (YouTube, Vimeo or an MP4 URL).", true);
      return;
    }
    setReviewForm((f) => ({
      ...f,
      work_videos: (f.work_videos || []).includes(link) ? f.work_videos : [...(f.work_videos || []), link],
      videoLinkDraft: "",
    }));
  };

  const removeWorkVideo = (idx) =>
    setReviewForm((f) => ({ ...f, work_videos: (f.work_videos || []).filter((_, i) => i !== idx) }));

  const setHomepageSlot = async (review, slot) => {
    const label = slot ? `Homepage slot ${slot} now shows ${review.name}.` : `${review.name} removed from the homepage.`;
    if (await run(() => adminApi.setHomepageSlot(token, review.id, slot), label)) afterChange();
  };

  const onWorkPhotosUpload = async (e) => {
    const files = Array.from(e.target.files || []);
    e.target.value = "";
    if (!files.length) return;
    const bad = files.filter((f) => !f.type.startsWith("image/"));
    if (bad.length) {
      notify(`Not an image: ${bad.map((f) => f.name).join(", ")}. Choose JPG, PNG, WEBP or GIF files.`, true);
      return;
    }
    setUploadingField("work_photos");
    const urls = await run(async () => {
      const uploaded = [];
      for (const file of files) uploaded.push(await adminApi.uploadFile(token, file));
      return uploaded;
    }, `${files.length} photo${files.length > 1 ? "s" : ""} uploaded — click Save to keep ${files.length > 1 ? "them" : "it"}.`);
    setUploadingField(null);
    if (urls) setReviewForm((f) => ({ ...f, work_photos: [...(f.work_photos || []), ...urls] }));
  };

  const removeWorkPhoto = (idx) =>
    setReviewForm((f) => ({ ...f, work_photos: (f.work_photos || []).filter((_, i) => i !== idx) }));

  const moveWorkPhotoFirst = (idx) =>
    setReviewForm((f) => {
      const list = [...(f.work_photos || [])];
      const [item] = list.splice(idx, 1);
      return { ...f, work_photos: [item, ...list] };
    });

  const onReviewMediaUpload = (field, kind) => async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (!file.type.startsWith(`${kind}/`)) {
      notify(kind === "video" ? "Please choose a video file (MP4, WEBM or MOV)." : "Please choose an image file (JPG, PNG, WEBP or GIF).", true);
      return;
    }
    setUploadingField(field);
    const url = await run(() => adminApi.uploadFile(token, file), `${file.name} uploaded — click Save to keep it.`);
    setUploadingField(null);
    if (url) setReviewForm((f) => ({ ...f, [field]: url }));
  };

  const onReviewPhoto = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!["image/jpeg", "image/png"].includes(file.type)) {
      notify("Photo must be JPG or PNG.", true);
      e.target.value = "";
      return;
    }
    try {
      let dataUrl;
      if (file.size > 30 * 1024) {
        dataUrl = (await compressImageTo30KB(file)).dataUrl;
      } else {
        dataUrl = await new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(reader.result);
          reader.onerror = () => reject(new Error("Could not read file."));
          reader.readAsDataURL(file);
        });
      }
      setReviewForm((f) => ({ ...f, avatar: dataUrl }));
    } catch (err) {
      notify(err.message, true);
    }
  };

  const saveReview = async (e) => {
    e.preventDefault();
    const { highlightsText, videoLinkDraft, ...formRest } = reviewForm;
    if ((videoLinkDraft || "").trim()) {
      notify("You typed a video link but didn't click \"Add link\". Add it or clear the box, then save.", true);
      return;
    }
    const payload = {
      ...formRest,
      rating: Number(reviewForm.rating) || 5,
      work_slug: reviewForm.work_slug || null,
      homepage_slot: reviewForm.homepage_slot ? Number(reviewForm.homepage_slot) : null,
      project_highlights: splitList(highlightsText),
    };
    delete payload.work_video; // derived from work_videos on the server
    if (!payload.avatar) delete payload.avatar;
    const ok = editingReviewId
      ? await run(() => adminApi.updateReview(token, editingReviewId, payload), `Updated review from ${payload.name}.`)
      : await run(() => adminApi.createReview(token, payload), `Added review from ${payload.name}.`);
    if (ok) {
      setReviewForm(null);
      setEditingReviewId(null);
      afterChange();
    }
  };

  const toggleReview = async (r) => {
    if (await run(() => adminApi.toggleReview(token, r.id), r.approved ? "Review hidden." : "Review approved.")) afterChange();
  };

  const deleteReview = async (r) => {
    if (!window.confirm(`Delete review from "${r.name}"? This cannot be undone.`)) return;
    if (await run(() => adminApi.deleteReview(token, r.id), "Review deleted.")) afterChange();
  };

  const createInvite = async (e) => {
    e.preventDefault();
    const res = await run(() => adminApi.createInvite(token, inviteForm), "Review link created.");
    if (res) {
      setInviteLink(`${window.location.origin}/r/${res.code}`);
      setInviteForm(EMPTY_INVITE);
    }
  };

  // ---------- Blogs ----------
  const startEditBlog = (b) => {
    setEditingBlogId(b.id);
    setBlogForm({
      title: b.title,
      category: b.category,
      excerpt: b.excerpt,
      content: b.content,
      tagsText: (b.tags || []).join(", "),
      cover_image: b.cover_image,
      video_embed_url: b.video_embed_url || "",
      author_name: b.author_name || "",
      published_date: b.published_date || today(),
      expires_at: b.expires_at || "",
      published: b.published,
      featured: b.featured,
    });
  };

  const saveBlog = async (e) => {
    e.preventDefault();
    const { tagsText, ...rest } = blogForm;
    const payload = {
      ...rest,
      tags: splitList(tagsText),
      video_embed_url: rest.video_embed_url?.trim() || null,
      expires_at: rest.expires_at || null,
    };
    const ok = editingBlogId
      ? await run(() => adminApi.updateBlog(token, editingBlogId, payload), `Updated "${payload.title}".`)
      : await run(() => adminApi.createBlog(token, payload), `Added "${payload.title}".`);
    if (ok) {
      setBlogForm(null);
      setEditingBlogId(null);
      afterChange();
    }
  };

  const toggleBlog = async (b) => {
    if (await run(() => adminApi.toggleBlog(token, b.id), b.published ? "Post hidden." : "Post published.")) afterChange();
  };

  const deleteBlog = async (b) => {
    if (!window.confirm(`Delete post "${b.title}"? This cannot be undone.`)) return;
    if (await run(() => adminApi.deleteBlog(token, b.id), "Post deleted.")) afterChange();
  };

  // ---------- Packages ----------
  const startEditPkg = (p) => {
    setEditingPkgId(p.id);
    setPkgForm({
      name: p.name || "",
      billing_type: p.billing_type || "Monthly",
      price_indicator: p.price_indicator || "Custom Quote",
      tag: p.tag || "Core Suite",
      recommended_for: p.recommended_for || "",
      inclusionsText: (p.inclusions || []).join("\n"),
      highlight: Boolean(p.highlight),
      sort_order: p.sort_order || 1,
    });
  };

  const savePkg = async (e) => {
    e.preventDefault();
    const { inclusionsText, ...rest } = pkgForm;
    const payload = {
      ...rest,
      inclusions: splitLines(inclusionsText),
      sort_order: Number(rest.sort_order) || 1,
    };
    const ok = editingPkgId
      ? await run(() => adminApi.updatePackage(token, editingPkgId, payload), `Updated package "${payload.name}".`)
      : await run(() => adminApi.createPackage(token, payload), `Added package "${payload.name}".`);
    if (ok) {
      setPkgForm(null);
      setEditingPkgId(null);
      afterChange();
    }
  };

  const deletePkg = async (p) => {
    if (!window.confirm(`Delete package "${p.name}"?`)) return;
    if (await run(() => adminApi.deletePackage(token, p.id), "Package deleted.")) afterChange();
  };

  // ---------- Case Studies ----------
  const startEditCase = (c) => {
    setEditingCaseId(c.id);
    setCaseForm({
      client: c.client || "",
      category: c.category || "",
      description: c.description || "",
      summary: c.summary || "",
      metricsText: formatMetricsLines(c.metrics),
      sort_order: c.sort_order || 1,
    });
  };

  const saveCase = async (e) => {
    e.preventDefault();
    const { metricsText, ...rest } = caseForm;
    const payload = {
      ...rest,
      metrics: parseMetricsLines(metricsText),
      sort_order: Number(rest.sort_order) || 1,
    };
    const ok = editingCaseId
      ? await run(() => adminApi.updateCaseStudy(token, editingCaseId, payload), `Updated case study "${payload.client}".`)
      : await run(() => adminApi.createCaseStudy(token, payload), `Added case study "${payload.client}".`);
    if (ok) {
      setCaseForm(null);
      setEditingCaseId(null);
      afterChange();
    }
  };

  const deleteCase = async (c) => {
    if (!window.confirm(`Delete case study "${c.client}"?`)) return;
    if (await run(() => adminApi.deleteCaseStudy(token, c.id), "Case study deleted.")) afterChange();
  };

  // ---------- Services ----------
  const startEditService = (s) => {
    setEditingServiceId(s.id);
    setServiceForm({
      title: s.title || "",
      short_title: s.short_title || "",
      badge: s.badge || "",
      short_desc: s.short_desc || "",
      hero_headline: s.hero_headline || "",
      hero_subheadline: s.hero_subheadline || "",
      benefits: s.benefits || "",
      image: s.image || "",
      deliverablesText: (s.deliverables || []).join("\n"),
      toolsText: (s.tools || []).join(", "),
      tagsText: (s.tags || []).join(", "),
    });
  };

  const saveService = async (e) => {
    e.preventDefault();
    const { deliverablesText, toolsText, tagsText, ...rest } = serviceForm;
    const payload = {
      ...rest,
      deliverables: splitLines(deliverablesText),
      tools: splitList(toolsText),
      tags: splitList(tagsText),
    };
    const ok = await run(
      () => adminApi.updateService(token, editingServiceId, payload),
      `Updated service "${payload.title}".`
    );
    if (ok) {
      setServiceForm(null);
      setEditingServiceId(null);
      afterChange();
    }
  };

  // ---------- Team Members ----------
  const startEditTeam = (m) => {
    setEditingTeamId(m.id);
    setTeamForm({
      name: m.name || "",
      role: m.role || "",
      department: m.department || "Core Team",
      bio: m.bio || "",
      photo: m.photo || "",
      photo_pos_x: m.photo_pos_x ?? 50,
      photo_pos_y: m.photo_pos_y ?? 50,
      photo_zoom: m.photo_zoom ?? 100,
      experience: m.experience || "",
      linkedin_url: m.linkedin_url || "",
      sort_order: m.sort_order ?? 1,
      active: m.active !== false,
    });
  };

  const onTeamPhotoUpload = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    try {
      validateTeamPhotoFile(file);
    } catch (err) {
      notify(err.message || "Please choose a valid image file.", true);
      return;
    }
    setUploadingField("team_photo");
    const url = await run(
      () => adminApi.uploadFile(token, file),
      `${file.name} uploaded — click "${editingTeamId ? "Save changes" : "Add team member"}" to publish it.`
    );
    setUploadingField(null);
    if (url) setTeamForm((f) => ({ ...f, photo: url, photo_pos_x: 50, photo_pos_y: 50, photo_zoom: 100 }));
  };

  const saveTeam = async (e) => {
    e.preventDefault();
    const rawLinkedin = (teamForm.linkedin_url || "").trim();
    const normalizedLinkedin = rawLinkedin && !/^https?:\/\//i.test(rawLinkedin) ? `https://${rawLinkedin}` : rawLinkedin;
    const payload = {
      ...teamForm,
      photo_pos_x: Math.max(0, Math.min(100, Number(teamForm.photo_pos_x ?? 50))),
      photo_pos_y: Math.max(0, Math.min(100, Number(teamForm.photo_pos_y ?? 50))),
      photo_zoom: Math.max(100, Math.min(250, Number(teamForm.photo_zoom ?? 100))),
      linkedin_url: normalizedLinkedin || null,
      sort_order: Number(teamForm.sort_order) || 1,
      active: Boolean(teamForm.active),
    };
    const ok = editingTeamId
      ? await run(() => adminApi.updateTeamMember(token, editingTeamId, payload), `Updated team member "${payload.name}".`)
      : await run(() => adminApi.createTeamMember(token, payload), `Added team member "${payload.name}".`);
    if (ok) {
      setTeamForm(null);
      setEditingTeamId(null);
      afterChange();
    }
  };

  const deleteTeam = async (m) => {
    if (!window.confirm(`Delete team member "${m.name}"?`)) return;
    if (await run(() => adminApi.deleteTeamMember(token, m.id), "Team member deleted.")) afterChange();
  };

  const saveTeamLayout = async (e) => {
    e.preventDefault();
    const payload = { rows: Number(teamLayout.rows) || 0, per_row: Number(teamLayout.per_row) || 4 };
    const saved = await run(
      () => adminApi.updateTeamLayout(token, payload),
      payload.rows
        ? `Team layout saved: ${payload.rows} row${payload.rows > 1 ? "s" : ""} × ${payload.per_row} per row.`
        : `Team layout saved: all members, ${payload.per_row} per row.`
    );
    if (saved) {
      setTeamLayout(saved);
      afterChange();
    }
  };

  // ---------- Leads ----------
  const updateLead = async (lead, status) => {
    if (await run(() => adminApi.updateLead(token, lead.id, status), "Lead status updated.")) loadAll();
  };

  const bind = (setter) => (key) => ({
    value: setter.form[key] ?? "",
    onChange: (e) => setter.set((f) => ({ ...f, [key]: e.target.value })),
  });
  const wf = bind({ form: workForm || {}, set: setWorkForm });
  const rf = bind({ form: reviewForm || {}, set: setReviewForm });
  const bf = bind({ form: blogForm || {}, set: setBlogForm });
  const pf = bind({ form: pkgForm || {}, set: setPkgForm });
  const cf = bind({ form: caseForm || {}, set: setCaseForm });
  const sf = bind({ form: serviceForm || {}, set: setServiceForm });
  const tf = bind({ form: teamForm || {}, set: setTeamForm });

  const tabCounts = {
    works: works.length,
    reviews: reviews.length,
    blogs: blogs.length,
    packages: packages.length,
    cases: cases.length,
    services: services.length,
    team: team.length,
    leads: leads.length,
  };

  return (
    <div className="adm">
      <style>{STYLES}</style>
      <header>
        <h1>Admin Dashboard</h1>
        <span className="spacer" />
        <button onClick={loadAll} disabled={busy}>Refresh</button>
        <button onClick={onClose}>View website</button>
        <button onClick={() => logout()}>Log out</button>
      </header>

      <nav>
        {TABS.map((t) => (
          <button key={t.id} className={tab === t.id ? "active" : ""} onClick={() => setTab(t.id)}>
            {t.label} ({tabCounts[t.id]})
          </button>
        ))}
      </nav>

      {message && <div className={`msg${message.isError ? " error" : ""}`}>{message.text}</div>}

      {/* ---------------- WORKS ---------------- */}
      {tab === "works" && (
        <section>
          {workForm ? (
            <form className="grid" onSubmit={saveWork}>
              <Field label="Category">
                <select {...wf("category")}>
                  {[...new Set([...WORK_CATEGORIES, workForm.category])].map((c) => <option key={c}>{c}</option>)}
                </select>
              </Field>
              <Field label="Client *"><input required {...wf("client")} /></Field>
              <Field label="Title *"><input required {...wf("title")} /></Field>
              <Field label="Tagline *"><input required {...wf("tagline")} /></Field>
              <Field label="Metrics *"><input required {...wf("metrics")} /></Field>
              <Field label="Image URL *"><input required type="url" {...wf("image")} /></Field>
              <Field label="Video URL"><input type="url" {...wf("video_url")} /></Field>
              <Field label="Live Work URL (See More button)"><input type="url" placeholder="https://example.com" {...wf("demo_url")} /></Field>
              <Field label="Display frame">
                <select {...wf("aspect_ratio")}>
                  <option value="video">Video</option>
                  <option value="browser">Browser</option>
                  <option value="mobile">Mobile</option>
                  <option value="showcase">Showcase</option>
                </select>
              </Field>
              <Field label="Badge"><input {...wf("badge")} /></Field>
              <Field label="Year"><input {...wf("year")} /></Field>
              <Field label="Platform / OS (e.g. iOS & Android)"><input {...wf("os")} /></Field>
              <Field label="Duration"><input {...wf("duration")} /></Field>
              <Field label="Color Palette Hexes (comma separated)"><input placeholder="#4f46e5, #0f172a" {...wf("paletteText")} /></Field>
              <Field label="Gallery Photo URLs (one URL per line, optional)" full>
                <textarea placeholder="https://example.com/photo-2.jpg&#10;https://example.com/photo-3.jpg" {...wf("galleryText")} />
              </Field>
              <Field label="Deliverable *" full><textarea required {...wf("deliverable")} /></Field>
              <Field label="Highlights (comma separated)" full><input {...wf("highlightsText")} /></Field>
              <div className="actions">
                <button type="submit" disabled={busy}>{editingWorkId ? "Save changes" : "Save work"}</button>
                <button type="button" onClick={() => { setWorkForm(null); setEditingWorkId(null); }}>Cancel</button>
              </div>
            </form>
          ) : (
            <p><button onClick={() => { setEditingWorkId(null); setWorkForm(EMPTY_WORK); }}>+ Add work</button></p>
          )}
          <div className="table-wrap">
            <table>
              <thead><tr><th>ID</th><th>Client</th><th>Title</th><th>Category</th><th>Year</th><th>Actions</th></tr></thead>
              <tbody>
                {works.map((w) => (
                  <tr key={w.id}>
                    <td>{w.id}</td><td>{w.client}</td><td>{w.title}</td><td>{w.category}</td><td>{w.year}</td>
                    <td className="actions">
                      <button onClick={() => startEditWork(w)} disabled={busy}>Edit</button>
                      <button className="danger" onClick={() => deleteWork(w)} disabled={busy}>Delete</button>
                    </td>
                  </tr>
                ))}
                {!works.length && <tr><td colSpan={6}>No works.</td></tr>}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* ---------------- REVIEWS ---------------- */}
      {tab === "reviews" && (
        <section>
          <h2>Client review link</h2>
          <form className="grid" onSubmit={createInvite}>
            <Field label="Client name">
              <input value={inviteForm.client_name} onChange={(e) => setInviteForm({ ...inviteForm, client_name: e.target.value })} />
            </Field>
            <Field label="Company">
              <input value={inviteForm.company} onChange={(e) => setInviteForm({ ...inviteForm, company: e.target.value })} />
            </Field>
            <Field label="Service">
              <input value={inviteForm.service} onChange={(e) => setInviteForm({ ...inviteForm, service: e.target.value })} />
            </Field>
            <Field label="Category">
              <select value={inviteForm.category} onChange={(e) => setInviteForm({ ...inviteForm, category: e.target.value })}>
                {REVIEW_CATEGORIES.map((c) => <option key={c}>{c}</option>)}
              </select>
            </Field>
            <div className="actions">
              <button type="submit" disabled={busy}>Create link</button>
              {inviteLink && (
                <>
                  <input readOnly value={inviteLink} onFocus={(e) => e.target.select()} style={{ maxWidth: 320 }} />
                  <button type="button" onClick={() => navigator.clipboard?.writeText(inviteLink).then(() => notify("Link copied."))}>Copy</button>
                </>
              )}
            </div>
          </form>

          <h2>Homepage reviews</h2>
          <p className="muted">
            These three reviews appear in the &quot;What Our Clients Say&quot; slider on the homepage, in this order.
            Pick a review for each slot, or edit it to change its client details, review text and project media.
          </p>
          <div className="slots">
            {HOMEPAGE_SLOTS.map((slot) => {
              const r = reviews.find((x) => x.homepage_slot === slot);
              return (
                <div className="slot" key={slot}>
                  <strong>Slot {slot}{slot === 1 ? " (shown first)" : ""}</strong>
                  {r ? (
                    <>
                      <div className="row">
                        {(r.avatar || r.client_photo) && <img src={r.avatar || r.client_photo} alt="" />}
                        <span><b>{r.name}</b><br /><span className="muted">{r.role} · {r.company}</span></span>
                      </div>
                      <span className="muted">
                        {reviewPhotos(r).length} photo(s) · {reviewVideos(r).length + (r.youtube_url && !reviewVideos(r).includes(r.youtube_url) ? 1 : 0)} video(s)
                        {r.project_title ? ` · ${r.project_title}` : ""}
                      </span>
                      {!r.approved && <span className="warn">Hidden — approve it or it won&apos;t show on the homepage.</span>}
                      <div className="row">
                        <button onClick={() => startEditReview(r)} disabled={busy}>Edit</button>
                        <a href={`/project-media/${encodeURIComponent(r.slug)}`} target="_blank" rel="noopener noreferrer">Media page</a>
                        <button onClick={() => setHomepageSlot(r, null)} disabled={busy}>Remove</button>
                      </div>
                    </>
                  ) : (
                    <span className="muted">Empty — the homepage shows the other slots.</span>
                  )}
                  <select
                    value=""
                    disabled={busy}
                    onChange={(e) => {
                      const pick = reviews.find((x) => String(x.id) === e.target.value);
                      if (pick) setHomepageSlot(pick, slot);
                    }}
                  >
                    <option value="">{r ? "Replace with…" : "Choose a review…"}</option>
                    {reviews.filter((x) => x.id !== r?.id).map((x) => (
                      <option key={x.id} value={x.id}>
                        {x.name} — {x.company}{x.homepage_slot ? ` (slot ${x.homepage_slot})` : ""}{x.approved ? "" : " [hidden]"}
                      </option>
                    ))}
                  </select>
                </div>
              );
            })}
          </div>

          <h2>All reviews</h2>
          {reviewForm ? (
            <form className="grid" onSubmit={saveReview}>
              <h3>{editingReviewId ? `Editing review #${editingReviewId}` : "New review"} — client details</h3>
              <Field label="Name *"><input required {...rf("name")} /></Field>
              <Field label="Role *"><input required {...rf("role")} /></Field>
              <Field label="Company *"><input required {...rf("company")} /></Field>
              <Field label="Photo (JPG/PNG, max 30 KB, larger files are compressed)">
                <input type="file" accept="image/jpeg,image/png" onChange={onReviewPhoto} />
                {reviewForm.avatar && (
                  <span className="muted" style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <img src={reviewForm.avatar} alt="" style={{ width: 40, height: 40, objectFit: "cover", borderRadius: 6 }} />
                    Photo attached.
                  </span>
                )}
              </Field>
              <MediaUploadField
                label="Client Photo Upload (JPG/PNG/WEBP, shown on the media page)" kind="image" value={reviewForm.client_photo}
                uploading={uploadingField === "client_photo"} disabled={busy}
                onFile={onReviewMediaUpload("client_photo", "image")}
                onClear={() => setReviewForm((f) => ({ ...f, client_photo: "" }))}
              />

              <h3>Review</h3>
              <Field label="Service *"><input required {...rf("service")} /></Field>
              <Field label="Category">
                <select {...rf("category")}>
                  {[...new Set([...REVIEW_CATEGORIES, reviewForm.category])].map((c) => <option key={c}>{c}</option>)}
                </select>
              </Field>
              <Field label="Rating">
                <select {...rf("rating")}>{[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n}</option>)}</select>
              </Field>
              <Field label="Metrics (green result badge)"><input {...rf("metrics")} /></Field>
              <Field label="Highlight"><input {...rf("highlight")} /></Field>
              <Field label="Show on homepage">
                <select {...rf("homepage_slot")}>
                  <option value="">Not on homepage</option>
                  {HOMEPAGE_SLOTS.map((n) => {
                    const holder = reviews.find((x) => x.homepage_slot === n && x.id !== editingReviewId);
                    return <option key={n} value={String(n)}>Slot {n}{holder ? ` (replaces ${holder.name})` : ""}</option>;
                  })}
                </select>
              </Field>
              <Field label="Comment *" full><textarea required {...rf("comment")} /></Field>

              <h3>Project details (shown on the review card and the project media page)</h3>
              <Field label="Project title"><input placeholder="Defaults to the linked work's title" {...rf("project_title")} /></Field>
              <Field label="Project tagline"><input {...rf("project_tagline")} /></Field>
              <Field label="Project badge (small label)"><input placeholder="e.g. Telecaller App" {...rf("project_badge")} /></Field>
              <Field label="Photo style">
                <select {...rf("media_display")}>
                  <option value="standard">Standard (landscape photos)</option>
                  <option value="mobile">Mobile app screens (phone frames)</option>
                </select>
              </Field>
              <Field label="Linked portfolio work (its photos/videos are added after this review's own)">
                <select {...rf("work_slug")}>
                  <option value="">None</option>
                  {works.map((w) => <option key={w.id} value={w.slug}>{w.client} — {w.title}</option>)}
                </select>
              </Field>
              <Field label="Website URL (See More button)"><input type="url" placeholder="https://client-website.com" {...rf("website_url")} /></Field>
              <Field label="Project description" full><textarea {...rf("project_description")} /></Field>
              <Field label="Project highlights (comma separated)" full><input {...rf("highlightsText")} /></Field>

              <h3>Project media</h3>
              <label className="full">
                Photos — select several at once (JPG/PNG/WEBP/GIF). The first two appear on the homepage card; all appear on the media page.
                <input
                  type="file" multiple accept="image/jpeg,image/png,image/webp,image/gif"
                  onChange={onWorkPhotosUpload} disabled={busy || !!uploadingField}
                />
                {uploadingField === "work_photos" && <span className="muted">Uploading…</span>}
                {(reviewForm.work_photos || []).length > 0 && (
                  <span className="thumbs">
                    {reviewForm.work_photos.map((url, idx) => (
                      <span key={url}>
                        <img src={url} alt={`Work photo ${idx + 1}`} style={{ width: 90, height: 90, objectFit: "cover", borderRadius: 6, outline: idx < 2 ? "2px solid #4f46e5" : "none" }} />
                        <span className="muted">{idx < 2 ? `Card photo ${idx + 1}` : `Photo ${idx + 1}`}</span>
                        <span style={{ display: "flex", gap: 4 }}>
                          {idx > 0 && <button type="button" onClick={(e) => { e.preventDefault(); moveWorkPhotoFirst(idx); }}>First</button>}
                          <button type="button" onClick={(e) => { e.preventDefault(); removeWorkPhoto(idx); }}>Remove</button>
                        </span>
                      </span>
                    ))}
                  </span>
                )}
              </label>
              <label className="full">
                Videos — upload files (MP4/WEBM/MOV, several at once) or add YouTube / Vimeo links below.
                <input
                  type="file" multiple accept="video/mp4,video/webm,video/quicktime"
                  onChange={onWorkVideosUpload} disabled={busy || !!uploadingField}
                />
                {uploadingField === "work_videos" && <span className="muted">Uploading…</span>}
                <span style={{ display: "flex", gap: 6, marginTop: 6 }}>
                  <input type="url" placeholder="https://www.youtube.com/watch?v=..." {...rf("videoLinkDraft")}
                    onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addVideoLink(); } }} />
                  <button type="button" onClick={(e) => { e.preventDefault(); addVideoLink(); }}>Add link</button>
                </span>
                {(reviewForm.work_videos || []).length > 0 && (
                  <span className="thumbs">
                    {reviewForm.work_videos.map((url, idx) => (
                      <span key={url}>
                        {/youtube\.com|youtu\.be|vimeo\.com/i.test(url) ? (
                          <a href={url} target="_blank" rel="noopener noreferrer" style={{ maxWidth: 180, wordBreak: "break-all" }}>{url}</a>
                        ) : (
                          <video src={url} style={{ width: 160, height: 90, background: "#000" }} muted controls preload="metadata" />
                        )}
                        <button type="button" onClick={(e) => { e.preventDefault(); removeWorkVideo(idx); }}>Remove</button>
                      </span>
                    ))}
                  </span>
                )}
              </label>
              <Field label="YouTube Video Link (legacy single link, also shown as a video)"><input type="url" placeholder="https://www.youtube.com/watch?v=..." {...rf("youtube_url")} /></Field>

              <div className="actions">
                <button type="submit" disabled={busy || !!uploadingField}>{editingReviewId ? "Save changes" : "Save review"}</button>
                <button type="button" onClick={() => { setReviewForm(null); setEditingReviewId(null); }}>Cancel</button>
              </div>
            </form>
          ) : (
            <p><button onClick={() => { setEditingReviewId(null); setReviewForm(EMPTY_REVIEW); }}>+ Add review</button></p>
          )}
          <div className="table-wrap">
            <table>
              <thead><tr><th>ID</th><th>Name</th><th>Company</th><th>Rating</th><th>Comment</th><th>Media</th><th>Homepage</th><th>Status</th><th>Actions</th></tr></thead>
              <tbody>
                {reviews.map((r) => (
                  <tr key={r.id}>
                    <td>{r.id}</td><td>{r.name}</td><td>{r.company}</td><td>{r.rating}</td>
                    <td>{r.comment.length > 120 ? `${r.comment.slice(0, 120)}…` : r.comment}</td>
                    <td>
                      {reviewPhotos(r).length} photos · {reviewVideos(r).length} videos
                      <br />
                      <a href={`/project-media/${encodeURIComponent(r.slug)}`} target="_blank" rel="noopener noreferrer">Media page</a>
                    </td>
                    <td>
                      <select
                        value={r.homepage_slot ? String(r.homepage_slot) : ""}
                        disabled={busy}
                        onChange={(e) => setHomepageSlot(r, e.target.value ? Number(e.target.value) : null)}
                      >
                        <option value="">—</option>
                        {HOMEPAGE_SLOTS.map((n) => <option key={n} value={String(n)}>Slot {n}</option>)}
                      </select>
                    </td>
                    <td>{r.approved ? "Visible" : "Pending / Hidden"}</td>
                    <td className="actions">
                      <button onClick={() => startEditReview(r)} disabled={busy}>Edit</button>
                      <button onClick={() => toggleReview(r)} disabled={busy}>{r.approved ? "Hide" : "Approve"}</button>
                      <button className="danger" onClick={() => deleteReview(r)} disabled={busy}>Delete</button>
                    </td>
                  </tr>
                ))}
                {!reviews.length && <tr><td colSpan={9}>No reviews.</td></tr>}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* ---------------- BLOGS ---------------- */}
      {tab === "blogs" && (
        <section>
          {blogForm ? (
            <form className="grid" onSubmit={saveBlog}>
              <Field label="Title *" full><input required {...bf("title")} /></Field>
              <Field label="Category">
                <select {...bf("category")}>
                  {[...new Set([...BLOG_CATEGORIES, blogForm.category])].map((c) => <option key={c}>{c}</option>)}
                </select>
              </Field>
              <Field label="Cover image URL *"><input required type="url" {...bf("cover_image")} /></Field>
              <Field label="Video embed URL (YouTube / Vimeo, optional)"><input type="url" {...bf("video_embed_url")} /></Field>
              <Field label="Author"><input {...bf("author_name")} /></Field>
              <Field label="Publish date"><input type="date" {...bf("published_date")} /></Field>
              <Field label="Expiry date (optional)"><input type="date" {...bf("expires_at")} /></Field>
              <Field label="Tags (comma separated)"><input {...bf("tagsText")} /></Field>
              <label className="check">
                <input type="checkbox" checked={blogForm.published} onChange={(e) => setBlogForm({ ...blogForm, published: e.target.checked })} /> Published
              </label>
              <label className="check">
                <input type="checkbox" checked={blogForm.featured} onChange={(e) => setBlogForm({ ...blogForm, featured: e.target.checked })} /> Featured
              </label>
              <Field label="Excerpt *" full><textarea required {...bf("excerpt")} /></Field>
              <Field label="Content *" full><textarea required style={{ minHeight: 200 }} {...bf("content")} /></Field>
              <div className="actions">
                <button type="submit" disabled={busy}>{editingBlogId ? "Save changes" : "Save post"}</button>
                <button type="button" onClick={() => { setBlogForm(null); setEditingBlogId(null); }}>Cancel</button>
              </div>
            </form>
          ) : (
            <p style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
              <button onClick={() => { setEditingBlogId(null); setBlogForm(emptyBlog()); }}>+ Add post</button>
              <a href="/blog" target="_blank" rel="noreferrer" style={{ fontSize: 13 }}>
                Open public /blog page ↗
              </a>
            </p>
          )}
          <div className="table-wrap">
            <table>
              <thead><tr><th>ID</th><th>Title</th><th>Category</th><th>Publish date</th><th>Expires</th><th>Status</th><th>Views</th><th>Actions</th></tr></thead>
              <tbody>
                {blogs.map((b) => (
                  <tr key={b.id}>
                    <td>{b.id}</td><td>{b.title}{b.featured ? " (featured)" : ""}</td><td>{b.category}</td>
                    <td>{b.published_date}</td><td>{b.expires_at || "—"}</td><td>{blogStatus(b)}</td><td>{b.views_count}</td>
                    <td className="actions">
                      {blogStatus(b) === "Live" && (
                        <button onClick={() => window.open(`/blog/${encodeURIComponent(b.slug)}`, "_blank", "noopener")}>
                          View
                        </button>
                      )}
                      <button onClick={() => startEditBlog(b)} disabled={busy}>Edit</button>
                      <button onClick={() => toggleBlog(b)} disabled={busy}>{b.published ? "Hide" : "Publish"}</button>
                      <button className="danger" onClick={() => deleteBlog(b)} disabled={busy}>Delete</button>
                    </td>
                  </tr>
                ))}
                {!blogs.length && <tr><td colSpan={8}>No posts.</td></tr>}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* ---------------- PACKAGES ---------------- */}
      {tab === "packages" && (
        <section>
          {pkgForm ? (
            <form className="grid" onSubmit={savePkg}>
              <Field label="Package Name *"><input required {...pf("name")} /></Field>
              <Field label="Billing Type *"><input required placeholder="Monthly / One-time" {...pf("billing_type")} /></Field>
              <Field label="Price Indicator"><input placeholder="Custom Quote / ₹45,000/mo" {...pf("price_indicator")} /></Field>
              <Field label="Badge Tag"><input placeholder="Most Popular / Core Suite" {...pf("tag")} /></Field>
              <Field label="Sort Order"><input type="number" {...pf("sort_order")} /></Field>
              <label className="check">
                <input type="checkbox" checked={pkgForm.highlight} onChange={(e) => setPkgForm({ ...pkgForm, highlight: e.target.checked })} /> Highlighted / Popular
              </label>
              <Field label="Recommended For *" full><input required {...pf("recommended_for")} /></Field>
              <Field label="Inclusions (one per line)" full><textarea style={{ minHeight: 120 }} {...pf("inclusionsText")} /></Field>
              <div className="actions">
                <button type="submit" disabled={busy}>{editingPkgId ? "Save changes" : "Save package"}</button>
                <button type="button" onClick={() => { setPkgForm(null); setEditingPkgId(null); }}>Cancel</button>
              </div>
            </form>
          ) : (
            <p><button onClick={() => { setEditingPkgId(null); setPkgForm(EMPTY_PACKAGE); }}>+ Add package</button></p>
          )}
          <div className="table-wrap">
            <table>
              <thead><tr><th>ID</th><th>Name</th><th>Billing</th><th>Price</th><th>Tag</th><th>Inclusions</th><th>Actions</th></tr></thead>
              <tbody>
                {packages.map((p) => (
                  <tr key={p.id}>
                    <td>{p.id}</td><td>{p.name}{p.highlight ? " ★" : ""}</td><td>{p.billing_type}</td>
                    <td>{p.price_indicator}</td><td>{p.tag}</td><td>{(p.inclusions || []).length} items</td>
                    <td className="actions">
                      <button onClick={() => startEditPkg(p)} disabled={busy}>Edit</button>
                      <button className="danger" onClick={() => deletePkg(p)} disabled={busy}>Delete</button>
                    </td>
                  </tr>
                ))}
                {!packages.length && <tr><td colSpan={7}>No packages.</td></tr>}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* ---------------- CASE STUDIES ---------------- */}
      {tab === "cases" && (
        <section>
          {caseForm ? (
            <form className="grid" onSubmit={saveCase}>
              <Field label="Client *"><input required {...cf("client")} /></Field>
              <Field label="Category *"><input required {...cf("category")} /></Field>
              <Field label="Sort Order"><input type="number" {...cf("sort_order")} /></Field>
              <Field label="Description *" full><textarea required {...cf("description")} /></Field>
              <Field label="Summary *" full><textarea required {...cf("summary")} /></Field>
              <Field label="Metrics (one per line: Label | Value | text)" full>
                <textarea style={{ minHeight: 100 }} placeholder="ROAS Lift | 4.2x | text" {...cf("metricsText")} />
              </Field>
              <div className="actions">
                <button type="submit" disabled={busy}>{editingCaseId ? "Save changes" : "Save case study"}</button>
                <button type="button" onClick={() => { setCaseForm(null); setEditingCaseId(null); }}>Cancel</button>
              </div>
            </form>
          ) : (
            <p><button onClick={() => { setEditingCaseId(null); setCaseForm(EMPTY_CASE); }}>+ Add case study</button></p>
          )}
          <div className="table-wrap">
            <table>
              <thead><tr><th>ID</th><th>Client</th><th>Category</th><th>Summary</th><th>Actions</th></tr></thead>
              <tbody>
                {cases.map((c) => (
                  <tr key={c.id}>
                    <td>{c.id}</td><td>{c.client}</td><td>{c.category}</td>
                    <td>{c.summary.length > 120 ? `${c.summary.slice(0, 120)}…` : c.summary}</td>
                    <td className="actions">
                      <button onClick={() => startEditCase(c)} disabled={busy}>Edit</button>
                      <button className="danger" onClick={() => deleteCase(c)} disabled={busy}>Delete</button>
                    </td>
                  </tr>
                ))}
                {!cases.length && <tr><td colSpan={5}>No case studies.</td></tr>}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* ---------------- SERVICES ---------------- */}
      {tab === "services" && (
        <section>
          {serviceForm && (
            <form className="grid" onSubmit={saveService}>
              <Field label="Title *"><input required {...sf("title")} /></Field>
              <Field label="Short Title *"><input required {...sf("short_title")} /></Field>
              <Field label="Badge"><input {...sf("badge")} /></Field>
              <Field label="Cover Image URL *"><input required type="url" {...sf("image")} /></Field>
              <Field label="Hero Headline *" full><input required {...sf("hero_headline")} /></Field>
              <Field label="Hero Subheadline *" full><textarea required {...sf("hero_subheadline")} /></Field>
              <Field label="Short Description *" full><textarea required {...sf("short_desc")} /></Field>
              <Field label="Benefits *" full><textarea required {...sf("benefits")} /></Field>
              <Field label="Deliverables (one per line)" full><textarea style={{ minHeight: 110 }} {...sf("deliverablesText")} /></Field>
              <Field label="Tools (comma separated)" full><input {...sf("toolsText")} /></Field>
              <Field label="Tags (comma separated)" full><input {...sf("tagsText")} /></Field>
              <div className="actions">
                <button type="submit" disabled={busy}>Save service</button>
                <button type="button" onClick={() => { setServiceForm(null); setEditingServiceId(null); }}>Cancel</button>
              </div>
            </form>
          )}
          <div className="table-wrap">
            <table>
              <thead><tr><th>#</th><th>Slug</th><th>Title</th><th>Badge</th><th>Deliverables</th><th>Actions</th></tr></thead>
              <tbody>
                {services.map((s) => (
                  <tr key={s.id}>
                    <td>{s.number}</td><td>/services/{s.slug}</td><td>{s.title}</td><td>{s.badge}</td>
                    <td>{(s.deliverables || []).length} items</td>
                    <td className="actions">
                      <button onClick={() => startEditService(s)} disabled={busy}>Edit</button>
                    </td>
                  </tr>
                ))}
                {!services.length && <tr><td colSpan={6}>No services.</td></tr>}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* ---------------- TEAM ---------------- */}
      {tab === "team" && (
        <section>
          <p className="muted" style={{ marginBottom: 10 }}>
            Team members appear in the &ldquo;Meet Our Team&rdquo; section on the{" "}
            <a href="/about" target="_blank" rel="noopener noreferrer">About Us page (/about)</a>.
            There is no limit on how many members you can add.
          </p>
          <form className="grid" onSubmit={saveTeamLayout} style={{ marginBottom: 14 }}>
            <Field label="Rows to display on the website">
              <select
                value={teamLayout.rows}
                onChange={(e) => setTeamLayout((l) => ({ ...l, rows: Number(e.target.value) }))}
                disabled={busy}
              >
                <option value={0}>Show all members</option>
                {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
                  <option key={n} value={n}>{n} row{n > 1 ? "s" : ""}</option>
                ))}
              </select>
            </Field>
            <Field label="Members per row (desktop)">
              <select
                value={teamLayout.per_row}
                onChange={(e) => setTeamLayout((l) => ({ ...l, per_row: Number(e.target.value) }))}
                disabled={busy}
              >
                {[1, 2, 3, 4, 5, 6].map((n) => <option key={n} value={n}>{n}</option>)}
              </select>
            </Field>
            <p className="muted" style={{ gridColumn: "1 / -1", margin: 0 }}>
              {(() => {
                const visible = team.filter((m) => m.active).length;
                if (!teamLayout.rows) return `All ${visible} visible member${visible === 1 ? "" : "s"} will be shown, ${teamLayout.per_row} per row.`;
                const cap = teamLayout.rows * teamLayout.per_row;
                const shown = Math.min(cap, visible);
                return `Showing ${shown} of ${visible} visible member${visible === 1 ? "" : "s"} (${teamLayout.rows} × ${teamLayout.per_row}).` +
                  (visible > cap ? ` Visitors can click "View all team members" to see the other ${visible - cap}.` : "");
              })()}
            </p>
            <div className="actions">
              <button type="submit" disabled={busy}>Save layout</button>
            </div>
          </form>
          {teamForm ? (
            <form className="grid" onSubmit={saveTeam}>
              <Field label="Full Name *"><input required placeholder="e.g. Rahul Sen" {...tf("name")} /></Field>
              <Field label="Role / Designation *"><input required placeholder="e.g. Senior Video Editor" {...tf("role")} /></Field>
              <Field label="Department"><input placeholder="e.g. 4K Studio & Reels" {...tf("department")} /></Field>
              <Field label="Experience"><input placeholder="e.g. 6+ Years" {...tf("experience")} /></Field>
              <Field label="Sort Order"><input type="number" min={1} {...tf("sort_order")} /></Field>
              <Field label="LinkedIn URL (optional)"><input type="text" placeholder="https://linkedin.com/in/..." {...tf("linkedin_url")} /></Field>
              <MediaUploadField
                label="Upload Member Photo (any resolution)"
                kind="image"
                value={teamForm.photo}
                uploading={uploadingField === "team_photo"}
                disabled={busy}
                onFile={onTeamPhotoUpload}
                onClear={() => setTeamForm((f) => ({ ...f, photo: "" }))}
              />
              <Field label="Or Photo URL"><input placeholder="https://... or /api/media/..." {...tf("photo")} /></Field>
              <TeamPhotoFrameEditor
                photo={teamForm.photo}
                name={teamForm.name}
                department={teamForm.department}
                experience={teamForm.experience}
                posX={teamForm.photo_pos_x}
                posY={teamForm.photo_pos_y}
                zoom={teamForm.photo_zoom}
                disabled={busy}
                onChange={(patch) => setTeamForm((f) => ({ ...f, ...patch }))}
              />
              <Field label="Short Bio" full>
                <textarea placeholder="What this team member helps clients with..." {...tf("bio")} />
              </Field>
              <label className="check">
                <input
                  type="checkbox"
                  checked={Boolean(teamForm.active)}
                  onChange={(e) => setTeamForm((f) => ({ ...f, active: e.target.checked }))}
                />
                Show on About Us page
              </label>
              <div className="actions">
                <button type="submit" disabled={busy || uploadingField === "team_photo"}>
                  {editingTeamId ? "Save changes" : "Add team member"}
                </button>
                <button type="button" onClick={() => { setTeamForm(null); setEditingTeamId(null); }}>Cancel</button>
              </div>
            </form>
          ) : (
            <p>
              <button onClick={() => { setEditingTeamId(null); setTeamForm({ ...EMPTY_TEAM_MEMBER, sort_order: team.length + 1 }); }}>
                + Add team member
              </button>
            </p>
          )}
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Order</th>
                  <th>Photo</th>
                  <th>Name</th>
                  <th>Role</th>
                  <th>Department</th>
                  <th>Experience</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {team.map((m) => (
                  <tr key={m.id}>
                    <td>{m.sort_order}</td>
                    <td>
                      {m.photo ? (
                        <img
                          src={m.photo}
                          alt={m.name}
                          style={{
                            width: 44,
                            height: 44,
                            objectFit: "cover",
                            objectPosition: `${m.photo_pos_x ?? 50}% ${m.photo_pos_y ?? 50}%`,
                            borderRadius: 6,
                          }}
                        />
                      ) : (
                        "—"
                      )}
                    </td>
                    <td><strong>{m.name}</strong></td>
                    <td>{m.role}</td>
                    <td>{m.department}</td>
                    <td>{m.experience || "—"}</td>
                    <td>{m.active ? "Visible" : "Hidden"}</td>
                    <td className="actions">
                      <button onClick={() => startEditTeam(m)} disabled={busy}>Edit</button>
                      <button className="danger" onClick={() => deleteTeam(m)} disabled={busy}>Delete</button>
                    </td>
                  </tr>
                ))}
                {!team.length && <tr><td colSpan={8}>No team members yet.</td></tr>}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* ---------------- LEADS ---------------- */}
      {tab === "leads" && (
        <section className="table-wrap">
          <table>
            <thead>
              <tr><th>ID</th><th>Date</th><th>Source</th><th>Name</th><th>Company</th><th>Email</th><th>Phone</th><th>Package</th><th>Discovery</th><th>Brand notes</th><th>Signature</th><th>Status</th></tr>
            </thead>
            <tbody>
              {leads.map((l) => (
                <tr key={l.id}>
                  <td>{l.id}</td>
                  <td>{l.created_at ? new Date(l.created_at).toLocaleDateString() : ""}</td>
                  <td>{l.source || "website_form"}{l.page_path ? ` (${l.page_path})` : ""}</td>
                  <td>{l.client_name}</td><td>{l.company_name}</td>
                  <td>{l.client_email ? <a href={`mailto:${l.client_email}`}>{l.client_email}</a> : "—"}</td>
                  <td>{l.client_phone}</td><td>{l.selected_package}</td><td>{l.discovery_date}</td>
                  <td>{[l.brand_hex_codes, l.brand_notes].filter(Boolean).join(" — ")}</td>
                  <td>
                    {l.signature_data?.startsWith("data:image/")
                      ? <img src={l.signature_data} alt="Signature" style={{ maxWidth: 140, maxHeight: 50 }} />
                      : l.signature_data}
                  </td>
                  <td>
                    <select value={l.status} onChange={(e) => updateLead(l, e.target.value)} disabled={busy}>
                      {[...new Set([...LEAD_STATUSES, l.status])].map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </td>
                </tr>
              ))}
              {!leads.length && <tr><td colSpan={12}>No leads.</td></tr>}
            </tbody>
          </table>
        </section>
      )}
    </div>
  );
}
