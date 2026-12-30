import fs from 'fs'
import path from 'path'
import matter from 'gray-matter'

const CONTENT = path.join(process.cwd(), 'content')
const POSTS = path.join(CONTENT, 'posts')

export interface Post {
  slug: string
  title: string
  date: Date
  lang: 'en' | 'fr'
  topic?: string
  draft: boolean
  source: string
}

// Source of a standalone page, without its frontmatter
export function getPage(name: string): string {
  return matter(fs.readFileSync(path.join(CONTENT, `${name}.mdx`), 'utf-8')).content
}

export function getPost(slug: string): Post {
  const { data, content } = matter(fs.readFileSync(path.join(POSTS, `${slug}.mdx`), 'utf-8'))
  return {
    slug,
    title: data.title,
    date: new Date(data.date),
    lang: data.lang ?? 'en',
    topic: data.topic,
    draft: data.draft === true,
    source: content,
  }
}

// Published articles, newest first. Drafts are left out everywhere, so
// they get neither a link nor a page
export function getPosts(): Post[] {
  if (!fs.existsSync(POSTS)) return []
  return fs.readdirSync(POSTS)
    .filter(file => file.endsWith('.mdx'))
    .map(file => getPost(file.replace(/\.mdx$/, '')))
    .filter(post => !post.draft)
    .sort((a, b) => b.date.getTime() - a.date.getTime())
}

export function formatDate(date: Date, lang = 'en') {
  return date.toLocaleDateString(lang === 'fr' ? 'fr-FR' : 'en-GB', {
    day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC',
  })
}

export function slugify(str: string) {
  return str
    .toString()
    .toLowerCase()
    .trim() // Remove whitespace from both ends of a string
    .normalize('NFD') // Normalize (remove accents)
    .replace(/\s+/g, '-') // Replace spaces with -
    .replace(/&/g, '-and-') // Replace & with 'and'
    .replace(/[^\w\-]+/g, '') // Remove all non-word characters except for -
    .replace(/\-\-+/g, '-') // Replace multiple - with single -
}

export function getTextContent(node: React.ReactNode): string {
  if (typeof node === 'string') return node
  if (typeof node === 'number') return node.toString()
  if (Array.isArray(node)) return node.map(getTextContent).join('')
  if (node && typeof node === 'object' && 'props' in node) {
    return getTextContent((node as React.ReactElement<{ children?: React.ReactNode }>).props.children)
  }

  return ''
}
