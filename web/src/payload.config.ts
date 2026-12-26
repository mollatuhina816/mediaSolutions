import { postgresAdapter } from '@payloadcms/db-postgres'
import { resendAdapter } from '@payloadcms/email-resend'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import { s3Storage } from '@payloadcms/storage-s3'
import path from 'path'
import { buildConfig } from 'payload'
import sharp from 'sharp'
import { fileURLToPath } from 'url'

import { hasRole } from './access/roles'
import { Albums } from './collections/Albums'
import { Enquiries } from './collections/Enquiries'
import { Media } from './collections/Media'
import { Clients, Team, Testimonials } from './collections/People'
import { Categories, Posts } from './collections/Posts'
import { Previews } from './collections/Previews'
import { Projects } from './collections/Projects'
import { ReviewLinks } from './collections/ReviewLinks'
import { Samples } from './collections/Samples'
import { Users } from './collections/Users'
import { Videos } from './collections/Videos'
import { hostingStatus } from './endpoints/hostingStatus'
import { Settings } from './globals/Settings'
import { createFirstAdmin } from './hooks/createFirstAdmin'
import { databasePool, surviveClosedConnections } from './lib/database'
import { r2Ready } from './lib/r2'

const dirname = path.dirname(fileURLToPath(import.meta.url))
const env = process.env

if (!env.PAYLOAD_SECRET || env.PAYLOAD_SECRET.length < 24) {
  throw new Error('Set PAYLOAD_SECRET to a random value of at least 24 characters.')
}

/** Public files are read from R2 directly, without passing through the site. */
const publicFiles = {
  disablePayloadAccessControl: true,
  generateFileURL: ({ filename, prefix }: { filename: string; prefix?: string }) =>
    [env.R2_PUBLIC_URL?.replace(/\/$/, ''), prefix, encodeURIComponent(filename)].filter(Boolean).join('/'),
} as const

export default buildConfig({
  // Used in password reset links. Preview deployments have neither, so the request's address is used.
  serverURL: env.SERVER_URL || env.AMPLIFY_APP_URL || '',
  secret: env.PAYLOAD_SECRET,
  admin: {
    user: Users.slug,
    importMap: { baseDir: path.resolve(dirname) },
    components: {
      beforeLogin: ['/components/TwoStepCode#TwoStepCode'],
      providers: ['/components/TwoStepCode#TwoStepOnReset'],
      graphics: { Icon: '/components/Brand#Icon', Logo: '/components/Brand#Logo' },
    },
    livePreview: {
      breakpoints: [
        { name: 'mobile', label: 'Phone', width: 390, height: 844 },
        { name: 'desktop', label: 'Computer', width: 1440, height: 900 },
      ],
    },
    meta: {
      titleSuffix: ' - Aspiring Media Solution',
      icons: [{ rel: 'icon', type: 'image/png', url: '/brand/icon.png' }],
    },
  },
  collections: [
    Projects,
    Samples,
    Posts,
    Categories,
    Albums,
    Team,
    Testimonials,
    Clients,
    Enquiries,
    Media,
    Previews,
    Videos,
    ReviewLinks,
    Users,
  ],
  globals: [Settings],
  endpoints: [{ path: '/hosting-status', method: 'get', handler: hostingStatus }],
  editor: lexicalEditor(),
  graphQL: { disable: true },
  typescript: { outputFile: path.resolve(dirname, 'payload-types.ts') },
  // Schema changes go through committed migrations only, on every database.
  db: postgresAdapter({
    pool: await databasePool(),
    push: false,
    migrationDir: path.resolve(dirname, 'migrations'),
  }),
  email:
    env.RESEND_API_KEY && env.EMAIL_FROM
      ? resendAdapter({
          apiKey: env.RESEND_API_KEY,
          defaultFromAddress: env.EMAIL_FROM,
          defaultFromName: 'Aspiring Media Solutions',
        })
      : undefined,
  sharp,
  upload: { limits: { fileSize: 30 * 1024 * 1024 } },
  plugins: [
    s3Storage({
      enabled: r2Ready,
      alwaysInsertFields: true,
      bucket: env.R2_BUCKET || '',
      // Files go from the browser straight to R2, because Amplify limits requests to 6 MB.
      clientUploads: { access: ({ req }) => hasRole(req.user, 'admin', 'editor') },
      collections: { media: publicFiles, previews: publicFiles, samples: publicFiles },
      config: {
        region: 'auto',
        endpoint: `https://${env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
        forcePathStyle: true,
        credentials: {
          accessKeyId: env.R2_ACCESS_KEY_ID || '',
          secretAccessKey: env.R2_SECRET_ACCESS_KEY || '',
        },
      },
    }),
  ],
  onInit: async (payload) => {
    surviveClosedConnections(payload)
    await createFirstAdmin(payload)
  },
})
