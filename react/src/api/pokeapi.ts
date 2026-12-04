import { toPokemon, type Pokemon, type PokemonListResponse, type PokemonPage, type PokemonResponse } from './types'

export const POKEAPI_URL = 'https://pokeapi.co/api/v2'
export const PAGE_SIZE = 24

export class HttpError extends Error {
  readonly status: number
  constructor(status: number) {
    super(`Falha na requisição (${status})`)
    this.status = status
  }
}

async function getJson<T>(url: string): Promise<T> {
  const response = await fetch(url)
  if (!response.ok) throw new HttpError(response.status)
  return (await response.json()) as T
}

/** Carrega uma página da lista já com os detalhes (imagem e tipos) de cada Pokémon. */
export async function getPage(offset = 0, limit = PAGE_SIZE): Promise<PokemonPage> {
  const list = await getJson<PokemonListResponse>(`${POKEAPI_URL}/pokemon?offset=${offset}&limit=${limit}`)
  const details = await Promise.all(list.results.map((item) => getJson<PokemonResponse>(item.url)))
  return { items: details.map(toPokemon), hasMore: list.next !== null }
}

/** Busca um Pokémon pelo nome ou número. Retorna `null` quando ele não existe (404). */
export async function getPokemon(nameOrId: string | number): Promise<Pokemon | null> {
  const key = String(nameOrId).trim().toLowerCase().replace(/^#/, '').replace(/^0+(?=\d)/, '')
  try {
    return toPokemon(await getJson<PokemonResponse>(`${POKEAPI_URL}/pokemon/${encodeURIComponent(key)}`))
  } catch (error) {
    if (error instanceof HttpError && error.status === 404) return null
    throw error
  }
}
