'use client'

import { usePathname } from 'next/navigation'
import Script from 'next/script'
import { useSyncExternalStore } from 'react'

const KEY = 'tracking-choice'
const EVENT = 'tracking-choice-changed'
const subscribe = (notify: () => void) => {
  window.addEventListener(EVENT, notify)
  return () => window.removeEventListener(EVENT, notify)
}
const read = () => {
  try {
    return localStorage.getItem(KEY) ?? 'ask'
  } catch {
    return 'no'
  }
}
const choose = (value: 'ask' | 'no' | 'yes') => {
  if (value === 'ask') localStorage.removeItem(KEY)
  else localStorage.setItem(KEY, value)
  window.dispatchEvent(new Event(EVENT))
}

/** Nothing from Meta or Google loads until the visitor agrees. */
export const Consent = ({ analyticsId, pixelId }: { analyticsId?: null | string; pixelId?: null | string }) => {
  const choice = useSyncExternalStore(subscribe, read, () => 'server')
  // A review page's address is private, and these tools would report it.
  if (usePathname()?.startsWith('/review/')) return null
  return (
    <>
      {choice === 'yes' && pixelId && (
        <Script id="meta-pixel">
          {`!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${pixelId}');fbq('track','PageView');`}
        </Script>
      )}
      {choice === 'yes' && analyticsId && (
        <>
          <Script src={`https://www.googletagmanager.com/gtag/js?id=${analyticsId}`} />
          <Script id="google-analytics">
            {`window.dataLayer=window.dataLayer||[];window.gtag=function(){dataLayer.push(arguments)};gtag('js',new Date());gtag('config','${analyticsId}');`}
          </Script>
        </>
      )}
      {choice === 'ask' && (
        <section aria-label="Cookies" className="fixed inset-x-4 bottom-4 z-50 max-w-lg rounded-2xl border border-gold/45 bg-paper p-6 shadow-2xl sm:left-6">
          <p>May we use cookies to see which ads and pages bring people here? The site works the same either way.</p>
          <div className="mt-4 flex flex-wrap gap-3">
            <button className="btn btn-main min-h-11!" onClick={() => choose('yes')} type="button">Allow</button>
            <button className="btn btn-line min-h-11!" onClick={() => choose('no')} type="button">Do not allow</button>
          </div>
        </section>
      )}
    </>
  )
}

export const ChangeConsent = () => (
  <button className="link" onClick={() => choose('ask')} type="button">Change your cookie choice</button>
)
