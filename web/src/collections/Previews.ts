import path from 'path'
import { fileURLToPath } from 'url'

import type { CollectionBeforeValidateHook, CollectionConfig } from 'payload'

import { publicAccess } from '../fields/shared'
import { checkVideo, refuseFile } from '../hooks/checkVideo'
import { preventDeleteInUse } from '../hooks/preventDeleteInUse'
import { refreshAfterChange } from '../hooks/revalidate'

/** Checks each new file, so a video that is too long or does not play in browsers never reaches the website. */
const readFacts: CollectionBeforeValidateHook = async ({ data, req }) => {
  if (!req.file) return data
  const { height, seconds, width } = await checkVideo(req.file, 10)
  if (seconds < 1.5 || seconds > 2.5) throw refuseFile(`This video is ${seconds} seconds long. Trim it to 2 seconds and upload it again.`)
  return { ...data, seconds, vertical: height > width }
}

export const Previews: CollectionConfig = {
  slug: 'previews',
  labels: { singular: 'Preview video', plural: 'Preview videos' },
  admin: {
    group: 'Files',
    defaultColumns: ['filename', 'seconds', 'updatedAt'],
    description: 'Short silent clips shown on website and app projects. Add them on the project itself.',
  },
  access: publicAccess,
  hooks: {
    beforeValidate: [readFacts],
    afterChange: [refreshAfterChange],
    beforeDelete: [preventDeleteInUse('previews')],
  },
  fields: [
    { name: 'seconds', type: 'number', label: 'Length in seconds', admin: { readOnly: true, condition: (data) => Boolean(data.seconds) } },
    { name: 'vertical', type: 'checkbox', defaultValue: false, admin: { hidden: true } },
  ],
  upload: {
    // Used only on a computer without R2 settings, like the images.
    staticDir: path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../media/previews'),
    mimeTypes: ['video/mp4'],
  },
}
