import { Injectable, signal } from '@angular/core';
import { Pokemon } from './pokemon.models';

export type ListStatus = 'idle' | 'loading' | 'ready' | 'error' | 'not-found';

/** Guarda a lista, a busca e o scroll para quando o usuário volta da página de detalhes. */
@Injectable({ providedIn: 'root' })
export class PokemonListState {
  readonly pokemons = signal<Pokemon[]>([]);
  readonly status = signal<ListStatus>('idle');
  readonly hasMore = signal(false);
  readonly query = signal('');
  readonly searching = signal('');
  listCache: Pokemon[] = [];
  offset = 0;
  scrollY = 0;

  get alreadyLoaded(): boolean {
    return this.status() !== 'idle';
  }

  rememberScroll(): void {
    this.scrollY = window.scrollY;
  }

  restoreScroll(): void {
    const y = this.scrollY;
    if (y > 0) {
      setTimeout(() => window.scrollTo(0, y), 0);
    }
  }

  reset(): void {
    this.pokemons.set([]);
    this.status.set('idle');
    this.hasMore.set(false);
    this.query.set('');
    this.searching.set('');
    this.listCache = [];
    this.offset = 0;
    this.scrollY = 0;
  }
}
