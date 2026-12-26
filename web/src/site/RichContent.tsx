import type { SerializedEditorState } from '@payloadcms/richtext-lexical/lexical'
import { type JSXConvertersFunction, LinkJSXConverter, RichText } from '@payloadcms/richtext-lexical/react'

import { asMedia } from './content'
import { Picture } from './ui'

const PATHS: Record<string, string> = { posts: '/blog', projects: '/portfolio' }

const converters: JSXConvertersFunction = ({ defaultConverters }) => ({
  ...defaultConverters,
  ...LinkJSXConverter({
    internalDocToHref: ({ linkNode }) => {
      const doc = linkNode.fields.doc
      const slug = doc && typeof doc.value === 'object' ? (doc.value as { slug?: string }).slug : undefined
      return doc && slug && PATHS[doc.relationTo] ? `${PATHS[doc.relationTo]}/${slug}` : '/'
    },
  }),
  upload: ({ node }) => {
    const media = asMedia(node.value)
    return media ? (
      <figure>
        <Picture className="h-auto w-full" media={media} sizes="(min-width: 768px) 720px, 92vw" />
        {media.caption && <figcaption className="mt-2 text-base text-soft">{media.caption}</figcaption>}
      </figure>
    ) : null
  },
})

export const RichContent = ({ data }: { data: unknown }) => (
  <RichText className="prose" converters={converters} data={data as SerializedEditorState} />
)
