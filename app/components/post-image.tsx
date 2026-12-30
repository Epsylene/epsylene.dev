import Image from 'next/image'
import { ReactNode } from 'react'
import { getTextContent } from '@/lib/utils'

export function PostImage({ src, caption, scale = 1 }: { src: string; caption?: ReactNode; scale?: number }) {
  return (
    <figure>
      <Image
        src={src}
        alt={getTextContent(caption)}
        width={800}
        height={600}
        unoptimized={src.endsWith('.gif')}
        style={{ width: `${scale * 100}%`, height: 'auto' }}
      />
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  )
}
