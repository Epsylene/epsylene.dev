import { Entry } from './entry'
import { Inline } from './inline'
import { getProjects } from '@/lib/resume'

export function RecentProjects() {
  return getProjects().slice(0, 3).map(({ title, date, stack, link, description }) => (
    <Entry key={title} title={title} href={link} aside={`${date} · ${stack}`}>
      <p><Inline text={description} /></p>
    </Entry>
  ))
}
