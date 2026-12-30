import type { Metadata } from 'next'
import { PostList } from '@/app/components/post-list'
import { getPosts } from '@/lib/utils'

export const metadata: Metadata = {
  title: 'Writing',
  description: 'Articles on history, programming and language',
}

export default function Writing() {
  return (
    <main className="page">
      <h1>Writing</h1>
      {getPosts().length > 0
        ? <PostList />
        : <p>Nothing here yet.</p>}
    </main>
  )
}
