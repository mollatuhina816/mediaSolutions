type Box = { body: Buffer; type: string }

/** An MP4 is a tree of boxes: a four-byte size, a four-letter name, then the contents. */
const boxes = (data: Buffer): Box[] => {
  const found: Box[] = []
  for (let at = 0; at + 8 <= data.length; ) {
    let size = data.readUInt32BE(at)
    let head = 8
    if (size === 1 && at + 16 <= data.length) {
      size = Number(data.readBigUInt64BE(at + 8))
      head = 16
    }
    if (size === 0) size = data.length - at
    if (size < head || at + size > data.length) break
    found.push({ body: data.subarray(at + head, at + size), type: data.toString('latin1', at + 4, at + 8) })
    at += size
  }
  return found
}

const inside = (data: Buffer | undefined, ...path: string[]): Buffer | undefined =>
  path.reduce<Buffer | undefined>((parent, type) => parent && boxes(parent).find((b) => b.type === type)?.body, data)

export type VideoFacts = { codec: string; height: number; seconds: number; width: number }

/** Reads the length, shape and picture format of an MP4, or null when the file is not a readable one. */
export const readMP4 = (data: Buffer): null | VideoFacts => {
  try {
    const moov = inside(data, 'moov')
    const header = inside(moov, 'mvhd')
    if (!moov || !header) return null
    const long = header[0] === 1
    const scale = header.readUInt32BE(long ? 20 : 12)
    const length = long ? Number(header.readBigUInt64BE(24)) : header.readUInt32BE(16)
    for (const track of boxes(moov).filter((b) => b.type === 'trak')) {
      if (inside(track.body, 'mdia', 'hdlr')?.toString('latin1', 8, 12) !== 'vide') continue
      const place = inside(track.body, 'tkhd')
      const formats = inside(track.body, 'mdia', 'minf', 'stbl', 'stsd')
      if (!place || !formats) return null
      const at = place[0] === 1 ? 52 : 40 // Where the turn and size values start.
      const turned = place.readInt32BE(at + 4) !== 0 // Phones store upright video sideways, with a quarter turn.
      const sides = [place.readUInt32BE(at + 36) / 65536, place.readUInt32BE(at + 40) / 65536].map(Math.round)
      const [width, height] = turned ? sides.reverse() : sides
      return { codec: formats.toString('latin1', 12, 16), height, seconds: scale ? length / scale : 0, width }
    }
  } catch (err) {
    if (!(err instanceof RangeError)) throw err // Cut off or damaged.
  }
  return null
}
