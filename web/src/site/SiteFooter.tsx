import Image from 'next/image'
import Link from 'next/link'

import { SERVICES } from '@/content/services'
import type { Setting } from '@/payload-types'

import { asMedia } from './content'
import { SITE_NAME } from './seo'

export const whatsappURL = (number?: null | string) => (number ? `https://wa.me/${number.replace(/\D/g, '')}` : null)

export const SiteFooter = ({ items, settings }: { items: { href: string; label: string }[]; settings: Setting }) => {
  const social = (['instagram', 'facebook', 'linkedin', 'youtube'] as const).filter((key) => settings[key])
  const names = { facebook: 'Facebook', instagram: 'Instagram', linkedin: 'LinkedIn', youtube: 'YouTube' }
  const whatsapp = whatsappURL(settings.whatsapp)
  const partnerLogo = asMedia(settings.partnerLogo)
  const link = 'inline-block py-1 decoration-gold-bright underline-offset-4 transition-colors hover:text-gold-bright hover:underline'
  return (
    <footer className="on-night border-t-2 border-gold/50 bg-night text-night-soft">
      <div className="wrap grid gap-12 py-16 sm:grid-cols-2 lg:grid-cols-[1.6fr_1fr_1fr_1.4fr]">
        <div>
          <p className="text-2xl leading-tight font-bold text-white [font-stretch:118%]">{SITE_NAME}</p>
          <p className="mt-4 max-w-[28ch]">Websites, apps, ads and video, made by one team in Kolkata.</p>
          {social.length > 0 && (
            <ul className="mt-6 flex flex-wrap gap-x-5">
              {social.map((key) => (
                <li key={key}>
                  <a className={link} href={settings[key]!} rel="noopener">
                    {names[key]}
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
        <nav aria-label="Services">
          <h2 className="mb-3 text-base! font-semibold tracking-normal! text-gold-bright">Services</h2>
          <ul>
            {SERVICES.map((s) => (
              <li key={s.slug}>
                <Link className={link} href={`/services/${s.slug}`}>
                  {s.name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <nav aria-label="Company">
          <h2 className="mb-3 text-base! font-semibold tracking-normal! text-gold-bright">Company</h2>
          <ul>
            {[...items.filter((i) => i.href !== '/' && i.href !== '/services'), { href: '/contact', label: 'Contact' }].map((item) => (
              <li key={item.href}>
                <Link className={link} href={item.href}>
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div>
          <h2 className="mb-3 text-base! font-semibold tracking-normal! text-gold-bright">Talk to us</h2>
          {settings.phone && (
            <a className={`${link} block! w-fit`} href={`tel:${settings.phone.replace(/[^\d+]/g, '')}`}>
              {settings.phone}
            </a>
          )}
          {whatsapp && (
            <a className={`${link} block! w-fit`} href={whatsapp} rel="noopener">
              WhatsApp
            </a>
          )}
          {settings.email && (
            <a className={`${link} block! w-fit break-words`} href={`mailto:${settings.email}`}>
              {settings.email}
            </a>
          )}
          {settings.address && <address className="mt-3 max-w-[30ch] not-italic">{settings.address}</address>}
        </div>
      </div>
      {(settings.partnerName || partnerLogo) && (
        <div className="wrap flex flex-wrap items-center gap-x-4 gap-y-3 border-t border-gold/20 py-6">
          <p>Powered by</p>
          {partnerLogo && (
            <span className="rounded-lg bg-white px-3 py-2">
              <Image
                alt={settings.partnerName ? '' : partnerLogo.alt}
                className="h-10 w-auto max-w-48 object-contain"
                height={40}
                src={partnerLogo.url!}
                width={Math.round(40 * ((partnerLogo.width ?? 3) / (partnerLogo.height ?? 1)))}
              />
            </span>
          )}
          {settings.partnerName && <p className="min-w-0 font-semibold break-words text-white">{settings.partnerName}</p>}
        </div>
      )}
      <div className="wrap flex flex-wrap justify-between gap-4 border-t border-gold/20 py-6 text-base">
        <p>
          © {new Date().getFullYear()} {SITE_NAME}
        </p>
        <ul className="flex gap-6">
          <li><Link className={link} href="/privacy">Privacy</Link></li>
          <li><Link className={link} href="/terms">Terms</Link></li>
        </ul>
      </div>
    </footer>
  )
}
