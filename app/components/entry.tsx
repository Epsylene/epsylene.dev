import Link from 'next/link'
import { ReactNode } from 'react'

export interface EntryProps {
  title: string
  // Secondary information, set in the margin: a date, a count, an image
  aside?: ReactNode
  org?: string
  // Set in gray next to the title
  date?: string
  href?: string
  lang?: string
  children?: ReactNode
}

export function Entry({ aside, title, org, date, href, lang, children }: EntryProps) {
  return (
    <div className="entry">
      <div className="entry-body">
        <h3 lang={lang}>
          {href ? <Link href={href}>{title}</Link> : title}
          {org && <span className="entry-org">, {org}</span>}
          {date && <>{' '}<span className="entry-date">{date}</span></>}
        </h3>
        {children}
      </div>
      {aside && <div className="entry-aside">{aside}</div>}
    </div>
  )
}
