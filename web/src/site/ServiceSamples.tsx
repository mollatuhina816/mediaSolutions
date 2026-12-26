import type { ServiceSlug } from '@/content/serviceOptions'
import { SERVICES } from '@/content/services'

import { SampleShow, type Slide } from './SampleShow'
import { ServiceArt } from './ServiceArt'

/** What a service section shows: its samples from the admin panel, or its drawing until there are some. */
export const ServiceSamples = ({ className, large = false, service, slides }: { className: string; large?: boolean; service: ServiceSlug; slides: Slide[] }) =>
  slides.length ? (
    <SampleShow
      badge={service === 'studio' ? 'Kolkata studio' : SERVICES.find((s) => s.slug === service)?.name}
      className={className}
      sizes={large ? '(min-width: 1024px) 44vw, 92vw' : '(min-width: 1024px) 32vw, 92vw'}
      slides={slides}
      threshold={large ? 0.25 : 0.5}
    />
  ) : (
    <span className={`grid place-items-center bg-gradient-to-br from-gold-soft/80 to-mist p-6 ${className}`}>
      <ServiceArt className={`h-auto w-full ${large ? '' : 'max-w-72'}`} service={service} />
    </span>
  )
