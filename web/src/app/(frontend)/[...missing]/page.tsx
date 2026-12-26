import { notFound } from 'next/navigation'

/** Sends unknown addresses to the site's own "not found" page. */
export default function Missing() {
  notFound()
}
