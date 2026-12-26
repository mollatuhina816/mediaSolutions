'use client'

import { RefreshRouteOnSave } from '@payloadcms/live-preview-react'
import { useRouter } from 'next/navigation'
import { useCallback, useSyncExternalStore } from 'react'

const noop = () => () => {}

export const PreviewBar = () => {
  const router = useRouter()
  const origin = useSyncExternalStore(noop, () => window.location.origin, () => '')
  const refresh = useCallback(() => router.refresh(), [router])

  return (
    <>
      {origin && <RefreshRouteOnSave refresh={refresh} serverURL={origin} />}
      <p className="fixed right-4 bottom-4 z-50 rounded-full border border-gold/50 bg-night px-5 py-2.5 font-semibold text-white shadow-lg">
        Preview.{' '}
        {/* Leaving preview needs a full page load, so this is not a client-side link. */}
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
        <a className="text-gold-bright underline" href="/preview/exit">Leave</a>
      </p>
    </>
  )
}
