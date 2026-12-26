'use client'

import React, { useState } from 'react'

type Item = { group: string; key: number | string; node: React.ReactNode; text?: string }

/** Filters items that the server already rendered. Buttons appear only when there is a choice. */
export const Filter = ({
  className, empty, groups, items, noun, search,
}: {
  className?: string
  empty: string
  groups: { label: string; value: string }[]
  items: Item[]
  noun: string
  search?: string
}) => {
  const [group, setGroup] = useState('')
  const [query, setQuery] = useState('')
  const words = query.toLowerCase().split(/\s+/).filter(Boolean)
  const shown = items.filter(
    (i) => (!group || i.group === group) && words.every((w) => (i.text ?? '').toLowerCase().includes(w)),
  )
  const present = groups.filter((g) => items.some((i) => i.group === g.value))

  return (
    <>
      {(present.length > 1 || search) && (
        <div className="mb-10 flex flex-wrap items-end justify-between gap-6">
          {present.length > 1 && (
            <div aria-label={`Filter ${noun}`} className="flex flex-wrap gap-2.5" role="group">
              {[{ label: 'All', value: '' }, ...present].map((g) => (
                <button aria-pressed={group === g.value} className="chip" key={g.value} onClick={() => setGroup(g.value)} type="button">
                  {g.label}
                </button>
              ))}
            </div>
          )}
          {search && (
            <label className="w-full font-semibold sm:w-72">
              {search}
              <input className="field mt-1.5 font-normal" onChange={(e) => setQuery(e.target.value)} type="search" value={query} />
            </label>
          )}
        </div>
      )}
      <p aria-live="polite" className="sr-only">{`${shown.length} ${noun}`}</p>
      {shown.length ? (
        <div className={className}>{shown.map((i) => <React.Fragment key={i.key}>{i.node}</React.Fragment>)}</div>
      ) : (
        <p className="lead">{empty}</p>
      )}
    </>
  )
}
