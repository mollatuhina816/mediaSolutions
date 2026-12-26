'use client'

import { useEffect, useRef, useState } from 'react'

/**
 * A project's two-second video, on repeat over its cover while in view. The cover stays visible until the video
 * plays, and is all that people who ask for less motion see. Upright recordings sit in a phone frame.
 */
export const PreviewClip = ({ src, vertical }: { src: string; vertical: boolean }) => {
  const video = useRef<HTMLVideoElement>(null)
  const [playing, setPlaying] = useState(false)

  useEffect(() => {
    const el = video.current
    if (!el || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    el.muted = true // Browsers only start silent videos by themselves.
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) el.play().catch(() => {}) // Refused, for example in low power mode: the cover stays.
      else el.pause()
    }, { threshold: 0.4 })
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  const clip = (className: string) => (
    <video
      className={className}
      disablePictureInPicture
      loop
      muted
      onPlaying={() => setPlaying(true)}
      playsInline
      preload="none"
      ref={video}
      src={src}
      tabIndex={-1}
    />
  )
  return (
    <div
      aria-hidden="true"
      className={`absolute inset-0 transition-opacity duration-300 ${playing ? '' : 'opacity-0'} ${vertical ? 'flex justify-center bg-gradient-to-b from-gold-soft to-mist py-[3%]' : ''}`}
    >
      {clip(vertical ? 'phone h-full w-auto border-[0.35rem]!' : 'size-full object-cover')}
    </div>
  )
}
