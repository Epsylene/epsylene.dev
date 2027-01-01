import type { Metadata } from 'next'
import Image from 'next/image'
import { Entry } from '@/app/components/entry'
import { Inline } from '@/app/components/inline'
import { getProjects } from '@/lib/resume'

export const metadata: Metadata = {
  title: 'Projects',
  description: 'Rendering, emulators, systems, and a collection of words',
}

export default function Projects() {
  return (
    <main className="page projects">
      <h1>Projects</h1>
      {getProjects().map(({ title, date, link, image, description }) => (
        <Entry
          key={title}
          title={title}
          date={String(date)}
          href={link}
          aside={<Image src={image} alt="" width={448} height={336} />}
        >
          <p><Inline text={description} /></p>
        </Entry>
      ))}
    </main>
  )
}
