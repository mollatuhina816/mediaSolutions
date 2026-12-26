import type { Metadata } from 'next'

import { getReviewInvite } from '@/site/content'
import { ReviewForm } from '@/site/ReviewForm'
import { PageIntro, ProjectPicture } from '@/site/ui'

// Always checked afresh, so that a link stops working the moment it is turned off.
export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Share your review',
  description: 'A private page for clients of Aspiring Media Solutions.',
  robots: { follow: false, index: false },
  referrer: 'no-referrer',
}

export default async function ReviewPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params
  const invite = await getReviewInvite(token)
  if (invite.state === 'invalid') {
    return <PageIntro lead="Check that you opened the whole link, or ask us to send you a new one." title="This review link is not valid" />
  }
  if (invite.state === 'off') {
    return <PageIntro lead="If you would still like to leave a review, ask us to send you a new one." title="This review link is turned off" />
  }
  return (
    <>
      <PageIntro lead={`Tell us how working together on “${invite.project}” went. We read every review before it appears on the website.`} title="Share your review" />
      <div className="wrap pb-28">
        <div className="max-w-3xl">
          <div className="mb-12 max-w-md overflow-hidden rounded-2xl">
            {invite.cover ? (
              <ProjectPicture project={{ cover: invite.cover }} sizes="(min-width: 480px) 448px, 92vw" />
            ) : (
              <p className="grid aspect-[4/3] place-items-center bg-gold-soft text-soft">Project picture coming soon</p>
            )}
          </div>
          <ReviewForm token={token} turnstileKey={process.env.TURNSTILE_SITE_KEY} />
        </div>
      </div>
    </>
  )
}
