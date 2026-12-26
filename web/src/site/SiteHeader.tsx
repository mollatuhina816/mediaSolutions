'use client'

import Image from 'next/image'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useRef } from 'react'

import { SERVICES } from '@/content/services'

import { Chevron, ServicesMenu } from './ServicesMenu'

type Item = { href: string; label: string }

const Brand = () => (
  <>
    <Image alt="" className="max-sm:size-9" height={44} src="/brand/mark.webp" width={44} />
    <span className="text-[1.05rem] max-sm:text-sm max-[374px]:text-xs! leading-[1.05] font-bold tracking-tight [font-stretch:118%]">
      Aspiring
      <br />
      Media Solutions
    </span>
  </>
)

const LINK = 'py-2 font-medium decoration-gold decoration-2 underline-offset-8 transition-colors hover:text-accent hover:underline aria-[current]:text-accent aria-[current]:underline'
const BIG = 'border-b border-gold/25 py-3 text-2xl font-bold tracking-tight transition-colors [font-stretch:118%] hover:text-gold-bright aria-[current]:text-gold-bright'

const PhoneIcon = () => (
  <svg aria-hidden="true" className="size-[1.1em] shrink-0" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24">
    <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z" />
  </svg>
)

type Props = { email?: null | string; items: Item[]; phone?: null | string; quoteURL: string }

export const SiteHeader = ({ email, items, phone, quoteURL }: Props) => {
  const pathname = usePathname()
  const menu = useRef<HTMLDialogElement>(null)
  const links = [...items, { href: '/contact', label: 'Contact' }]
  const current = (href: string) =>
    pathname === href || (href !== '/' && pathname.startsWith(`${href}/`)) ? 'page' : undefined

  useEffect(() => menu.current?.close(), [pathname])

  /** Calling and asking for a quote: beside the links, or on their own row on phones. */
  const actions = (className: string) => (
    <>
      {phone && (
        <a aria-label={`Call ${phone}`} className={`btn btn-line min-h-11! gap-2 whitespace-nowrap ${className}`} href={`tel:${phone.replace(/[^\d+]/g, '')}`}>
          <PhoneIcon />
          {phone}
        </a>
      )}
      <a className={`btn btn-main min-h-11! whitespace-nowrap ${className}`} href={quoteURL}>
        Get Free Quote
      </a>
    </>
  )

  return (
    <header className="sticky top-0 z-40 border-b border-rule bg-paper/95 backdrop-blur-sm">
      <div aria-hidden="true" className="h-[3px] bg-gradient-to-r from-accent via-gold to-accent" />
      <div className="wrap flex h-16 items-center justify-between gap-3 md:h-20 xl:gap-5">
        <Link aria-label="Aspiring Media Solutions, home" className="flex shrink-0 items-center gap-2 sm:gap-2.5" href="/">
          <Brand />
        </Link>
        <nav aria-label="Main" className="ml-auto hidden items-center gap-4 text-base whitespace-nowrap xl:flex 2xl:gap-6">
          {links.map((item) =>
            item.href === '/services' ? (
              <ServicesMenu className={LINK} key={item.href} pathname={pathname} />
            ) : (
              <Link aria-current={current(item.href)} className={LINK} href={item.href} key={item.href}>
                {item.label}
              </Link>
            ),
          )}
        </nav>
        <div className="flex shrink-0 items-center gap-2.5">
          <div className="hidden items-center gap-2.5 md:flex">{actions('px-4! text-base')}</div>
          <button className="btn btn-line min-h-11! px-4! text-base xl:hidden" onClick={() => menu.current?.showModal()} type="button">
            Menu
          </button>
        </div>
      </div>
      <div className="wrap flex gap-2 pb-2.5 md:hidden">{actions('flex-1 px-2! py-1.5! text-[0.9375rem] max-[359px]:text-[0.8125rem]')}</div>
      <dialog
        aria-label="Menu"
        className="on-night m-0 h-dvh max-h-none w-full max-w-none overflow-y-auto bg-night text-white"
        data-lenis-prevent
        ref={menu}
      >
        <div className="wrap flex min-h-full flex-col pb-10">
          <div className="flex h-20 shrink-0 items-center justify-between">
            <span className="font-bold text-gold-bright [font-stretch:118%]">Menu</span>
            <button className="btn btn-ghost min-h-11! px-5!" onClick={() => menu.current?.close()} type="button">
              Close
            </button>
          </div>
          <nav aria-label="Mobile" className="flex flex-1 flex-col justify-center">
            {links.map((item) =>
              item.href === '/services' ? (
                <details className="group border-b border-gold/25" key={item.href} open={Boolean(current(item.href)) || undefined}>
                  <summary className={`flex cursor-pointer list-none items-center justify-between border-0! [&::-webkit-details-marker]:hidden ${BIG} ${current(item.href) ? 'text-gold-bright' : ''}`}>
                    Services
                    <Chevron className="size-6! group-open:rotate-180" />
                  </summary>
                  <ul className="pb-3">
                    {[...SERVICES.map((s) => ({ href: `/services/${s.slug}`, label: s.name })), { href: '/services', label: 'All services' }].map((s) => (
                      <li key={s.href}>
                        <Link
                          aria-current={pathname === s.href ? 'page' : undefined}
                          className="block border-l-2 border-gold/40 py-2.5 pl-4 text-lg text-night-soft transition-colors hover:text-gold-bright aria-[current]:border-gold-bright aria-[current]:text-gold-bright"
                          href={s.href}
                          onClick={() => menu.current?.close()}
                        >
                          {s.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </details>
              ) : (
                <Link aria-current={current(item.href)} className={BIG} href={item.href} key={item.href} onClick={() => menu.current?.close()}>
                  {item.label}
                </Link>
              ),
            )}
          </nav>
          <div className="mt-8 grid gap-4 text-lg text-night-soft">
            <a className="btn btn-gold sm:w-fit" href={quoteURL}>Get Free Quote</a>
            {phone && <a className="btn btn-ghost gap-2 sm:w-fit" href={`tel:${phone.replace(/[^\d+]/g, '')}`}><PhoneIcon />{phone}</a>}
            {email && <a className="w-fit break-all transition-colors hover:text-gold-bright" href={`mailto:${email}`}>{email}</a>}
          </div>
        </div>
      </dialog>
    </header>
  )
}
