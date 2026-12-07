const API_BASE = import.meta.env.VITE_API_BASE_URL || "/api";

function formatErrorDetail(errData) {
  if (!errData) return "Request failed";
  if (typeof errData === "string") return errData;
  if (Array.isArray(errData)) {
    return errData
      .map((e) => {
        const field = Array.isArray(e.loc) ? e.loc[e.loc.length - 1] : "field";
        return `${field}: ${e.msg || "invalid"}`;
      })
      .join(", ");
  }
  if (errData.detail) return formatErrorDetail(errData.detail);
  return JSON.stringify(errData);
}

async function request(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
  });
  if (!res.ok) {
    let errText = `HTTP ${res.status}`;
    try {
      const errJson = await res.json();
      errText = formatErrorDetail(errJson);
    } catch {
      errText = (await res.text()) || errText;
    }
    throw new Error(errText);
  }
  return res.json();
}

export const apiClient = {
  getBootstrap: () => request("/bootstrap"),

  getHealth: () => request("/health"),

  // Public Client Review Submission (never fakes success when backend is unreachable)
  submitClientReviewPublic: async (reviewData) => {
    const cleanPayload = {
      ...reviewData,
      rating: Number(reviewData.rating) || 5,
      website: "",
    };
    const saved = await request("/reviews/submit", {
      method: "POST",
      body: JSON.stringify(cleanPayload),
    });
    if (typeof window !== "undefined") {
      window.dispatchEvent(new Event("ams-cms-updated"));
    }
    return saved;
  },

  likeReview: async (reviewSlug) => {
    return request(`/reviews/${encodeURIComponent(reviewSlug)}/like`, {
      method: "POST",
    });
  },

  getReviewInvite: async (code) => {
    const cleanCode = (code || "").toLowerCase().trim();
    if (!cleanCode) return null;
    try {
      const data = await request(`/review-invites/${encodeURIComponent(cleanCode)}`);
      return {
        clientName: data.client_name || "",
        company: data.company || "",
        service: data.service || "Video Editing & Social Media Handling",
        category: data.category || "Video & Studio",
        code: data.code,
      };
    } catch {
      return null;
    }
  },

  // Blogs (also increments live views_count on the backend)
  getBlogBySlug: (slug) => request(`/blogs/${encodeURIComponent(slug)}`),

  // Onboarding Leads & Consultation Forms
  submitOnboarding: async (leadData) => {
    const payload = {
      ...leadData,
      source: leadData.source || "website_form",
      page_path:
        leadData.page_path ||
        (typeof window !== "undefined" ? window.location.pathname : "/"),
      website: "",
    };
    const saved = await request("/onboarding", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    if (typeof window !== "undefined") {
      window.dispatchEvent(new Event("ams-cms-updated"));
    }
    return saved;
  },

  // Smart Timed Exploration Contact Pop-up Lead
  submitContactPopup: async (popupData) => {
    const payload = {
      ...popupData,
      source: popupData.source || "timed_contact_popup",
      page_path:
        popupData.page_path ||
        (typeof window !== "undefined" ? window.location.pathname : "/"),
      website: "",
    };
    const saved = await request("/contact-popup", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    if (typeof window !== "undefined") {
      window.dispatchEvent(new Event("ams-cms-updated"));
    }
    return saved;
  },
};
