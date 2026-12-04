import { useEffect, useLayoutEffect, useState, type FormEvent } from 'react'
import { getPage, getPokemon } from '../api/pokeapi'
import type { Pokemon } from '../api/types'
import { Carregando, Feedback } from '../components/Feedback'
import { PokemonCard } from '../components/PokemonCard'
import { getListStore, patchListStore, type ListStatus } from '../lib/listStore'

type Status = Exclude<ListStatus, 'idle'>

export function PokemonListPage() {
  const cached = getListStore()
  const jaCarregou = cached.status !== 'idle'
  const [list, setList] = useState<Pokemon[]>(cached.list)
  const [results, setResults] = useState<Pokemon[] | null>(cached.results)
  const [status, setStatus] = useState<Status>(jaCarregou ? (cached.status as Status) : 'loading')
  const [hasMore, setHasMore] = useState(cached.hasMore)
  const [query, setQuery] = useState(cached.query)
  const [searching, setSearching] = useState(cached.searching)

  useLayoutEffect(() => {
    const y = getListStore().scrollY
    if (y > 0) window.scrollTo(0, y)
    return () => {
      patchListStore({ scrollY: window.scrollY })
    }
  }, [])

  useEffect(() => {
    patchListStore({ list, results, status, hasMore, query, searching })
  }, [list, results, status, hasMore, query, searching])

  async function loadPage(offset: number) {
    setStatus('loading')
    try {
      const page = await getPage(offset)
      setList((current) => (offset === 0 ? page.items : [...current, ...page.items]))
      setHasMore(page.hasMore)
      setStatus('ready')
    } catch {
      setStatus('error')
    }
  }

  useEffect(() => {
    if (jaCarregou) return
    let ignore = false
    getPage(0)
      .then((page) => {
        if (ignore) return
        setList(page.items)
        setHasMore(page.hasMore)
        setStatus('ready')
      })
      .catch(() => !ignore && setStatus('error'))
    return () => {
      ignore = true
    }
  }, [jaCarregou])

  async function runSearch(term: string) {
    setSearching(term)
    setResults([])
    setStatus('loading')
    try {
      const found = await getPokemon(term)
      setResults(found ? [found] : [])
      setStatus(found ? 'ready' : 'not-found')
    } catch {
      setStatus('error')
    }
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    const term = query.trim()
    if (term) runSearch(term)
  }

  function clearSearch() {
    setQuery('')
    setSearching('')
    setResults(null)
    if (list.length === 0) loadPage(0)
    else setStatus('ready')
  }

  function retry() {
    if (searching) runSearch(searching)
    else loadPage(list.length)
  }

  const pokemons = results ?? list

  return (
    <>
      <form role="search" onSubmit={handleSubmit} className="mx-auto mb-8 flex max-w-xl flex-col gap-2 sm:flex-row">
        <label htmlFor="search" className="sr-only">
          Buscar Pokémon por nome ou número
        </label>
        <input
          id="search"
          type="search"
          autoComplete="off"
          placeholder="Buscar por nome ou número (ex.: pikachu ou 25)"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          className="flex-1 rounded-xl border border-slate-300 bg-white px-4 py-3 shadow-sm focus:border-red-400 focus:outline-none focus:ring-4 focus:ring-red-100"
        />
        <button
          type="submit"
          disabled={!query.trim()}
          className="rounded-xl bg-red-600 px-6 py-3 font-semibold text-white shadow transition hover:bg-red-700 focus:outline-none focus:ring-4 focus:ring-red-200 disabled:opacity-60"
        >
          Buscar
        </button>
      </form>

      {searching && (
        <div className="mb-4 flex items-center justify-between">
          <p className="text-slate-600">
            Resultado da busca por <strong>"{searching}"</strong>
          </p>
          <button type="button" onClick={clearSearch} className="text-sm font-semibold text-red-600 underline">
            Limpar busca
          </button>
        </div>
      )}

      <section aria-live="polite">
        {status === 'not-found' && (
          <Feedback tipo="aviso" icone="🔎" titulo={`Nenhum Pokémon encontrado para "${searching}".`}>
            <p className="text-amber-700">Confira o nome ou tente pelo número da Pokédex.</p>
          </Feedback>
        )}
        {status === 'error' && (
          <Feedback tipo="erro" icone="⚠️" titulo="Não foi possível carregar os Pokémon agora.">
            <button type="button" onClick={retry} className="mt-3 rounded-lg bg-red-600 px-4 py-2 font-semibold text-white">
              Tentar novamente
            </button>
          </Feedback>
        )}
        {status === 'ready' && pokemons.length === 0 && (
          <div className="rounded-2xl border-2 border-dashed border-slate-300 p-8 text-center text-slate-500">
            <p className="text-lg">Nenhum Pokémon para mostrar.</p>
          </div>
        )}

        {pokemons.length > 0 && (
          <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
            {pokemons.map((pokemon) => (
              <li key={pokemon.id}>
                <PokemonCard pokemon={pokemon} />
              </li>
            ))}
          </ul>
        )}

        {status === 'loading' && <Carregando />}

        {status === 'ready' && hasMore && !searching && (
          <div className="mt-8 text-center">
            <button
              type="button"
              onClick={() => loadPage(list.length)}
              className="rounded-xl bg-slate-800 px-6 py-3 font-semibold text-white shadow transition hover:bg-slate-700 focus:outline-none focus:ring-4 focus:ring-slate-300"
            >
              Carregar mais
            </button>
          </div>
        )}
      </section>
    </>
  )
}
