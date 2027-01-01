import type { Metadata } from 'next'
import { compileMDX } from 'next-mdx-remote/rsc'
import { Entry } from '@/app/components/entry'
import { headings } from '@/app/components/headings'
import { getPage } from '@/lib/utils'

export const metadata: Metadata = {
  title: 'About',
  description: 'Victor Rodriguez, HPC research engineer: résumé',
}

export default async function About() {
  const { content } = await compileMDX({
    source: getPage('resume'),
    components: { ...headings, Entry },
  })

  return (
    <main className="page">
      <h1>Victor Rodriguez</h1>
      <p className="subtitle">
        HPC research engineer in Paris, France.
        <br />
        <a href="mailto:v.rodriguez.radius@gmail.com">v.rodriguez.radius@gmail.com</a>{' · '}
        <a href="https://github.com/Epsylene">GitHub</a>{' · '}
        <a href="/resume.pdf">résumé as PDF</a>
      </p>
      {content}
    </main>
  )
}
