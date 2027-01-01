import type { Metadata } from 'next'
import path from 'path'
import fs from 'fs'

import { compileMDX } from 'next-mdx-remote/rsc'
import matter from 'gray-matter'
import { Excerpt } from './components/excerpt'
import { ExcerptsView } from './components/excerpts-view'

export const metadata: Metadata = {
  title: 'Excerpts',
  description: 'A commonplace book of quotes and passages',
}

export default async function ExcerptsPage() {
  const filePath = path.join(process.cwd(), 'content', 'excerpts.mdx')
  const file = fs.readFileSync(filePath, 'utf-8')

  // Parse frontmatter
  const { content: source } = matter(file)

  const { content } = await compileMDX({
    source,
    components: {
      Excerpt
    },
  })

  return (
    <main className="page wide fill">
      <h1>Excerpts</h1>
      <ExcerptsView content={content} />
    </main>
  )
}
