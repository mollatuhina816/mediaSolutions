import { getSettings, getTestimonials } from '@/site/content'
import { pageMeta } from '@/site/seo'
import { whatsappURL } from '@/site/SiteFooter'
import { Testimonials } from '@/site/Testimonials'
import { CallToAction, PageIntro } from '@/site/ui'

export const metadata = pageMeta({
  title: 'Client reviews',
  description: 'What clients say about working with Aspiring Media Solutions on websites, apps, Meta ads, video and studio shoots in Kolkata.',
  path: '/reviews',
})

/** Every approved review. The homepage shows only the ones ticked "Show on homepage" in the admin panel. */
export default async function Reviews() {
  const [reviews, settings] = await Promise.all([getTestimonials(), getSettings()])
  return (
    <>
      <PageIntro lead="In their own words, from the people we have worked with." title="Client reviews" />
      <div className="wrap pb-28">
        {reviews.length > 0 ? <Testimonials items={reviews} /> : <p className="lead">The first reviews are on their way.</p>}
      </div>
      <CallToAction whatsapp={whatsappURL(settings.whatsapp)} />
    </>
  )
}
