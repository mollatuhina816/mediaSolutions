declare module 'heic-decode' {
  type Picture = { decode: () => Promise<{ data: Uint8ClampedArray; height: number; width: number }>; height: number; width: number }
  const decode: { all: (args: { buffer: Uint8Array }) => Promise<Picture[] & { dispose: () => void }> }
  export default decode
}
