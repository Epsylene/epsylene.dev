import type { Metadata } from 'next'
import { Entry } from '@/app/components/entry'
import { getPage } from '@/lib/utils'

export const metadata: Metadata = {
  title: 'Reading',
  description: 'Words and their etymologies, quotes and passages',
}

function count(page: string, tag: string) {
  return getPage(page).split(`<${tag} `).length - 1
}

export default function Reading() {
  return (
    <main className="page">
      <h1>Reading</h1>
      <Entry title="Excerpts" href="/reading/excerpts" aside={`${count('excerpts', 'Excerpt')} passages`}>
        <p>A book of quotes and passages.</p>
      </Entry>
      <Entry title="Words" href="/reading/words" aside={`${count('words', 'Word')} words`}>
        <p>Words and their etymologies, in French.</p>
      </Entry>
    </main>
  )
}
