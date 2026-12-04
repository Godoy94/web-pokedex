import type { Pokemon } from '../api/types'

export type ListStatus = 'idle' | 'loading' | 'ready' | 'error' | 'not-found'

export interface ListStore {
  list: Pokemon[]
  results: Pokemon[] | null
  status: ListStatus
  hasMore: boolean
  query: string
  searching: string
  scrollY: number
}

const vazio = (): ListStore => ({
  list: [],
  results: null,
  status: 'idle',
  hasMore: false,
  query: '',
  searching: '',
  scrollY: 0,
})

let store: ListStore = vazio()

/** Estado da lista compartilhado entre as navegações (volta dos detalhes). */
export function getListStore(): ListStore {
  return store
}

export function patchListStore(partial: Partial<ListStore>): void {
  store = { ...store, ...partial }
}

export function resetListStore(): void {
  store = vazio()
}
