import React from 'react'

import type { ServiceSlug } from '@/content/serviceOptions'

const ink = '#1e0f33'
const purple = '#5818a8'
const gold = '#d4a024'
const goldBright = '#e8bc4c'
const champagne = '#f3e3b8'
const lavender = '#d8caf0'
const line = { fill: 'none', stroke: ink, strokeLinecap: 'round', strokeLinejoin: 'round', strokeWidth: 3 } as const

/** One small drawing for each service. They are decoration, so screen readers skip them. */
const ART: Record<ServiceSlug, React.ReactNode> = {
  'web-development': (
    <>
      <rect fill="#fff" height="180" rx="12" stroke={ink} strokeWidth="3" width="264" x="28" y="30" />
      <path d="M28 60h264" {...line} />
      <circle cx="46" cy="45" fill={purple} r="4.5" />
      <circle cx="61" cy="45" fill={gold} r="4.5" />
      <rect fill={ink} height="14" rx="3" width="112" x="50" y="82" />
      <rect fill={ink} height="14" rx="3" width="78" x="50" y="103" />
      <path d="M50 134h96M50 147h70" {...line} opacity=".35" />
      <rect fill={purple} height="24" rx="12" width="70" x="50" y="168" />
      <rect fill={champagne} height="110" rx="8" width="88" x="182" y="82" />
      <path d="m182 178 30-34 22 22 14-13 22 24v7a8 8 0 0 1-8 8h-72a8 8 0 0 1-8-8z" fill={purple} />
      <circle cx="248" cy="106" fill={gold} r="9" />
    </>
  ),
  'app-development': (
    <>
      <rect fill="#fff" height="204" rx="20" stroke={ink} strokeWidth="3" width="108" x="106" y="18" />
      <path d="M148 32h24" {...line} />
      <rect fill={purple} height="44" rx="9" width="84" x="118" y="46" />
      <path d="M130 62h34" fill="none" stroke={goldBright} strokeLinecap="round" strokeWidth="4" />
      <path d="M130 74h20" fill="none" stroke="#fff" strokeLinecap="round" strokeWidth="4" />
      {[104, 134, 164].map((y, i) => (
        <g key={y}>
          <circle cx="129" cy={y + 6} fill={i === 0 ? gold : i === 1 ? purple : lavender} r="8" />
          <path d={`M146 ${y + 2}h42M146 ${y + 12}h26`} {...line} opacity={0.4} />
        </g>
      ))}
      <rect fill={ink} height="16" rx="8" width="84" x="118" y="194" />
      <path d="M62 82a96 96 0 0 0 0 76M258 82a96 96 0 0 1 0 76" {...line} stroke={gold} />
      <path d="M44 70a120 120 0 0 0 0 100M276 70a120 120 0 0 1 0 100" {...line} stroke={lavender} />
    </>
  ),
  'meta-ads': (
    <>
      <rect fill="#fff" height="186" rx="12" stroke={ink} strokeWidth="3" width="132" x="34" y="27" />
      <circle cx="54" cy="48" fill={gold} r="9" />
      <path d="M71 44h44M71 54h26" {...line} opacity=".4" />
      <path d="M34 68h132v84H34z" fill={champagne} />
      <path d="M88 92v36l30-18z" fill={purple} />
      <path d="M48 170h52M48 182h34" {...line} opacity=".4" />
      <rect fill={purple} height="22" rx="6" width="44" x="110" y="166" />
      {[[196, 40], [222, 66], [248, 96], [274, 134]].map(([x, h]) => (
        <rect fill={x === 274 ? gold : x === 248 ? purple : ink} height={h} key={x} rx="3" width="17" x={x - 4} y={212 - h} />
      ))}
      <path d="M192 146c34-8 62-34 84-86m-17 7 18-9 6 20" {...line} stroke={gold} strokeWidth="4" />
    </>
  ),
  'video-editing': (
    <>
      <rect fill={ink} height="118" rx="10" width="210" x="55" y="20" />
      <circle cx="160" cy="79" fill={goldBright} r="27" />
      <path d="M152 65v28l23-14z" fill={ink} />
      <rect fill="#fff" height="66" rx="8" stroke={ink} strokeWidth="3" width="280" x="20" y="154" />
      <rect fill={purple} height="16" rx="4" width="74" x="32" y="166" />
      <rect fill={champagne} height="16" rx="4" width="92" x="110" y="166" />
      <rect fill={gold} height="16" rx="4" width="48" x="206" y="166" />
      <path d="M34 200v-4m9 8V192m9 9v-6m9 11v-16m9 13v-10m9 5v-1m9 7V190m9 11v-7m9 10v-13m9 8v-3m9 9v-15m9 11v-7m9 9v-12m9 7v-2m9 8V191m9 9v-5m9 9v-14m9 10v-6m9 4v-2m9 6v-11m9 9v-7m9 4v-1m9 6v-12m9 9v-6" fill="none" stroke={ink} strokeLinecap="round" strokeWidth="3" />
      <path d="M176 146v82" stroke={gold} strokeWidth="3" />
      <path d="M168 142h16v9l-8 8-8-8z" fill={gold} />
    </>
  ),
  studio: (
    <>
      <path d="M96 22h166v136c0 26-12 44-40 56H60c26-12 36-30 36-56z" fill="#fff" stroke={ink} strokeLinejoin="round" strokeWidth="3" />
      <path d="M26 36 82 22v66L26 74z" fill={purple} stroke={ink} strokeLinejoin="round" strokeWidth="3" />
      <path d="M50 78v136M50 194l-18 20M50 194l18 20" {...line} />
      <path d="m84 40 86 30v74L84 74z" fill={champagne} opacity=".75" />
      <rect fill={ink} height="42" rx="7" width="62" x="170" y="96" />
      <path d="M170 106h-18v22h18z" fill={purple} stroke={ink} strokeLinejoin="round" strokeWidth="3" />
      <circle cx="216" cy="110" fill={goldBright} r="5" />
      <path d="M200 138v26l-26 50M200 164l26 50M200 164v44" {...line} />
      <rect fill="#fff" height="26" rx="4" stroke={ink} strokeWidth="3" width="36" x="270" y="98" />
      <path d="M232 112h38" {...line} />
    </>
  ),
}

export const ServiceArt = ({ className, service }: { className?: string; service: ServiceSlug }) => (
  <svg aria-hidden="true" className={className} viewBox="0 0 320 240">
    {ART[service]}
  </svg>
)
