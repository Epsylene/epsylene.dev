import { Entry } from './entry'
import { formatDate, getPosts } from '@/lib/utils'

export function PostList({ limit }: { limit?: number }) {
  return (
    <>
      {getPosts().slice(0, limit).map(post => (
        <Entry
          key={post.slug}
          title={post.title}
          href={`/writing/${post.slug}`}
          lang={post.lang}
          aside={
            <>
              <time dateTime={post.date.toISOString()}>{formatDate(post.date)}</time>
              {post.topic && <><br />{post.topic}{post.lang === 'fr' && ', in French'}</>}
            </>
          }
        />
      ))}
    </>
  )
}

// The home page section, absent as long as nothing is published
export function RecentWriting() {
  if (getPosts().length === 0) return null
  return (
    <>
      <h2>Writing</h2>
      <PostList limit={5} />
    </>
  )
}
