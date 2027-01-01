import { compileMDX } from 'next-mdx-remote/rsc'
import { RecentWriting } from './components/post-list'
import { RecentProjects } from './components/recent-projects'
import { VortexStreet } from './components/vortex-street'
import { getPage } from '@/lib/utils'

export default async function Home() {
  const { content } = await compileMDX({
    source: getPage('home'),
    components: { RecentProjects, RecentWriting, VortexStreet },
  })

  return <main className="page home">{content}</main>
}
