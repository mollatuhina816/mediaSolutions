import Image from 'next/image'

import type { Testimonial } from '@/payload-types'

import { asMedia } from './content'
import { Picture } from './ui'

/** Client reviews. The background is always the project's current cover, read from the backend. */
export const Testimonials = ({ items }: { items: Testimonial[] }) => (
  <ul className="grid gap-10 md:grid-cols-2 lg:grid-cols-3">
    {items.map((t) => {
      const cover = t.project && typeof t.project === 'object' ? asMedia(t.project.cover) : null
      const photo = asMedia(t.photo)
      const details = [t.role, t.company].filter(Boolean).join(', ')
      return (
        <li data-reveal key={t.id}>
          <figure className={cover ? 'on-night relative isolate flex h-full min-h-80 flex-col justify-end overflow-hidden rounded-2xl bg-night p-7 text-white' : 'border-t-2 border-gold/70 pt-5'}>
            {cover && (
              <>
                <Picture className="absolute inset-0 -z-20 size-full object-cover" media={{ ...cover, alt: '' }} sizes="(min-width: 1024px) 30vw, (min-width: 768px) 46vw, 92vw" />
                <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-t from-night via-night/92 to-night/70" />
              </>
            )}
            <blockquote className="text-xl leading-snug font-medium break-words whitespace-pre-line">“{t.quote}”</blockquote>
            <figcaption className={`mt-5 flex items-center gap-4 ${cover ? 'text-night-soft' : 'text-soft'}`}>
              {photo && <Image alt="" className="size-14 shrink-0 rounded-full object-cover" height={56} src={photo.url!} width={56} />}
              <span className="min-w-0 break-words">
                <span className={`block font-semibold ${cover ? 'text-white' : 'text-ink'}`}>{t.name}</span>
                {details}
              </span>
            </figcaption>
          </figure>
        </li>
      )
    })}
  </ul>
)
