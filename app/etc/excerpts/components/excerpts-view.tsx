'use client'

import { Children, ReactNode, isValidElement, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { SearchInput } from '@/app/components/search-input'
import { Excerpt, ExcerptProps } from './excerpt'

interface ExcerptData extends Omit<ExcerptProps, 'children'> {
  body: ReactNode
  length: number
  search: string
}

function textOf(node: ReactNode): string {
  if (typeof node === 'string') return node
  if (typeof node === 'number') return String(node)
  if (Array.isArray(node)) return node.map(textOf).join('')
  if (isValidElement(node)) {
    if (node.type === 'br') return ' '
    return textOf((node.props as { children?: ReactNode }).children)
  }
  return ''
}

// Lowercase, unaccented, single-spaced: the form both the haystack
// and the query are compared in
function normalize(str: string): string {
  return str
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{M}+/gu, '')
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim()
}

const EXCERPT_KEYS = ['author', 'source', 'year', 'kind', 'lang'] as const

// Walk the compiled MDX tree and pull out the <Excerpt> elements,
// descending through fragments and wrappers along the way
function collect(node: ReactNode, out: ExcerptData[] = []): ExcerptData[] {
  Children.forEach(node, child => {
    if (!isValidElement(child)) return
    const props = child.props as ExcerptProps
    const isExcerpt = child.type === Excerpt || EXCERPT_KEYS.some(key => key in props)
    if (isExcerpt) {
      const { children: body, ...meta } = props
      const text = textOf(body)
      out.push({
        ...meta,
        body,
        length: text.length,
        search: normalize([meta.author, meta.source, meta.year, text].filter(Boolean).join(' ')),
      })
    } else {
      collect(props.children, out)
    }
  })
  return out
}

// The shorter the excerpt, the larger it is set
function sizeClass(length: number): string {
  if (length < 90) return 'text-2xl md:text-3xl leading-normal'
  if (length < 260) return 'text-xl md:text-2xl leading-normal'
  if (length < 600) return 'text-lg md:text-xl leading-relaxed'
  return 'text-base md:text-lg leading-relaxed'
}

const TILTS = ['-rotate-[0.6deg]', 'rotate-[0.4deg]', '-rotate-[0.3deg]', 'rotate-[0.5deg]']

function Attribution({ item, className }: { item: ExcerptData; className?: string }) {
  const { author, source, year } = item
  if (!author && !source && !year) return null

  return (
    <div className={`text-[#a8a095] ${className ?? ''}`}>
      {'— '}
      {author && <span className="text-foreground">{author}</span>}
      {source && <>{author && ', '}<i>{source}</i></>}
      {year && ((author || source) ? ` (${year})` : year)}
    </div>
  )
}

function Tags({ item }: { item: ExcerptData }) {
  const tags = [item.kind === 'verse' ? 'verse' : null, item.lang ?? null].filter(Boolean)
  if (tags.length === 0) return null
  return <span>{tags.map(tag => ` · ${tag}`)}</span>
}

export function ExcerptsView({ content }: { content: ReactNode }) {
  const items = useMemo(() => collect(content), [content])
  const [current, setCurrent] = useState<number | null>(null)
  const [showIndex, setShowIndex] = useState(false)
  const [cols, setCols] = useState(1)
  const [query, setQuery] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)

  // Excerpts matching every term of the query, in index order, each
  // paired with its place in the full collection
  const shown = useMemo(() => {
    const all = items.map((item, index) => ({ item, index }))
    const terms = normalize(query).split(' ').filter(Boolean)
    if (terms.length === 0) return all
    return all.filter(({ item }) => terms.every(term => item.search.includes(term)))
  }, [items, query])

  const setSearch = useCallback((value: string) => {
    if (inputRef.current) inputRef.current.value = value
    setQuery(value)
  }, [])

  // Track the responsive column count of the index wall, so the slips
  // can be dealt out in reading order (left to right, then down)
  useEffect(() => {
    const lg = window.matchMedia('(min-width: 1024px)')
    const sm = window.matchMedia('(min-width: 640px)')
    const update = () => setCols(lg.matches ? 3 : sm.matches ? 2 : 1)
    update()
    lg.addEventListener('change', update)
    sm.addEventListener('change', update)
    return () => {
      lg.removeEventListener('change', update)
      sm.removeEventListener('change', update)
    }
  }, [])

  const select = useCallback((i: number) => {
    setCurrent(i)
    setShowIndex(false)
    window.history.replaceState(null, '', `#${i + 1}`)
  }, [])

  const openIndex = useCallback(() => {
    setShowIndex(true)
    window.history.replaceState(null, '', '#index')
  }, [])

  const closeIndex = useCallback(() => {
    setShowIndex(false)
    if (current !== null) {
      window.history.replaceState(null, '', `#${current + 1}`)
    }
  }, [current])

  const draw = useCallback(() => {
    if (items.length === 0) return
    let next = Math.floor(Math.random() * items.length)
    while (items.length > 1 && next === current) {
      next = Math.floor(Math.random() * items.length)
    }
    select(next)
  }, [items.length, current, select])

  const step = useCallback((delta: number) => {
    if (items.length === 0) return
    select((((current ?? 0) + delta) % items.length + items.length) % items.length)
  }, [items.length, current, select])

  // On mount, honor a #n or #index deep link, otherwise draw at random
  useEffect(() => {
    if (items.length === 0) return
    const hash = window.location.hash.slice(1)
    const n = parseInt(hash, 10)
    if (!Number.isNaN(n) && n >= 1 && n <= items.length) {
      setCurrent(n - 1)
    } else {
      if (hash === 'index') setShowIndex(true)
      setCurrent(Math.floor(Math.random() * items.length))
    }
  }, [items.length])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return

      // In the index, the search box owns the keyboard: typing anywhere
      // funnels into it, so only Escape and Enter act on the wall
      if (showIndex) {
        if (e.key === 'Escape') {
          if (query) {
            setSearch('')
            inputRef.current?.blur()
          } else {
            closeIndex()
          }
          return
        }
        if (e.key === 'Enter') {
          if (shown.length > 0) select(shown[0].index)
          return
        }
        if (e.target === inputRef.current) return
        if (/^[a-z0-9]$/i.test(e.key)) {
          e.preventDefault()
          inputRef.current?.focus()
          setSearch((inputRef.current?.value ?? '') + e.key)
        } else if (e.key === 'Backspace') {
          e.preventDefault()
          inputRef.current?.focus()
          setSearch((inputRef.current?.value ?? '').slice(0, -1))
        }
        return
      }

      if (e.key === ' ') {
        e.preventDefault()
        draw()
      } else if (e.key === 'ArrowRight') {
        step(1)
      } else if (e.key === 'ArrowLeft') {
        step(-1)
      } else if (e.key === 'i') {
        openIndex()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [draw, step, showIndex, openIndex, closeIndex, query, shown, select, setSearch])

  const item = current !== null ? items[current] : null

  if (showIndex) {
    return (
      <div className="flex-1 py-10">
        <div className="flex flex-wrap items-baseline gap-x-6 gap-y-3 mb-8">
          <SearchInput
            ref={inputRef}
            defaultValue={query}
            onSearchChange={setQuery}
            placeholder="author, source, text"
            className="order-3 basis-full sm:order-1 sm:basis-auto"
          />
          <span className="order-1 sm:order-2 sm:ml-auto text-sm tracking-widest text-[#a8a095] shrink-0">
            {query ? `${shown.length}/${items.length}` : `index — ${items.length} excerpts`}
          </span>
          <button
            onClick={e => { e.currentTarget.blur(); closeIndex() }}
            className="order-2 sm:order-3 ml-auto sm:ml-0 text-[#a8a095] hover:text-[#ff2957] text-sm shrink-0"
          >
            [ back ]
          </button>
        </div>
        {shown.length === 0 ? (
          <p className="text-sm text-[#a8a095]/60">nothing matches.</p>
        ) : (
          <div className="flex gap-4">
            {Array.from({ length: cols }, (_, c) => (
              <div key={c} className="flex-1 min-w-0">
                {shown.map(({ item: it, index: i }, pos) => pos % cols === c && (
                  <button
                    key={i}
                    onClick={() => select(i)}
                    style={{ animationDelay: `${Math.min(pos * 35, 600)}ms` }}
                    className={`block w-full text-left mb-4 p-4 border transition-all duration-150 bg-[color-mix(in_srgb,var(--foreground)_4%,transparent)] hover:border-[#ff2957] hover:-translate-y-0.5 hover:rotate-0 animate-[excerpt-in_0.4s_ease-out_both] ${TILTS[i % TILTS.length]} ${i === current ? 'border-[#ff2957]/70' : 'border-[#a8a095]/25'}`}
                  >
                    <div className="text-xs text-[#a8a095] mb-2">
                      n° <span className="text-[#ff2957]">{i + 1}</span>
                      <Tags item={it} />
                    </div>
                    <div className={`text-sm line-clamp-5 [&_p]:mb-2 [&_p:last-child]:mb-0 ${it.kind === 'verse' ? 'italic' : ''}`}>
                      {it.body}
                    </div>
                    <Attribution item={it} className="mt-3 text-xs text-right" />
                  </button>
                ))}
              </div>
            ))}
          </div>
        )}
        <p className="mt-8 text-center text-xs text-[#a8a095]/60 portrait:hidden">
          type — search · enter — open the first match · esc — clear, then back
        </p>
      </div>
    )
  }

  return (
    <div className="flex-1 flex flex-col">
      <div className="flex-1 flex flex-col justify-center py-14">
        {item && (
          <figure
            key={current}
            className={`mx-auto animate-[excerpt-in_0.5s_ease-out_both] ${item.kind === 'verse' ? 'w-fit max-w-[65ch]' : 'w-full max-w-[65ch]'}`}
          >
            <div className="text-xs tracking-widest text-[#a8a095] mb-7">
              n° <span className="text-[#ff2957]">{current! + 1}</span>/{items.length}
              <Tags item={item} />
            </div>
            <blockquote className={`${sizeClass(item.length)} [&_p]:mb-5 [&_p:last-child]:mb-0 ${item.kind === 'verse' ? 'italic' : ''}`}>
              {item.body}
            </blockquote>
            <Attribution item={item} className="mt-8 text-right text-base" />
          </figure>
        )}
      </div>
      <div className="flex items-center justify-center gap-6 pb-3">
        <button
          onClick={e => { e.currentTarget.blur(); step(-1) }}
          aria-label="previous excerpt"
          className="text-[#a8a095] hover:text-[#ff2957] text-2xl leading-none"
        >
          ‹
        </button>
        <button
          onClick={e => { e.currentTarget.blur(); draw() }}
          className="text-[#a8a095] hover:text-[#ff2957]"
        >
          [ draw ]
        </button>
        <button
          onClick={e => { e.currentTarget.blur(); openIndex() }}
          className="text-[#a8a095] hover:text-[#ff2957]"
        >
          [ index ]
        </button>
        <button
          onClick={e => { e.currentTarget.blur(); step(1) }}
          aria-label="next excerpt"
          className="text-[#a8a095] hover:text-[#ff2957] text-2xl leading-none"
        >
          ›
        </button>
      </div>
      <p className="text-center text-xs text-[#a8a095]/60 pb-4 portrait:hidden">
        space — draw · ← → — browse · i — index
      </p>
    </div>
  )
}
