import { ChangeConsent } from '@/site/Consent'
import { getSettings } from '@/site/content'
import { pageMeta } from '@/site/seo'
import { PageIntro } from '@/site/ui'

export const metadata = pageMeta({ title: 'Privacy notice', description: 'What this website collects, why, and how to have it removed.', path: '/privacy' })

export default async function Privacy() {
  const s = await getSettings()
  const tracking = Boolean(s.metaPixelId || s.googleAnalyticsId)
  return (
    <>
      <PageIntro lead="What we collect on this website, why we collect it and how you can have it removed." title="Privacy notice" />
      <div className="wrap pb-28"><div className="prose max-w-[68ch]">
        <h2>What you send us</h2>
        <p>When you use an enquiry form, we store your name, phone number, email address, the service you chose, your message and the page you sent it from. We use this to reply to you and to prepare a quote.</p>
        <p>When a client sends a review through a private link, we store their name, designation, company, photo, review and the time they agreed to publish it. We crop the photo to a small square and delete the original. The review appears on this website only after we approve it.</p>
        <h2>Who can see it</h2>
        <p>Only the people at Aspiring Media Solutions who handle enquiries. We do not sell it. Our hosting and email providers process it for us so that the website and our replies work.</p>
        <h2>Protection against spam</h2>
        <p>We keep a scrambled code made from your internet address with each enquiry, so that we can stop repeated sending. It cannot be read as an address. Our forms may also use Cloudflare Turnstile, which checks that a person is sending the form.</p>
        <h2>Cookies and tracking</h2>
        {tracking ? (
          <>
            <p>With your agreement, we use Meta and Google tools to see which ads and pages bring people here. They set cookies. They do not load if you refuse, and the website works the same.</p>
            <p><ChangeConsent /></p>
          </>
        ) : (
          <p>This website does not use advertising or analytics cookies.</p>
        )}
        <p>Maps and videos come from other companies, such as Google. They may set their own cookies when a map loads or when you play a video.</p>
        <h2>How long we keep it</h2>
        <p>We keep enquiries while we are in contact with you, and afterwards only as long as we need them for our records.</p>
        <h2>Your choices</h2>
        <p>You can ask to see, correct or delete what we hold about you{s.email ? <> by writing to <a href={`mailto:${s.email}`}>{s.email}</a></> : null}.</p>
      </div></div>
    </>
  )
}
