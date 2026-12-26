/** Adds the first service samples and nothing else. Run with: npm run seed:samples */
import config from '@payload-config'
import { getPayload } from 'payload'

import { seedSamples } from './samples'

await seedSamples(await getPayload({ config }))
process.exit(0)
