'use client'

import { usePathname } from 'next/navigation'
import { useEffect } from 'react'

/**
 * All scroll motion in one place. Pages are complete without it: it only touches elements that
 * carry a data attribute, does nothing for visitors who prefer less motion, and loads after paint.
 */
export const MotionLayer = () => {
  const pathname = usePathname()

  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let stop = () => {}
    let cancelled = false

    void (async () => {
      const [{ gsap }, { ScrollTrigger }] = await Promise.all([import('gsap'), import('gsap/ScrollTrigger')])
      if (cancelled) return
      gsap.registerPlugin(ScrollTrigger)
      const fine = matchMedia('(hover: hover) and (pointer: fine)').matches
      const cleanups: (() => void)[] = []

      if (fine) {
        const { default: Lenis } = await import('lenis')
        if (cancelled) return
        const lenis = new Lenis({ anchors: true, lerp: 0.12 })
        const tick = (time: number) => lenis.raf(time * 1000)
        lenis.on('scroll', ScrollTrigger.update)
        gsap.ticker.add(tick)
        gsap.ticker.lagSmoothing(0)
        cleanups.push(() => {
          gsap.ticker.remove(tick)
          lenis.destroy()
        })
      }

      const context = gsap.context(() => {
        // Only what is still below the screen moves, so nothing visible ever disappears.
        const waiting = gsap.utils
          .toArray<HTMLElement>('[data-reveal]')
          .filter((el) => el.getBoundingClientRect().top > innerHeight * 0.92)
        if (waiting.length) {
          gsap.set(waiting, { opacity: 0, y: 32 })
          ScrollTrigger.batch(waiting, {
            once: true,
            start: 'top 90%',
            onEnter: (items) => gsap.to(items, { opacity: 1, y: 0, duration: 0.7, ease: 'power3.out', stagger: 0.08 }),
          })
        }

        gsap.utils.toArray<HTMLElement>('[data-draw]').forEach((line) => {
          const across = matchMedia('(min-width: 1024px)').matches
          gsap.fromTo(line, across ? { scaleX: 0 } : { scaleY: 0 }, {
            ...(across ? { scaleX: 1 } : { scaleY: 1 }),
            ease: 'none',
            scrollTrigger: { trigger: line.parentElement, start: 'top 75%', end: 'bottom 55%', scrub: 0.5 },
          })
        })

        gsap.utils.toArray<HTMLElement>('[data-expand]').forEach((el) => {
          gsap.from(el, { scale: 0.72, ease: 'none', scrollTrigger: { trigger: el, start: 'top 95%', end: 'top 20%', scrub: true } })
        })

        const track = document.querySelector<HTMLElement>('[data-track]')
        if (track && matchMedia('(min-width: 1024px)').matches) {
          const distance = () => track.scrollWidth - track.clientWidth
          if (distance() > 80) {
            track.style.overflow = 'visible'
            cleanups.push(() => track.style.removeProperty('overflow'))
            gsap.to(track, {
              x: () => -distance(),
              ease: 'none',
              scrollTrigger: { trigger: track.closest('section'), pin: true, scrub: 0.6, end: () => `+=${distance()}`, invalidateOnRefresh: true },
            })
          }
        }
      })
      cleanups.push(() => context.revert())

      if (fine) {
        const listen = (el: HTMLElement, move: (x: number, y: number) => void, leave: () => void) => {
          const onMove = (event: PointerEvent) => {
            const box = el.getBoundingClientRect()
            move((event.clientX - box.left) / box.width - 0.5, (event.clientY - box.top) / box.height - 0.5)
          }
          el.addEventListener('pointermove', onMove)
          el.addEventListener('pointerleave', leave)
          cleanups.push(() => {
            el.removeEventListener('pointermove', onMove)
            el.removeEventListener('pointerleave', leave)
          })
        }
        document.querySelectorAll<HTMLElement>('[data-tilt]').forEach((el) => {
          gsap.set(el, { transformPerspective: 900 })
          const rx = gsap.quickTo(el, 'rotationX', { duration: 0.4 })
          const ry = gsap.quickTo(el, 'rotationY', { duration: 0.4 })
          listen(el, (x, y) => { rx(y * -5); ry(x * 5) }, () => { rx(0); ry(0) })
        })
        document.querySelectorAll<HTMLElement>('[data-magnetic]').forEach((el) => {
          const mx = gsap.quickTo(el, 'x', { duration: 0.35 })
          const my = gsap.quickTo(el, 'y', { duration: 0.35 })
          listen(el, (x, y) => { mx(x * 26); my(y * 20) }, () => { mx(0); my(0) })
        })
      }

      stop = () => cleanups.forEach((fn) => fn())
    })()

    return () => {
      cancelled = true
      stop()
    }
  }, [pathname])

  return null
}
