'use client'

export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <div className="wrap band">
      <h1 className="max-w-[16ch]">This page did not load</h1>
      <p className="lead mt-6">Something went wrong on our side. Please try again.</p>
      <button className="btn btn-main mt-8" onClick={reset} type="button">Try again</button>
    </div>
  )
}
