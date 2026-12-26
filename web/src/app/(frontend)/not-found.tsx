import Link from 'next/link'

import { PageIntro } from '@/site/ui'

export default function NotFound() {
  return (
    <PageIntro lead="It may have moved, or the address may have a typing mistake." title="We cannot find that page">
      <div className="mt-9 flex flex-wrap gap-4">
        <Link className="btn btn-main" href="/">Go to the homepage</Link>
        <Link className="btn btn-line" href="/portfolio">See our work</Link>
      </div>
    </PageIntro>
  )
}
