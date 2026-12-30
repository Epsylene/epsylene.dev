import type { Metadata } from 'next'
import fs from 'fs'
import path from 'path'
import { notFound } from 'next/navigation'
import { compileMDX } from 'next-mdx-remote/rsc'
import remarkGfm from 'remark-gfm'
import rehypeCitation from 'rehype-citation'

import { headings } from '@/app/components/headings'
import { PostImage } from '@/app/components/post-image'
import { formatDate, getPost, getPosts } from '@/lib/utils'
import rehypeFootnoteBacklinks from '@/lib/rehype-footnote-backlinks'
import rehypeFootnoteHeading from '@/lib/rehype-footnote-heading'
import rehypeLinkifyBibliography from '@/lib/rehype-linkify-bibliography'
import rehypeMarginNotes from '@/lib/rehype-margin-notes'
import rehypeMoveBibliography from '@/lib/rehype-move-bibliography'
import rehypeToc, { TocItem } from '@/lib/rehype-toc'
import rehypeTransformIds from '@/lib/rehype-transform-ids'

const LABELS = {
  en: { contents: 'Contents', notes: 'Notes', bibliography: 'Bibliography' },
  fr: { contents: 'Sommaire', notes: 'Notes', bibliography: 'Bibliographie' },
}

type Params = { params: Promise<{ slug: string }> }

export const dynamicParams = false

export function generateStaticParams() {
  return getPosts().map(({ slug }) => ({ slug }))
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { title, draft } = getPost((await params).slug)
  return draft ? {} : { title }
}

export default async function Article({ params }: Params) {
  const { slug } = await params
  const post = getPost(slug)
  if (post.draft) notFound()
  const labels = LABELS[post.lang] ?? LABELS.en

  // An article cites from its own refs.bib, if it has one
  const bibliography = `/public/assets/${slug}/refs.bib`
  const citation = fs.existsSync(path.join(process.cwd(), bibliography))
    ? { bibliography, linkCitations: true }
    : {}

  const toc: TocItem[] = []

  const { content } = await compileMDX({
    source: post.source,
    components: { ...headings, PostImage },
    options: {
      // Articles are our own files, and their images take JSX props
      blockJS: false,
      mdxOptions: {
        remarkPlugins: [remarkGfm],
        rehypePlugins: [
          [rehypeCitation, citation],
          rehypeTransformIds,
          rehypeMarginNotes,
          [rehypeFootnoteHeading, labels.notes],
          rehypeFootnoteBacklinks,
          rehypeLinkifyBibliography,
          [rehypeMoveBibliography, labels.bibliography],
          [rehypeToc, toc],
        ],
      },
    },
  })

  return (
    <main className="page" lang={post.lang}>
      <header className="article-header">
        <h1>{post.title}</h1>
        <p className="subtitle">
          <time dateTime={post.date.toISOString()}>{formatDate(post.date, post.lang)}</time>
        </p>
        {toc.length > 2 && (
          <nav className="toc" aria-label={labels.contents}>
            <ol>
              {toc.filter(item => item.depth === 2).map(item => (
                <li key={item.id}><a href={`#${item.id}`}>{item.text}</a></li>
              ))}
            </ol>
          </nav>
        )}
      </header>
      <article className="prose-text">{content}</article>
    </main>
  )
}
