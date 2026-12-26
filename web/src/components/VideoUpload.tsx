'use client'

import { FieldLabel, useField, useFormFields } from '@payloadcms/ui'
import type { TextFieldClientComponent } from 'payload'
import React, { useRef, useState } from 'react'
import * as tus from 'tus-js-client'

type Ticket = { expires: number; libraryId: string; signature: string; videoId: string }

export const VideoUpload: TextFieldClientComponent = ({ field, path }) => {
  const { errorMessage, setValue, showError, value } = useField<string>({ path })
  const title = useFormFields(([fields]) => fields.title?.value as string | undefined)
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  const input = useRef<HTMLInputElement>(null)

  const fail = (text: string) => {
    setMessage(text)
    setBusy(false)
    if (input.current) input.current.value = ''
  }

  const upload = async (file: File) => {
    setBusy(true)
    setMessage('Preparing the upload…')
    let ticket: Ticket
    try {
      const response = await fetch('/api/videos/upload-ticket', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: title || file.name }),
      })
      const data = await response.json()
      if (!response.ok) return fail(data.error ?? 'The upload could not start.')
      ticket = data
    } catch {
      return fail('The upload could not start. Check your connection and try again.')
    }

    new tus.Upload(file, {
      endpoint: 'https://video.bunnycdn.com/tusupload',
      retryDelays: [0, 3000, 5000, 10000, 20000, 60000],
      headers: {
        AuthorizationSignature: ticket.signature,
        AuthorizationExpire: String(ticket.expires),
        VideoId: ticket.videoId,
        LibraryId: ticket.libraryId,
      },
      metadata: { filetype: file.type, title: title || file.name },
      onError: () => fail('The upload stopped. Choose the file again to retry.'),
      onProgress: (sent, total) => setMessage(`Uploading: ${Math.floor((sent / total) * 100)}%`),
      onSuccess: () => {
        setValue(ticket.videoId)
        setBusy(false)
        setMessage('Uploaded. Save to keep it. Bunny now prepares the video for playback.')
      },
    }).start()
  }

  return (
    <div className="field-type text">
      <FieldLabel htmlFor="video-file" label={field.label} path={path} required={field.required} />
      <input
        accept="video/*"
        disabled={busy}
        id="video-file"
        onChange={(event) => {
          const file = event.target.files?.[0]
          if (file) void upload(file)
        }}
        ref={input}
        type="file"
      />
      <p aria-live="polite">{message || (value ? `Bunny video: ${value}` : 'No video yet.')}</p>
      {showError && <p role="alert">{errorMessage}</p>}
    </div>
  )
}
