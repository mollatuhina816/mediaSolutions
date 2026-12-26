'use client'

import Image from 'next/image'
import { useEffect, useRef, useState } from 'react'

export type Slide = {
  detail?: null | string
  /** `cover` fills the box, `whole` shows every edge, and `phone` puts an upright one in a phone. */
  fit: 'cover' | 'phone' | 'whole'
  image: null | string
  key: string
  /** Where to look when the edges are cut off, as in "50% 20%". */
  position?: string
  /** Up to two phone screenshots beside a `phone` slide. */
  screens: string[]
  title: string
  video: null | string
}

const HOLD = 3800

/**
 * The samples of one service, taking turns without stopping while in view: a video plays to its end, a picture
 * stays for a few seconds. People who ask for less motion see the first one, still.
 *
 * `plain` leaves out the words, for places too small to read them. `bare` also leaves out the phone frame.
 */
export const SampleShow = ({
  badge, bare = false, className = '', plain = bare, sizes = '(min-width: 1024px) 44vw, 92vw', slides, threshold = 0.4,
}: {
  badge?: string
  bare?: boolean
  className?: string
  plain?: boolean
  sizes?: string
  slides: Slide[]
  threshold?: number
}) => {
  const box = useRef<HTMLSpanElement>(null)
  const [turn, setTurn] = useState(0)
  const [inView, setInView] = useState(false)
  const active = turn % slides.length
  const only = slides.length === 1

  useEffect(() => {
    const el = box.current
    if (!el || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold })
    observer.observe(el)
    return () => observer.disconnect()
  }, [threshold])

  useEffect(() => {
    if (!inView) return
    let stopped = false
    let timer: ReturnType<typeof setTimeout> | undefined
    const wait = () => { if (!stopped && !only) timer = setTimeout(() => setTurn((n) => n + 1), HOLD) }
    const video = box.current?.querySelector<HTMLVideoElement>('[data-active] video')
    if (video) {
      video.muted = true // Browsers only start silent videos by themselves.
      video.play().catch(wait) // Refused, for example in low power mode: it takes its turn as a still.
    } else wait()
    return () => {
      stopped = true
      clearTimeout(timer)
      video?.pause()
    }
  }, [active, inView, only])

  const { detail, title } = slides[active]
  return (
    <span aria-hidden="true" className={`relative block overflow-hidden bg-night [container-type:inline-size] ${className}`} ref={box}>
      {slides.map((slide, i) => {
        // The current one and its neighbours; the rest load when their turn comes near.
        const near = [0, 1, slides.length - 1].some((step) => (active + step) % slides.length === i)
        if (!near) return null
        const phone = slide.fit === 'phone' && !bare
        const media = (look: string) =>
          slide.video ? (
            <video
              className={`absolute inset-0 size-full ${look}`}
              disablePictureInPicture
              loop={only}
              muted
              onEnded={() => { if (i === active) setTurn((n) => n + 1) }}
              playsInline
              preload={i === active ? 'metadata' : inView ? 'auto' : 'none'}
              src={slide.video}
              tabIndex={-1}
            />
          ) : (
            slide.image && (
              <Image alt="" className={look} fill sizes={phone ? '200px' : sizes} src={slide.image} style={{ objectPosition: slide.fit === 'cover' ? slide.position : undefined }} unoptimized={slide.image.startsWith('https://i.ytimg.com/') || slide.image.endsWith('/thumbnail.jpg')} />
            )
          )
        const side = (src?: string) =>
          src && !plain && (
            <span className="relative block aspect-[390/844] h-[84%] shrink-0 overflow-hidden rounded-[2.6cqw] border-[0.7cqw] border-white/90 bg-night shadow-lg">
              <Image alt="" className="object-cover object-top" fill sizes="200px" src={src} />
            </span>
          )
        return (
          <span
            className="absolute inset-0 bg-night transition-opacity duration-700"
            data-active={i === active ? '' : undefined}
            key={slide.key}
            style={{ opacity: i === active ? 1 : 0 }}
          >
            {phone ? (
              <span className={`absolute inset-0 flex items-center justify-center gap-[3.5%] bg-gradient-to-br from-accent-deep to-night ${plain ? 'py-[2%]' : 'pt-[3%] pb-[17.5%]'}`}>
                {side(slide.screens[0])}
                <span className="relative block aspect-[390/844] h-full shrink-0 overflow-hidden rounded-[3cqw] border-[0.8cqw] border-white/90 bg-night shadow-xl">{media('object-cover')}</span>
                {side(slide.screens[1])}
              </span>
            ) : slide.fit === 'whole' ? (
              <span className={`absolute inset-x-0 top-0 ${plain ? 'h-full' : 'h-[80%]'}`}>{media(plain ? 'object-contain' : 'object-contain object-top')}</span>
            ) : (
              media(`object-cover ${slide.video ? '' : `transition-transform duration-[4000ms] ease-out ${i === active ? 'scale-[1.04]' : 'scale-100'}`}`)
            )}
          </span>
        )
      })}

      {!plain && (
        <>
          <span className="pointer-events-none absolute inset-x-0 bottom-0 h-[45%] bg-gradient-to-t from-night via-night/60 to-transparent" />
          {badge && (
            <span className="absolute top-[4cqw] left-[4cqw] inline-flex items-center gap-[1.8cqw] rounded-full border border-gold/45 bg-night/75 px-[3cqw] py-[1.2cqw] text-[2.4cqw] font-semibold tracking-wider text-white uppercase backdrop-blur-xs">
              <span className="size-[1.9cqw] rounded-full bg-gold-bright" />
              {badge}
            </span>
          )}
          <span className="absolute inset-x-[4cqw] bottom-[4cqw] flex items-end justify-between gap-[3cqw]">
            <span className="min-w-0">
              <span className="block truncate text-[4.3cqw] leading-tight font-bold text-white [font-stretch:118%]">{title}</span>
              {detail && <span className="mt-[0.8cqw] block truncate text-[2.6cqw] font-medium text-gold-bright">{detail}</span>}
            </span>
            {!only && slides.length <= 12 && (
              <span className="flex shrink-0 items-center gap-[1.4cqw] pb-[0.8cqw]">
                {slides.map((slide, i) => (
                  <span className={`h-[1.1cqw] rounded-full transition-all duration-300 ${i === active ? 'w-[5.2cqw] bg-gold-bright' : 'w-[1.8cqw] bg-white/40'}`} key={slide.key} />
                ))}
              </span>
            )}
          </span>
        </>
      )}
    </span>
  )
}
