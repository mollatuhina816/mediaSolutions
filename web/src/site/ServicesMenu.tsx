'use client'

import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'

import { SERVICES } from '@/content/services'

export const Chevron = ({ className = '' }: { className?: string }) => (
  <svg aria-hidden="true" className={`size-4 transition-transform duration-200 ${className}`} fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.25" viewBox="0 0 16 16">
    <path d="m3.5 6 4.5 4.5L12.5 6" />
  </svg>
)

/**
 * The Services link with a list below it. CSS opens it on hover, so that works before the page is interactive.
 * The arrow button opens it for touch and keyboard. `dismissed` keeps it shut after a choice, until the mouse leaves.
 */
export const ServicesMenu = ({ className, pathname }: { className: string; pathname: string }) => {
  const [open, setOpen] = useState(false)
  const [dismissed, setDismissed] = useState(false)
  const box = useRef<HTMLDivElement>(null)
  const arrow = useRef<HTMLButtonElement>(null)
  const inside = pathname === '/services' || pathname.startsWith('/services/')

  const close = () => { setOpen(false); setDismissed(true) }
  const reset = () => { setOpen(false); setDismissed(false) }

  useEffect(() => {
    const outside = (e: PointerEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false) }
    const escape = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || !box.current?.matches(':hover, :focus-within')) return
      if (box.current.contains(document.activeElement)) arrow.current?.focus()
      setOpen(false)
      setDismissed(box.current.matches(':hover'))
    }
    document.addEventListener('pointerdown', outside)
    document.addEventListener('keydown', escape)
    return () => {
      document.removeEventListener('pointerdown', outside)
      document.removeEventListener('keydown', escape)
    }
  }, [])

  return (
    <div
      className="group relative flex items-center"
      onBlur={(e) => { if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) setOpen(false) }}
      onPointerEnter={(e) => { if (e.pointerType === 'mouse') { setOpen(true); setDismissed(false) } }}
      onPointerLeave={(e) => { if (e.pointerType === 'mouse') reset() }}
      ref={box}
    >
      <Link aria-current={inside ? 'page' : undefined} className={className} href="/services" onClick={close}>
        Services
      </Link>
      <button
        aria-controls="services-menu"
        aria-expanded={open}
        aria-label="Show services"
        className="-mr-1.5 grid h-11 w-7 place-items-center hover:text-accent"
        // A mouse has already opened the list by pointing at it, so its click must not close it again.
        onClick={(e) => { setOpen((e.nativeEvent as PointerEvent).pointerType === 'mouse' ? true : !open); setDismissed(false) }}
        ref={arrow}
        type="button"
      >
        <Chevron className={open ? 'rotate-180' : dismissed ? '' : 'group-hover:rotate-180'} />
      </button>
      <div className={`absolute top-full -left-5 pt-3 ${open ? '' : dismissed ? 'hidden' : 'hidden group-hover:block'}`} id="services-menu">
        <ul className="w-64 rounded-2xl border border-rule bg-white p-2 shadow-xl">
          {SERVICES.map((service) => (
            <li key={service.slug}>
              <Link
                aria-current={pathname === `/services/${service.slug}` ? 'page' : undefined}
                className="block rounded-xl px-4 py-2.5 font-medium transition-colors hover:bg-mist hover:text-accent aria-[current]:text-accent"
                href={`/services/${service.slug}`}
                onClick={close}
              >
                {service.name}
              </Link>
            </li>
          ))}
          <li className="mt-1 border-t border-rule pt-1">
            <Link className="block rounded-xl px-4 py-2.5 font-semibold text-accent transition-colors hover:bg-mist" href="/services" onClick={close}>
              All services
            </Link>
          </li>
        </ul>
      </div>
    </div>
  )
}
