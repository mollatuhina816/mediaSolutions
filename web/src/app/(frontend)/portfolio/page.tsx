import { SERVICE_OPTIONS } from '@/content/serviceOptions'
import { getProjects, getSettings } from '@/site/content'
import { Filter } from '@/site/Filter'
import { pageMeta } from '@/site/seo'
import { whatsappURL } from '@/site/SiteFooter'
import { CallToAction, PageIntro, ProjectCard } from '@/site/ui'

export const metadata = pageMeta({
  title: 'Portfolio',
  description: 'Websites, apps, campaigns and films made by Aspiring Media Solutions, Kolkata.',
  path: '/portfolio',
})

export default async function Portfolio() {
  const [projects, settings] = await Promise.all([getProjects(), getSettings()])
  return (
    <>
      <PageIntro lead="Projects we have finished, and what each one was for." title="Work we can show you" />
      <div className="wrap pb-28">
        <Filter
          className="grid gap-x-8 gap-y-14 md:grid-cols-2"
          empty="New projects are on their way."
          groups={[...SERVICE_OPTIONS]}
          items={projects.map((p) => ({ group: p.service, key: p.id, node: <ProjectCard project={p} /> }))}
          noun="projects"
        />
      </div>
      <CallToAction whatsapp={whatsappURL(settings.whatsapp)} />
    </>
  )
}
