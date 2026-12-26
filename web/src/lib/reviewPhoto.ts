import sharp from 'sharp'

const SIZE = 400
// A decoded HEIC needs four bytes of memory per pixel. 50 megapixels covers the largest iPhone photos.
const HEIC_MAX_PIXELS = 50_000_000
const HEIC_BRANDS = ['heic', 'heix', 'hevc', 'hevx', 'mif1', 'msf1']

/** Goes by the file's own first bytes. The name and type sent by the browser can be anything. */
export const sniffPhoto = (data: Buffer): 'heic' | 'jpeg' | 'png' | 'webp' | null => {
  if (data.length < 16) return null
  if (data.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff]))) return 'jpeg'
  if (data.subarray(0, 8).equals(Buffer.from('\x89PNG\r\n\x1a\n', 'latin1'))) return 'png'
  const text = data.toString('latin1', 0, 12)
  if (text.startsWith('RIFF') && text.endsWith('WEBP')) return 'webp'
  if (text.slice(4, 8) === 'ftyp' && HEIC_BRANDS.includes(text.slice(8))) return 'heic'
  return null
}

const openHeic = async (data: Buffer) => {
  const { default: decode } = await import('heic-decode')
  const pictures = await decode.all({ buffer: data })
  try {
    const [first] = pictures
    if (first.width * first.height > HEIC_MAX_PIXELS) throw new Error('HEIC photo has too many pixels')
    // The decoder has already turned the picture upright.
    const { data: pixels, height, width } = await first.decode()
    return sharp(Buffer.from(pixels.buffer, pixels.byteOffset, pixels.byteLength), { raw: { channels: 4, height, width } })
  } finally {
    pictures.dispose()
  }
}

/**
 * Any accepted photo becomes an upright 400 x 400 WebP, cropped around the most eye-catching part.
 * Sharp leaves out all metadata, including the location, unless asked to keep it. Throws if unreadable.
 */
export const squarePhoto = async (data: Buffer): Promise<Buffer> => {
  const kind = sniffPhoto(data)
  if (!kind) throw new Error('Not an accepted photo type')
  const picture = kind === 'heic' ? await openHeic(data) : sharp(data).autoOrient()
  return picture
    .resize(SIZE, SIZE, { fit: 'cover', position: sharp.strategy.attention })
    .webp({ quality: 82 })
    .toBuffer()
}
