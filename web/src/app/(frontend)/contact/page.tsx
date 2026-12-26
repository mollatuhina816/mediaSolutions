import { getSettings } from '@/site/content'
import { EnquiryForm } from '@/site/EnquiryForm'
import { pageMeta } from '@/site/seo'
import { whatsappURL } from '@/site/SiteFooter'
import { PageIntro } from '@/site/ui'

export const metadata = pageMeta({
  title: 'Contact us',
  description: 'Call, message or visit Aspiring Media Solutions in Rajdanga, Kolkata, or send an enquiry about your project.',
  path: '/contact',
})

export default async function Contact() {
  const s = await getSettings()
  const whatsapp = whatsappURL(s.whatsapp)
  const place = s.latitude && s.longitude ? `${s.latitude},${s.longitude}` : null
  const big = 'text-2xl font-bold decoration-gold decoration-2 underline-offset-4 transition-colors hover:text-accent hover:underline'
  return (
    <>
      <PageIntro lead="Tell us what you have in mind, even if it is only half an idea." title="Contact us" />
      <div className="wrap grid gap-x-20 gap-y-16 pb-24 lg:grid-cols-[1.4fr_1fr]">
        <section aria-label="Enquiry form">
          <EnquiryForm turnstileKey={process.env.TURNSTILE_SITE_KEY} />
        </section>
        <section aria-label="Contact details" className="grid content-start gap-8">
          {s.phone && (
            <div>
              <h2 className="text-base! font-normal! tracking-normal! text-soft">Call</h2>
              <a className={big} href={`tel:${s.phone.replace(/[^\d+]/g, '')}`}>{s.phone}</a>
            </div>
          )}
          {whatsapp && (
            <div>
              <h2 className="text-base! font-normal! tracking-normal! text-soft">WhatsApp</h2>
              <a className={big} href={whatsapp} rel="noopener">Send a message</a>
            </div>
          )}
          {s.email && (
            <div>
              <h2 className="text-base! font-normal! tracking-normal! text-soft">Email</h2>
              <a className={`${big} text-lg! [overflow-wrap:anywhere] sm:text-xl!`} href={`mailto:${s.email}`}>{s.email}</a>
            </div>
          )}
          {s.address && (
            <div>
              <h2 className="text-base! font-normal! tracking-normal! text-soft">Visit</h2>
              <address className="max-w-[28ch] text-xl font-semibold not-italic">{s.address}</address>
              {place && <a className="link mt-3 inline-block" href={`https://www.google.com/maps/search/?api=1&query=${place}`} rel="noopener">Open in Google Maps</a>}
            </div>
          )}
          {s.hours && (
            <div>
              <h2 className="text-base! font-normal! tracking-normal! text-soft">Open</h2>
              <p className="text-xl font-semibold">{s.hours}</p>
            </div>
          )}
        </section>
      </div>
      {place && (
        <iframe className="block h-[26rem] w-full border-0 bg-mist" loading="lazy" referrerPolicy="no-referrer-when-downgrade" src={`https://maps.google.com/maps?q=${place}&z=16&output=embed`} title="Map showing our office and studio" />
      )}
    </>
  )
}
