import { asMedia, getSettings, getTeam } from '@/site/content'
import { pageMeta } from '@/site/seo'
import { whatsappURL } from '@/site/SiteFooter'
import { CallToAction, Heading, PageIntro, Picture, Process } from '@/site/ui'

export const metadata = pageMeta({
  title: 'About us',
  description: 'Aspiring Media Solutions is a Kolkata team that builds websites and apps, runs ads, and films and edits video in its own studio.',
  path: '/about',
})

const VALUES = [
  { title: 'Say it plainly', text: 'Plans, prices and reports in words you can use. If something will not help you, we tell you.' },
  { title: 'Talk to the maker', text: 'You speak with the designer, editor or developer doing the work.' },
  { title: 'You own it', text: 'Your website, your files, your ad accounts and your data stay yours.' },
]

export default async function About() {
  const [settings, team] = await Promise.all([getSettings(), getTeam()])
  return (
    <>
      <PageIntro title="One team, so you explain it once" />
      <section className="wrap grid gap-x-16 gap-y-8 pb-24 lg:grid-cols-[1fr_1.4fr]">
        <h2 className="text-3xl!">Our story</h2>
        <div className="grid gap-5 text-xl leading-relaxed">
          <p>
            Growing a business online usually means juggling a web developer, an app company, a video editor and an ads person, and
            repeating the same brief to each of them.
          </p>
          <p>
            We started Aspiring Media Solutions to make that simpler. Our designers, developers, editors and marketers work
            together in Kolkata, next to a studio where we can film what your website and your ads need.
          </p>
          <p>We work with schools and coaching centres, clinics, shops, restaurants, manufacturers and new ventures.</p>
        </div>
      </section>
      <section className="band bg-mist">
        <div className="wrap">
          <Heading>What you can expect</Heading>
          <dl className="grid gap-10 md:grid-cols-3">
            {VALUES.map((v) => (
              <div className="border-t-2 border-gold pt-5" data-reveal key={v.title}>
                <dt className="text-2xl font-bold [font-stretch:118%]">{v.title}</dt>
                <dd className="mt-3 text-soft">{v.text}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>
      {team.length > 0 && (
        <section className="band">
          <div className="wrap">
            <Heading>The people you will work with</Heading>
            <ul className="grid grid-cols-2 gap-x-6 gap-y-12 lg:grid-cols-4">
              {team.map((member) => {
                const photo = asMedia(member.photo)
                return (
                  <li data-reveal key={member.id}>
                    {photo
                      ? <Picture className="aspect-[4/5] w-full rounded-2xl object-cover" media={photo} sizes="(min-width: 1024px) 23vw, 46vw" />
                      : <div className="aspect-[4/5] rounded-2xl bg-gold-soft" />}
                    <h3 className="mt-4">{member.name}</h3>
                    <p className="text-soft">{member.role}</p>
                    {member.bio && <p className="mt-2 text-base">{member.bio}</p>}
                    {member.linkedin && <a className="link mt-2 inline-block" href={member.linkedin} rel="noopener">LinkedIn</a>}
                  </li>
                )
              })}
            </ul>
          </div>
        </section>
      )}
      <Process />
      <CallToAction whatsapp={whatsappURL(settings.whatsapp)} />
    </>
  )
}
