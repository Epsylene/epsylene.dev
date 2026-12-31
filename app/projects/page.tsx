import type { Metadata } from 'next'
import Image from 'next/image'
import { ReactNode } from 'react'
import { compileMDX } from 'next-mdx-remote/rsc'
import { Entry } from '@/app/components/entry'
import { headings } from '@/app/components/headings'
import { getPage } from '@/lib/utils'

export const metadata: Metadata = {
  title: 'Projects',
  description: 'Programming projects: rendering, emulators, systems',
}

function Project({ title, date, link, image, children }: {
  title: string
  date?: string
  link?: string
  image: string
  children: ReactNode
}) {
  return (
    <Entry
      title={title}
      date={date}
      href={link}
      aside={<Image src={image} alt="" width={448} height={336} />}
    >
      {children}
    </Entry>
  )
}

export default async function Projects() {
  const { content } = await compileMDX({
    source: getPage('projects'),
    components: { ...headings, Project },
  })

  return (
    <main className="page projects">
      <h1>Projects</h1>
      {content}
    </main>
  )
}
