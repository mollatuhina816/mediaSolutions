// Admin API client. No offline fallbacks: every call goes to the backend and
// errors are surfaced, so the dashboard always shows real database state.
// The session token lives only in memory (passed in by the dashboard), so a
// page reload or a new visit to /admin always requires logging in again.

const API_BASE = import.meta.env.VITE_API_BASE_URL || "/api";

export class AuthError extends Error {}

function formatErrorDetail(errData) {
  if (!errData) return "Request failed";
  if (typeof errData === "string") return errData;
  if (Array.isArray(errData)) {
    return errData
      .map((e) => `${Array.isArray(e.loc) ? e.loc[e.loc.length - 1] : "field"}: ${e.msg || "invalid"}`)
      .join(", ");
  }
  if (errData.detail) return formatErrorDetail(errData.detail);
  return JSON.stringify(errData);
}

async function request(path, { token, method = "GET", body } = {}) {
  const headers = { "Content-Type": "application/json" };
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(`${API_BASE}${path}`, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  if (!res.ok) {
    let message = `HTTP ${res.status}`;
    try {
      message = formatErrorDetail(await res.json());
    } catch {
      // keep status text
    }
    if (res.status === 401) throw new AuthError(message);
    throw new Error(message);
  }
  return res.json();
}

// Turns a backend path like "/media/abc.jpg" into a URL the public site can load,
// both locally (Vite proxy on /api) and in production (absolute VITE_API_BASE_URL).
export const mediaUrl = (path) => `${API_BASE.replace(/\/$/, "")}${path}`;

async function uploadFile(token, file) {
  const res = await fetch(`${API_BASE}/uploads`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": file.type || "application/octet-stream" },
    body: file,
  });
  if (!res.ok) {
    let message = `HTTP ${res.status}`;
    try {
      message = formatErrorDetail(await res.json());
    } catch {
      // keep status text
    }
    if (res.status === 401) throw new AuthError(message);
    throw new Error(message);
  }
  const data = await res.json();
  return mediaUrl(data.path);
}

export const adminApi = {
  uploadFile,

  login: (password) => request("/admin/login", { method: "POST", body: { password } }),
  logout: (token) => request("/admin/logout", { token, method: "POST" }),

  listWorks: (token) => request("/works", { token }),
  createWork: (token, data) => request("/works", { token, method: "POST", body: data }),
  updateWork: (token, id, data) => request(`/works/${id}`, { token, method: "PUT", body: data }),
  deleteWork: (token, id) => request(`/works/${id}`, { token, method: "DELETE" }),

  listReviews: (token) => request("/reviews?include_pending=true", { token }),
  createReview: (token, data) => request("/reviews", { token, method: "POST", body: data }),
  updateReview: (token, id, data) => request(`/reviews/${id}`, { token, method: "PUT", body: data }),
  toggleReview: (token, id) => request(`/reviews/${id}/approve`, { token, method: "PATCH" }),
  setHomepageSlot: (token, id, slot) =>
    request(`/reviews/${id}/homepage-slot`, { token, method: "PATCH", body: { slot } }),
  deleteReview: (token, id) => request(`/reviews/${id}`, { token, method: "DELETE" }),
  createInvite: (token, data) => request("/review-invites", { token, method: "POST", body: data }),

  listBlogs: (token) => request("/blogs?include_drafts=true", { token }),
  createBlog: (token, data) => request("/blogs", { token, method: "POST", body: data }),
  updateBlog: (token, id, data) => request(`/blogs/${id}`, { token, method: "PUT", body: data }),
  toggleBlog: (token, id) => request(`/blogs/${id}/publish`, { token, method: "PATCH" }),
  deleteBlog: (token, id) => request(`/blogs/${id}`, { token, method: "DELETE" }),

  listPackages: (token) => request("/packages", { token }),
  createPackage: (token, data) => request("/packages", { token, method: "POST", body: data }),
  updatePackage: (token, id, data) => request(`/packages/${id}`, { token, method: "PUT", body: data }),
  deletePackage: (token, id) => request(`/packages/${id}`, { token, method: "DELETE" }),

  listCaseStudies: (token) => request("/case-studies", { token }),
  createCaseStudy: (token, data) => request("/case-studies", { token, method: "POST", body: data }),
  updateCaseStudy: (token, id, data) => request(`/case-studies/${id}`, { token, method: "PUT", body: data }),
  deleteCaseStudy: (token, id) => request(`/case-studies/${id}`, { token, method: "DELETE" }),

  listServices: (token) => request("/services", { token }),
  updateService: (token, id, data) => request(`/services/${id}`, { token, method: "PUT", body: data }),

  listTeam: (token) => request("/team?include_inactive=true", { token }),
  createTeamMember: (token, data) => request("/team", { token, method: "POST", body: data }),
  updateTeamMember: (token, id, data) => request(`/team/${id}`, { token, method: "PUT", body: data }),
  deleteTeamMember: (token, id) => request(`/team/${id}`, { token, method: "DELETE" }),
  getTeamLayout: (token) => request("/settings/team-layout", { token }),
  updateTeamLayout: (token, data) => request("/settings/team-layout", { token, method: "PUT", body: data }),

  listLeads: (token) => request("/onboarding", { token }),
  updateLead: (token, id, status) =>
    request(`/onboarding/${id}/status`, { token, method: "PATCH", body: { status } }),
};
