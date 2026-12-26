'use client'

import { useEffect, useRef, useState } from 'react'

import type { Playable } from './content'

/** Shows a poster first. The player, and anything from the video service, loads only when needed. */
export const VideoPlayer = ({ preview = false, video }: { preview?: boolean; video: Playable }) => {
  const [mode, setMode] = useState<'muted' | 'poster' | 'sound'>('poster')
  const box = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!preview || !box.current || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        setMode((now) => (now === 'poster' ? 'muted' : now))
        observer.disconnect()
      },
      { threshold: 0.35 },
    )
    observer.observe(box.current)
    return () => observer.disconnect()
  }, [preview])

  return (
    <div className={`relative overflow-hidden rounded-2xl border border-gold/25 bg-night ${video.vertical ? 'aspect-[9/16]' : 'aspect-video'}`} ref={box}>
      {mode === 'poster' && video.poster && (
        // eslint-disable-next-line @next/next/no-img-element -- posters may come from the video service
        <img alt="" className="absolute inset-0 size-full object-cover" loading="lazy" src={video.poster} />
      )}
      {mode !== 'poster' && (
        <iframe
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
          allowFullScreen
          className="absolute inset-0 size-full border-0"
          key={mode}
          src={mode === 'sound' ? video.embed : video.muted}
          tabIndex={mode === 'muted' ? -1 : undefined}
          title={video.title}
        />
      )}
      {mode !== 'sound' && (
        <button
          aria-label={`Play ${video.title}${preview ? ' with sound' : ''}`}
          className="group absolute inset-0 flex items-end p-5 text-white"
          onClick={() => setMode('sound')}
          type="button"
        >
          <span className="btn btn-gold">{preview ? 'Play with sound' : 'Play'}</span>
        </button>
      )}
    </div>
  )
}
