import Link from 'next/link'

import { SERVICES } from '@/content/services'
import { getSettings, getSlides } from '@/site/content'
import { pageMeta } from '@/site/seo'
import { ServiceSamples } from '@/site/ServiceSamples'
import { whatsappURL } from '@/site/SiteFooter'
import { CallToAction, PageIntro, Process } from '@/site/ui'

export const metadata = pageMeta({
  title: 'Services',
  description: 'Web development, app development, Meta ads, video editing and studio services from one team in Kolkata.',
  path: '/services',
})

export default async function Services() {
  const [settings, slides] = await Promise.all([getSettings(), getSlides()])
  return (
    <>
      <PageIntro lead="Each one stands on its own. Together they save you from explaining your business five times." title="Five services under one roof" />
      <ul className="wrap pb-24">
        {SERVICES.map((service) => (
          <li className="group relative grid items-center gap-x-12 gap-y-6 border-t border-rule py-10 md:grid-cols-[17rem_1fr] lg:grid-cols-[20rem_1fr_1fr]" key={service.slug}>
            <div className="overflow-hidden rounded-2xl border border-rule/80 transition-colors duration-300 group-hover:border-gold">
              <ServiceSamples className="aspect-[4/3] w-full" service={service.slug} slides={slides[service.slug]} />
            </div>
            <div>
              <h2 className="text-3xl! lg:text-4xl!">
                <Link className="decoration-gold decoration-2 underline-offset-4 group-hover:underline after:absolute after:inset-0" href={`/services/${service.slug}`}>{service.name}</Link>
              </h2>
              <p className="lead mt-3">{service.short}</p>
            </div>
            <ul className="hidden list-disc pl-5 text-soft marker:text-gold lg:block">
              {service.included.slice(0, 4).map((item) => <li className="py-0.5" key={item.title}>{item.title}</li>)}
            </ul>
          </li>
        ))}
      </ul>
      <Process />
      <CallToAction whatsapp={whatsappURL(settings.whatsapp)} />
    </>
  )
}
