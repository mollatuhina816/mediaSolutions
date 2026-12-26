'use client'

import React, { useState } from 'react'

export const ReviewLinkCopy = ({ title, url }: { title: string; url: string }) => {
  const [message, setMessage] = useState('Copy')
  const copy = async () => {
    const copied = await navigator.clipboard.writeText(url).then(() => true, () => false)
    setMessage(copied ? 'Copied' : 'Could not copy')
    setTimeout(() => setMessage('Copy'), 2000)
  }
  return (
    <span className="review-link-cell">
      <a href={url} rel="noreferrer" target="_blank" title={url}>{url.replace(/^https?:\/\//, '')}</a>
      <button aria-label={`Copy the review link for ${title}`} onClick={copy} type="button">{message}</button>
      <span aria-live="polite" className="sr-only">{message === 'Copy' ? '' : message}</span>
    </span>
  )
}
