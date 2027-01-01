import type { Metadata } from 'next'
import path from 'path'
import fs from 'fs'

import { compileMDX } from 'next-mdx-remote/rsc'
import { Word } from './components/word'
import { WordsContent } from './components/words-content'
import remarkGfm from 'remark-gfm'
import matter from 'gray-matter'

export const metadata: Metadata = {
  title: 'Words',
  description: 'List of words',
}

export default async function WordsPage() {
  const filePath = path.join(process.cwd(), 'content', 'words.mdx')
  const file = fs.readFileSync(filePath, 'utf-8')

  // Parse frontmatter
  const { content: source } = matter(file)

  const { content } = await compileMDX({
    source,
    components: {
      Word
    },
    options: {
      mdxOptions: {
        remarkPlugins: [
          remarkGfm,
        ],
      }
    }
  })

  return (
    <main className="page wide">
      <h1>Words</h1>
      <WordsContent content={content} />
    </main>
  )
}