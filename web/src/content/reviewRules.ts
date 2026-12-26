/** Shared by the review form, its server checks and the collection. */
export const REVIEW_LIMITS = { name: 100, role: 100, company: 120, quoteMin: 20, quote: 1000 }
export const PHOTO_MAX_BYTES = 10 * 1024 * 1024
export const PHOTO_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/heif']
export const DEFAULT_COMPANY = 'Self Growth'

/** Some browsers give HEIC files no type, so the file name is used then. */
export const photoType = (file: { name: string; type: string }) =>
  file.type || (/\.hei[cf]$/i.test(file.name) ? 'image/heic' : '')
