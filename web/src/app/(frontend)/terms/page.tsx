import { getSettings } from '@/site/content'
import { pageMeta } from '@/site/seo'
import { PageIntro } from '@/site/ui'

export const metadata = pageMeta({ title: 'Terms of use', description: 'The terms for using the Aspiring Media Solutions website.', path: '/terms' })

export default async function Terms() {
  const s = await getSettings()
  return (
    <>
      <PageIntro lead="These terms cover the use of this website. Each project has its own written agreement." title="Terms of use" />
      <div className="wrap pb-28"><div className="prose max-w-[68ch]">
        <h2>Information on this website</h2>
        <p>We try to keep everything here correct and current, but details can change. Nothing on this website is a fixed offer or a guarantee of results.</p>
        <h2>Enquiries and quotes</h2>
        <p>Sending an enquiry does not commit you or us to anything. Work begins only after we both agree the scope, price and dates in writing.</p>
        <h2>Studio bookings</h2>
        <p>A date is held once we confirm it. If you need to move it, tell us at least 24 hours before, and we will do so at no charge.</p>
        <h2>Ownership</h2>
        <p>The text, designs and videos on this website belong to Aspiring Media Solutions or to the clients they were made for. Please ask before you reuse them.</p>
        <h2>Links to other websites</h2>
        <p>We link to other websites where it helps. We do not control them and are not responsible for what they publish.</p>
        <h2>Law</h2>
        <p>These terms follow the laws of India, and the courts of Kolkata have jurisdiction.</p>
        <h2>Questions</h2>
        <p>{s.email ? <>Write to <a href={`mailto:${s.email}`}>{s.email}</a>.</> : 'Use the contact page.'}</p>
      </div></div>
    </>
  )
}
