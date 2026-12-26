import Image from 'next/image'
import Link from 'next/link'

import type { ServiceSlug } from '@/content/serviceOptions'
import type { Media } from '@/payload-types'

import { ServiceArt } from './ServiceArt'
import { SampleShow, type Slide } from './SampleShow'
import { Rising } from './ui'

/** The logo's arrow, redrawn at full size: it sweeps around everything the team makes. */
const Sweep = () => (
  <svg aria-hidden="true" className="absolute inset-0 size-full overflow-visible" fill="none" viewBox="0 0 600 600">
    <defs>
      <linearGradient gradientUnits="userSpaceOnUse" id="sweep" x1="0" x2="600" y1="440" y2="150">
        <stop stopColor="#5818a8" />
        <stop offset=".45" stopColor="#8c38d8" />
        <stop offset=".78" stopColor="#d4a024" />
        <stop offset="1" stopColor="#f0c450" />
      </linearGradient>
    </defs>
    <path className="sweep" d="M62 268C-60 400 60 548 262 520 420 498 520 380 566 226" pathLength="1" stroke="url(#sweep)" strokeLinecap="round" strokeWidth="24" />
    <path className="sweep-tip" d="m519 236 68-88 30 104z" fill="#e8bc4c" />
  </svg>
)

/** A service's samples without words, or its drawing until there are some. */
const Tile = ({ className, service, slides }: { className: string; service: ServiceSlug; slides: Slide[] }) =>
  slides.length ? (
    <div className={`absolute overflow-hidden rounded-2xl border border-rule/80 shadow-sm ${className}`}>
      <SampleShow className={`w-full ${service === 'studio' ? 'aspect-video' : 'aspect-[4/3]'}`} plain sizes="(min-width: 600px) 240px, 45vw" slides={slides} />
    </div>
  ) : (
    <div className={`absolute rounded-2xl border border-rule/80 bg-white/90 p-[3%] shadow-sm ${className}`}>
      <ServiceArt className="h-auto w-full" service={service} />
    </div>
  )

export const Hero = ({ screen, slides }: { screen: Media | null; slides: Record<ServiceSlug, Slide[]> }) => {
  const apps = slides['app-development'].filter((s) => s.fit === 'phone')
  return (
  <section className="relative overflow-hidden bg-[radial-gradient(58%_68%_at_80%_22%,#fbf3dc_0%,transparent_66%),radial-gradient(46%_54%_at_12%_88%,#efe6fa_0%,transparent_72%)]">
    <div className="wrap grid items-center gap-x-10 gap-y-14 pt-12 pb-20 lg:grid-cols-[1.12fr_1fr] lg:pt-16 lg:pb-28">
      <div>
        <h1>
          <Rising text="Websites, apps, ads and video from one Kolkata team" />
        </h1>
        <p className="lead mt-7 max-w-[44ch]">
          You brief one team instead of five, and everything we make for you works together.
        </p>
        <div className="mt-9 flex flex-wrap gap-4">
          <Link className="btn btn-main" data-magnetic href="/contact">Start a project</Link>
          <Link className="btn btn-line" href="/portfolio">See our work</Link>
        </div>
      </div>
      <div aria-hidden="true" className="relative mx-auto aspect-square w-full max-w-[34rem]">
        <Tile className="top-[2%] left-0 w-[46%]" service="web-development" slides={slides['web-development']} />
        <Tile className="top-[5%] right-0 w-[37%]" service="studio" slides={slides.studio} />
        <Tile className="bottom-[25%] left-[4%] w-[31%]" service="meta-ads" slides={slides['meta-ads']} />
        <Tile className="right-[1%] bottom-0 w-[43%]" service="video-editing" slides={slides['video-editing']} />
        <Sweep />
        {apps.length ? (
          <div className="phone absolute top-[24%] left-[36%] w-[28%]">
            <SampleShow bare className="aspect-[390/844] w-full" sizes="(min-width: 1024px) 160px, 28vw" slides={apps} />
          </div>
        ) : screen ? (
          <Image
            alt=""
            className="phone absolute top-[24%] left-[36%] h-auto w-[28%]"
            height={screen.height ?? 1024}
            preload
            sizes="(min-width: 1024px) 160px, 28vw"
            src={screen.url!}
            width={screen.width ?? 460}
          />
        ) : (
          <div className="absolute top-[30%] left-[30%] w-[40%] rounded-2xl bg-white p-[3%] shadow-xl">
            <ServiceArt className="h-auto w-full" service="app-development" />
          </div>
        )}
      </div>
    </div>
  </section>
  )
}
