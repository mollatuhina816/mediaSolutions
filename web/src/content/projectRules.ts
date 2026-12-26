/** Rules shared by the admin panel and the CSV import. */
export const SUMMARY_MAX = 240

/** The services whose projects can be opened in the preview window and have a preview video. */
export const hasPreview = (service?: null | string) => service === 'web-development' || service === 'app-development'

export const isLiveLink = (value: string) => /^https:\/\/[^\s]+\.[^\s]+$/.test(value)
export const LIVE_LINK_HELP = 'Start the link with https://'
