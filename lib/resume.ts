import fs from 'fs'
import path from 'path'
import yaml from 'js-yaml'
import { fromMarkdown } from 'mdast-util-from-markdown'
import type { PhrasingContent } from 'mdast'

export interface Position {
  title: string
  org: string
  orgLink?: string
  dates: string
  description: string
}

export interface Project {
  title: string
  date: number
  stack: string
  link: string
  image: string
  description: string
  // Left out of every list; its page, if on this site, can still be visited
  hidden?: boolean
  // Shorter text, only for the projects shown on the résumé
  resume?: string
}

export interface Resume {
  name: string
  headline: string
  location: string
  email: string
  github: string
  website: string
  summary: string
  skills: { name: string, items: string }[]
  experience: Position[]
  education: Position[]
  languages: string
}

function load() {
  const file = path.join(process.cwd(), 'content', 'resume.yaml')
  return yaml.load(fs.readFileSync(file, 'utf-8')) as Resume & { projects: Project[] }
}

// Everything but the projects, which come from getProjects()
export function getResume(): Resume {
  return load()
}

// Newest first, then by title
export function getProjects(): Project[] {
  return load().projects.filter(project => !project.hidden).sort((a, b) =>
    b.date - a.date || a.title.localeCompare(b.title, 'en')
  )
}

// The ones shown on the résumé
export function getResumeProjects(): Project[] {
  return getProjects().filter(project => project.resume)
}

// The texts are a single paragraph each: only what is inside matters
export function parseInline(text: string): PhrasingContent[] {
  return fromMarkdown(text).children.flatMap(node =>
    node.type === 'paragraph' ? node.children : []
  )
}
