import type { Metadata } from 'next'
import Link from 'next/link'
import { Entry } from '@/app/components/entry'
import { headings } from '@/app/components/headings'
import { Inline } from '@/app/components/inline'
import { getResume, getResumeProjects, Position } from '@/lib/resume'

const { h2: H2 } = headings

export function generateMetadata(): Metadata {
  const { name, headline } = getResume()
  return { title: 'About', description: `${name}, ${headline}: résumé` }
}

function Positions({ positions }: { positions: Position[] }) {
  return positions.map(({ title, org, dates, description }) => (
    <Entry key={title + dates} aside={dates} title={title} org={org}>
      <p><Inline text={description} /></p>
    </Entry>
  ))
}

export default function About() {
  const resume = getResume()

  return (
    <main className="page">
      <h1>{resume.name}</h1>
      <p className="subtitle">
        {resume.headline} in {resume.location}.
        <br />
        <a href={`mailto:${resume.email}`}>{resume.email}</a>{' · '}
        <a href={resume.github}>GitHub</a>{' · '}
        <a href="/resume.pdf">résumé as PDF</a>
      </p>

      <H2>Summary</H2>
      <p><Inline text={resume.summary} /></p>

      <H2>Skills</H2>
      <ul>
        {resume.skills.map(({ name, items }) => (
          <li key={name}><strong>{name}:</strong> {items}</li>
        ))}
      </ul>

      <H2>Experience</H2>
      <Positions positions={resume.experience} />

      <H2>Projects</H2>
      {getResumeProjects().map(({ title, link, resume }) => (
        <Entry key={title} aside={resume.stack} title={title} href={link}>
          <p><Inline text={resume.text} /></p>
        </Entry>
      ))}
      <p>More on the <Link href="/projects">projects page</Link>.</p>

      <H2>Education</H2>
      <Positions positions={resume.education} />

      <H2>Languages</H2>
      <p><Inline text={resume.languages} /></p>
    </main>
  )
}
