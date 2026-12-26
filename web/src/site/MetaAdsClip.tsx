'use client'

import Image from 'next/image'
import { useEffect, useRef, useState } from 'react'

const CAMPAIGNS = [
  {
    badge: 'AS',
    bars: [36, 54, 68, 84, 100],
    brand: 'Aura Skin & Dental',
    cta: 'Book Consultation',
    image: '/clips/meta-clinic.webp',
    metricA: { label: 'Leads', value: '312' },
    metricB: { label: 'CTR', value: '4.2%' },
    primary: { label: 'Cost per lead', value: '₹68' },
  },
  {
    badge: 'RC',
    bars: [42, 58, 72, 88, 100],
    brand: 'Roast & Crumb Café',
    cta: 'Reserve a Table',
    image: '/clips/meta-cafe.webp',
    metricA: { label: 'Reach', value: '1.4L' },
    metricB: { label: 'Bookings', value: '486' },
    primary: { label: 'Return on ad spend', value: '5.8×' },
  },
  {
    badge: 'AM',
    bars: [32, 50, 66, 82, 98],
    brand: 'Apex MBA Kolkata',
    cta: 'Apply Now',
    image: '/clips/meta-academy.webp',
    metricA: { label: 'Enquiries', value: '540' },
    metricB: { label: 'CTR', value: '3.9%' },
    primary: { label: 'Cost per enquiry', value: '₹52' },
  },
] as const

/**
 * Sample Instagram and Facebook sponsored ads paired with campaign results. While in view the campaigns take
 * turns automatically. People who ask for less motion see the first campaign only.
 */
export const MetaAdsClip = ({ className = 'aspect-[4/3] w-full', large = false }: { className?: string; large?: boolean }) => {
  const box = useRef<HTMLSpanElement>(null)
  const [active, setActive] = useState(0)

  useEffect(() => {
    const el = box.current
    if (!el || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let timer: ReturnType<typeof setInterval> | undefined
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          timer ??= setInterval(() => setActive((i) => (i + 1) % CAMPAIGNS.length), 3600)
        } else if (timer) {
          clearInterval(timer)
          timer = undefined
        }
      },
      { threshold: large ? 0.25 : 0.5 },
    )
    observer.observe(el)
    return () => {
      observer.disconnect()
      if (timer) clearInterval(timer)
    }
  }, [large])

  return (
    <span
      aria-hidden="true"
      className={`relative block overflow-hidden bg-gradient-to-br from-night via-[#28104a] to-[#3c176c] [container-type:inline-size] ${className}`}
      ref={box}
    >
      {CAMPAIGNS.map((c, i) => (
        <span
          className="absolute inset-0 grid grid-cols-[1.06fr_1fr] items-center gap-[4cqw] p-[4.5cqw] transition-opacity duration-500"
          key={c.brand}
          style={{ opacity: i === active ? 1 : 0 }}
        >
          <span className="block overflow-hidden rounded-[3cqw] bg-white shadow-xl">
            <span className="flex items-center gap-[2cqw] px-[2.6cqw] py-[2cqw]">
              <span className="grid size-[6cqw] shrink-0 place-items-center rounded-full bg-accent text-[2.4cqw] font-bold text-white">
                {c.badge}
              </span>
              <span className="min-w-0 flex-1 leading-tight">
                <span className="block truncate text-[2.7cqw] font-bold text-ink">{c.brand}</span>
                <span className="block text-[2.1cqw] font-medium text-soft">Sponsored</span>
              </span>
              <span className="text-[2.4cqw] tracking-widest text-soft">•••</span>
            </span>
            <span className="relative block aspect-square w-full bg-mist">
              <Image
                alt=""
                className="object-cover"
                fill
                sizes={large ? '(min-width: 1024px) 260px, 44vw' : '(min-width: 1024px) 180px, 42vw'}
                src={c.image}
              />
            </span>
            <span className="flex items-center justify-between gap-[2cqw] bg-gold-soft/80 px-[2.6cqw] py-[2cqw]">
              <span className="truncate text-[2.4cqw] font-bold text-ink">{c.cta}</span>
              <span className="shrink-0 rounded-full bg-accent px-[2.2cqw] py-[0.7cqw] text-[2cqw] font-semibold text-white">
                ↗
              </span>
            </span>
          </span>

          <span className="flex h-full flex-col justify-between rounded-[3cqw] border border-gold/30 bg-white/8 p-[3.8cqw] text-white backdrop-blur-xs">
            <span className="flex items-center gap-[1.6cqw] text-[2.3cqw] font-semibold tracking-wide text-gold-bright">
              <span className="size-[1.8cqw] rounded-full bg-emerald-400" />
              Active · Meta Ads
            </span>

            <span className="block">
              <span className="block text-[9.5cqw] leading-none font-bold tracking-tight text-gold-bright [font-stretch:118%]">
                {c.primary.value}
              </span>
              <span className="mt-[1.4cqw] block text-[2.5cqw] text-night-soft">{c.primary.label}</span>
            </span>

            <span className="grid grid-cols-2 gap-[2cqw] border-t border-white/15 pt-[2.5cqw]">
              <span>
                <span className="block text-[4.2cqw] leading-tight font-bold text-white">{c.metricA.value}</span>
                <span className="block text-[2.2cqw] text-night-soft">{c.metricA.label}</span>
              </span>
              <span>
                <span className="block text-[4.2cqw] leading-tight font-bold text-white">{c.metricB.value}</span>
                <span className="block text-[2.2cqw] text-night-soft">{c.metricB.label}</span>
              </span>
            </span>

            <span className="flex h-[11cqw] items-end gap-[1.8cqw] pt-[1cqw]">
              {c.bars.map((height, idx) => (
                <span
                  className={`flex-1 rounded-t-[0.8cqw] ${idx === c.bars.length - 1 ? 'bg-gold-bright' : idx === c.bars.length - 2 ? 'bg-gold/80' : 'bg-white/25'}`}
                  key={idx}
                  style={{ height: `${height}%` }}
                />
              ))}
            </span>

            <span className="flex items-center gap-[1.4cqw]">
              {CAMPAIGNS.map((item, idx) => (
                <span
                  className={`h-[1cqw] rounded-full transition-all duration-300 ${idx === active ? 'w-[5cqw] bg-gold-bright' : 'w-[1.6cqw] bg-white/30'}`}
                  key={item.brand}
                />
              ))}
            </span>
          </span>
        </span>
      ))}
    </span>
  )
}
