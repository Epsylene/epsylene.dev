import { compileMDX } from 'next-mdx-remote/rsc'
import { Entry } from './components/entry'
import { RecentWriting } from './components/post-list'
import { getPage } from '@/lib/utils'

export default async function Home() {
  const { content } = await compileMDX({
    source: getPage('home'),
    components: { Entry, RecentWriting },
  })

  return <main className="page home">{content}</main>
}
