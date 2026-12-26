'use client'

import Link from 'next/link'
import React, { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'

export type Opening = { caseStudy: string; id: number; link: string; phone: boolean; title: string }

const tool = 'grid min-h-11 min-w-11 place-items-center rounded-full px-3 font-semibold transition-colors hover:bg-tint'
const icon = { 'aria-hidden': true, className: 'size-5', fill: 'none', stroke: 'currentColor', strokeLinecap: 'round', strokeLinejoin: 'round', strokeWidth: 2, viewBox: '0 0 24 24' } as const

/** The real project in a browser-style window, without leaving this site. */
const Browser = ({ onClose, project }: { onClose: () => void; project: Opening }) => {
  const dialog = useRef<HTMLDialogElement>(null)
  const [state, setState] = useState<'blocked' | 'checking' | 'loading' | 'ready'>('checking')
  const [phone, setPhone] = useState(project.phone)
  const [visit, setVisit] = useState(0)

  useEffect(() => {
    const el = dialog.current
    el?.showModal()
    return () => el?.close() // Puts the keyboard back on the link that opened the window.
  }, [])

  useEffect(() => {
    const stop = new AbortController()
    fetch(`/api/projects/${project.id}/embed-check`, { signal: stop.signal })
      .then(async (res) => (await res.json()) as { allowed?: boolean })
      .then(({ allowed }) => setState(allowed === false ? 'blocked' : 'loading'))
      .catch(() => { if (!stop.signal.aborted) setState('loading') })
    return () => stop.abort()
  }, [project.id])

  return (
    <dialog
      aria-label={`${project.title}, live preview`}
      className="m-auto h-dvh max-h-none w-full max-w-none bg-transparent text-ink sm:p-5 lg:p-8"
      data-lenis-prevent
      onClose={() => { if (!dialog.current?.open) onClose() }} // React opens it twice while developing.
      ref={dialog}
    >
      <div className="mx-auto flex h-full max-w-[90rem] flex-col overflow-hidden bg-paper sm:rounded-2xl">
        <div className="flex items-center gap-1 border-b border-rule bg-mist px-2 py-1.5 sm:gap-2 sm:px-4">
          <span aria-hidden="true" className="mr-2 hidden gap-2 md:flex">
            {['bg-[#e8695b]', 'bg-gold', 'bg-[#58a866]'].map((c) => <span className={`size-3 rounded-full ${c}`} key={c} />)}
          </span>
          <button aria-label="Load the project again" className={tool} disabled={state === 'blocked' || state === 'checking'} onClick={() => { setState('loading'); setVisit((n) => n + 1) }} type="button">
            <svg {...icon}><path d="M20 11a8 8 0 1 0-2.3 6.3M20 5v6h-6" /></svg>
          </button>
          <p className="min-w-0 flex-1 truncate rounded-full border border-rule bg-white px-4 py-1.5 text-base">{project.link.replace(/^https:\/\/(www\.)?|\/$/g, '')}</p>
          <div aria-label="Screen size" className="hidden md:flex" role="group">
            {[{ label: 'Computer', value: false }, { label: 'Phone', value: true }].map((size) => (
              <button aria-pressed={phone === size.value} className={`${tool} ${phone === size.value ? 'bg-white shadow-sm' : ''}`} key={size.label} onClick={() => setPhone(size.value)} type="button">
                {size.label}
              </button>
            ))}
          </div>
          <button aria-label="Close the preview" className={tool} onClick={() => dialog.current?.close()} type="button">
            <svg {...icon}><path d="m6 6 12 12M18 6 6 18" /></svg>
          </button>
        </div>

        <div className={`relative min-h-0 flex-1 ${phone ? 'md:flex md:items-center md:justify-center md:bg-gradient-to-b md:from-gold-soft md:to-mist md:p-5' : ''}`}>
          {state === 'blocked' ? (
            <div className="grid size-full place-content-center justify-items-center gap-5 p-6 text-center">
              <h2 className="text-3xl!">This website opens only on its own page</h2>
              <p className="max-w-[46ch] text-soft">Its owner does not let other websites show it inside them. You can still read how we made it, or open it in a new tab.</p>
              <div className="flex flex-wrap justify-center gap-3">
                <Link className="btn btn-main" href={project.caseStudy} onClick={onClose}>Read the case study</Link>
                <a className="btn btn-line" href={project.link} rel="noopener" target="_blank">Open in a new tab</a>
              </div>
            </div>
          ) : (
            <>
              {state !== 'checking' && (
                <iframe
                  className={`size-full bg-white ${phone ? 'md:h-full md:rounded-[2rem] md:border-8 md:border-night md:shadow-xl md:max-h-[53.75rem] md:w-[25.375rem]' : ''}`}
                  key={visit}
                  onLoad={() => setState('ready')}
                  referrerPolicy="strict-origin-when-cross-origin"
                  // Leaving out top navigation keeps the project from taking visitors away from this site.
                  sandbox="allow-downloads allow-forms allow-modals allow-popups allow-popups-to-escape-sandbox allow-same-origin allow-scripts"
                  src={project.link}
                  title={project.title}
                />
              )}
              <p className={`pointer-events-none absolute inset-0 grid place-content-center bg-paper text-lg text-soft transition-opacity duration-300 ${state === 'ready' ? 'opacity-0' : ''}`} role="status">
                {state === 'ready' ? '' : `Opening ${project.title}…`}
              </p>
            </>
          )}
        </div>

        <div className="flex items-center justify-between gap-4 border-t border-rule px-4 py-2 sm:px-6">
          <p className="min-w-0 truncate font-semibold">{project.title}</p>
          <Link className="link shrink-0 py-2" href={project.caseStudy} onClick={onClose}>Read the case study</Link>
        </div>
      </div>
    </dialog>
  )
}

/** A link to `href` that opens the project's window instead. Without scripts, or in a new tab, it stays a plain link. */
export const OpenProject = ({ children, className, href, project }: { children: React.ReactNode; className?: string; href: string; project: Opening }) => {
  const [open, setOpen] = useState(false)
  const click = (e: React.MouseEvent) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
    e.preventDefault()
    setOpen(true)
  }
  return (
    <>
      <a aria-haspopup="dialog" className={className} href={href} onClick={click} rel="noopener">{children}</a>
      {open && createPortal(<Browser onClose={() => setOpen(false)} project={project} />, document.body)}
    </>
  )
}
