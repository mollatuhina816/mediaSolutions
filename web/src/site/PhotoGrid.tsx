'use client'

import Image from 'next/image'
import { useRef, useState } from 'react'

export type Photo = { alt: string; caption?: null | string; height: number; url: string; width: number }

export const PhotoGrid = ({ photos, title }: { photos: Photo[]; title: string }) => {
  const [index, setIndex] = useState(0)
  const viewer = useRef<HTMLDialogElement>(null)
  const photo = photos[index]
  const move = (by: number) => setIndex((i) => (i + by + photos.length) % photos.length)

  return (
    <>
      <ul className="columns-2 gap-4 md:columns-3 lg:columns-4">
        {photos.map((p, i) => (
          <li className="mb-4 break-inside-avoid" key={p.url}>
            <button
              aria-label={`Open photo: ${p.alt}`}
              className="group block w-full overflow-hidden rounded-xl bg-mist"
              onClick={() => {
                setIndex(i)
                viewer.current?.showModal()
              }}
              type="button"
            >
              <Image alt={p.alt} className="h-auto w-full transition-transform duration-500 group-hover:scale-[1.03]" height={p.height} sizes="(min-width: 1024px) 300px, 46vw" src={p.url} width={p.width} />
            </button>
          </li>
        ))}
      </ul>
      <dialog
        aria-label={title}
        className="on-night m-auto h-dvh max-h-none w-full max-w-none bg-transparent p-4 text-white"
        data-lenis-prevent
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight') move(1)
          if (e.key === 'ArrowLeft') move(-1)
        }}
        ref={viewer}
      >
        <div className="mx-auto flex h-full max-w-6xl flex-col gap-4">
          <div className="flex items-center justify-between gap-4">
            <p aria-live="polite">{`Photo ${index + 1} of ${photos.length}`}</p>
            <button className="btn btn-ghost min-h-11! px-5!" onClick={() => viewer.current?.close()} type="button">Close</button>
          </div>
          <div className="relative min-h-0 flex-1">
            <Image alt={photo.alt} className="object-contain" fill key={photo.url} sizes="100vw" src={photo.url} />
          </div>
          <div className="flex items-center justify-between gap-4">
            {photos.length > 1 && <button className="btn btn-ghost min-h-11! px-5!" onClick={() => move(-1)} type="button">Previous</button>}
            <p className="flex-1 text-center">{photo.caption}</p>
            {photos.length > 1 && <button className="btn btn-ghost min-h-11! px-5!" onClick={() => move(1)} type="button">Next</button>}
          </div>
        </div>
      </dialog>
    </>
  )
}
