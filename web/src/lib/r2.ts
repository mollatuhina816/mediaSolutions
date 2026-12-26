import { DeleteObjectCommand, GetObjectCommand, PutObjectCommand, S3Client } from '@aws-sdk/client-s3'
import { getSignedUrl } from '@aws-sdk/s3-request-presigner'

const env = process.env

export const r2Ready = Boolean(
  env.R2_ACCOUNT_ID && env.R2_BUCKET && env.R2_ACCESS_KEY_ID && env.R2_SECRET_ACCESS_KEY && env.R2_PUBLIC_URL,
)

let client: S3Client | undefined
const r2 = () =>
  (client ??= new S3Client({
    region: 'auto',
    endpoint: `https://${env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
    forcePathStyle: true,
    // The browser sends the file, so no checksum can be worked out here.
    requestChecksumCalculation: 'WHEN_REQUIRED',
    credentials: { accessKeyId: env.R2_ACCESS_KEY_ID!, secretAccessKey: env.R2_SECRET_ACCESS_KEY! },
  }))

/** An address that accepts one file of exactly this size and type, for ten minutes. */
export const signUpload = (key: string, size: number, type: string) =>
  getSignedUrl(r2(), new PutObjectCommand({ Bucket: env.R2_BUCKET, ContentLength: size, ContentType: type, Key: key }), {
    expiresIn: 600,
    signableHeaders: new Set(['content-length', 'content-type']),
  })

/** Returns null when the file is missing or too large. */
export const readUpload = async (key: string, maxBytes: number): Promise<Buffer | null> => {
  const file = await r2().send(new GetObjectCommand({ Bucket: env.R2_BUCKET, Key: key })).catch((err: Error) => {
    if (err.name === 'NoSuchKey') return null
    throw err
  })
  if (!file?.Body || (file.ContentLength ?? Infinity) > maxBytes) return null
  return Buffer.from(await file.Body.transformToByteArray())
}

export const deleteUpload = async (key: string) => {
  await r2().send(new DeleteObjectCommand({ Bucket: env.R2_BUCKET, Key: key }))
}
