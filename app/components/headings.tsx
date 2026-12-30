import { ReactNode } from 'react'
import { slugify, getTextContent } from '@/lib/utils'

export default function createHeading(level: 2 | 3 | 4) {
  const Tag = `h${level}` as const

  const Heading = ({ children }: { children?: ReactNode }) => {
    const slug = slugify(getTextContent(children))
    return (
      <Tag id={slug}>
        <a href={`#${slug}`} className="heading-link">{children}</a>
      </Tag>
    )
  }

  Heading.displayName = `Heading${level}`
  return Heading
}

export const headings = {
  h2: createHeading(2),
  h3: createHeading(3),
  h4: createHeading(4),
}
