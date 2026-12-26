export const SERVICE_OPTIONS = [
  { label: 'Web Development', value: 'web-development' },
  { label: 'App Development', value: 'app-development' },
  { label: 'Meta Ads', value: 'meta-ads' },
  { label: 'Video Editing', value: 'video-editing' },
  { label: 'Studio', value: 'studio' },
] as const

export type ServiceSlug = (typeof SERVICE_OPTIONS)[number]['value']
export const serviceLabel = (value?: null | string) =>
  SERVICE_OPTIONS.find((s) => s.value === value)?.label ?? 'General'
