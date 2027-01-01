import { Fragment, ReactNode } from 'react'
import type { PhrasingContent } from 'mdast'
import { parseInline } from '@/lib/resume'

function render(nodes: PhrasingContent[]): ReactNode {
  return nodes.map((node, i) => {
    switch (node.type) {
      case 'text': return <Fragment key={i}>{node.value}</Fragment>
      case 'strong': return <strong key={i}>{render(node.children)}</strong>
      case 'emphasis': return <em key={i}>{render(node.children)}</em>
      case 'link': return <a key={i} href={node.url}>{render(node.children)}</a>
      default: throw new Error(`Unsupported Markdown in resume.yaml: ${node.type}`)
    }
  })
}

// A text of content/resume.yaml, on the web. The PDF has its own version
export function Inline({ text }: { text: string }) {
  return <>{render(parseInline(text))}</>
}
