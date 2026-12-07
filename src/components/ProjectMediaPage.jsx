import React, { useEffect } from "react";
import { ArrowLeft, Images } from "lucide-react";
import ReviewWorkLightbox from "./ReviewWorkLightbox";

// Dedicated /project-media/{reviewSlug} page: the review's project media (managed per review in
// /admin/reviews), shown with the same layout as the media viewer plus separate Photos & Videos sections.
export default function ProjectMediaPage({ review, works = [], loading, onBack, onOpenOnboarding }) {
  useEffect(() => {
    if (review) {
      document.title = `${review.company} — Project Photos & Videos | Aspiring Media Solutions`;
    }
  }, [review]);

  if (!review) {
    return (
      <section className="min-h-[60vh] flex items-center justify-center bg-slate-50 px-4">
        {loading ? (
          <p className="text-sm font-medium text-slate-500">Loading project media...</p>
        ) : (
          <div className="max-w-md text-center space-y-4">
            <div className="mx-auto w-12 h-12 rounded-2xl bg-indigo-50 border border-indigo-200 flex items-center justify-center">
              <Images className="w-6 h-6 text-indigo-600" />
            </div>
            <h1 className="text-2xl font-extrabold text-slate-900">Project not found</h1>
            <p className="text-sm text-slate-600">
              This project&apos;s media is no longer available.
            </p>
            <button
              type="button"
              onClick={onBack}
              className="px-4 py-2 rounded-xl btn-primary text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to reviews</span>
            </button>
          </div>
        )}
      </section>
    );
  }

  return (
    <ReviewWorkLightbox
      variant="page"
      review={review}
      works={works}
      onClose={onBack}
      onOpenOnboarding={onOpenOnboarding}
    />
  );
}
