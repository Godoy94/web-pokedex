import { Component, OnDestroy, OnInit, inject } from '@angular/core';
import { PokemonCard } from '../components/pokemon-card';
import { PokemonListState } from '../pokemon/pokemon-list-state';
import { PokemonService } from '../pokemon/pokemon.service';

@Component({
  selector: 'app-pokemon-list',
  imports: [PokemonCard],
  template: `
    <form class="mx-auto mb-8 flex max-w-xl flex-col gap-2 sm:flex-row" role="search" (submit)="search($event)">
      <label for="search" class="sr-only">Buscar Pokémon por nome ou número</label>
      <input
        id="search"
        type="search"
        placeholder="Buscar por nome ou número (ex.: pikachu ou 25)"
        autocomplete="off"
        class="flex-1 rounded-xl border border-slate-300 bg-white px-4 py-3 shadow-sm focus:border-red-400 focus:outline-none focus:ring-4 focus:ring-red-100"
        [value]="query()"
        (input)="query.set($any($event.target).value)"
      />
      <button type="submit" class="rounded-xl bg-red-600 px-6 py-3 font-semibold text-white shadow transition hover:bg-red-700 focus:outline-none focus:ring-4 focus:ring-red-200 disabled:opacity-60" [disabled]="!query().trim()">
        Buscar
      </button>
    </form>

    @if (searching()) {
      <div class="mb-4 flex items-center justify-between">
        <p class="text-slate-600">Resultado da busca por <strong>"{{ searching() }}"</strong></p>
        <button type="button" class="text-sm font-semibold text-red-600 underline" (click)="clearSearch()">Limpar busca</button>
      </div>
    }

    <section aria-live="polite">
      @if (status() === 'not-found') {
        <div class="rounded-2xl border border-amber-200 bg-amber-50 p-8 text-center text-amber-900" role="alert">
          <p class="text-5xl" aria-hidden="true">🔎</p>
          <p class="mt-3 text-lg">Nenhum Pokémon encontrado para "{{ searching() }}".</p>
          <p class="text-amber-700">Confira o nome ou tente pelo número da Pokédex.</p>
        </div>
      } @else if (status() === 'error') {
        <div class="rounded-2xl border border-red-200 bg-red-50 p-8 text-center text-red-900" role="alert">
          <p class="text-5xl" aria-hidden="true">⚠️</p>
          <p class="mt-3 text-lg">Não foi possível carregar os Pokémon agora.</p>
          <button type="button" class="mt-3 rounded-lg bg-red-600 px-4 py-2 font-semibold text-white" (click)="retry()">Tentar novamente</button>
        </div>
      } @else if (status() === 'ready' && pokemons().length === 0) {
        <div class="rounded-2xl border-2 border-dashed border-slate-300 p-8 text-center text-slate-500">
          <p class="text-lg">Nenhum Pokémon para mostrar.</p>
        </div>
      }

      @if (pokemons().length) {
        <ul class="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
          @for (pokemon of pokemons(); track pokemon.id) {
            <li><app-pokemon-card [pokemon]="pokemon" /></li>
          }
        </ul>
      }

      @if (status() === 'loading') {
        <div class="mt-6 flex items-center justify-center gap-3 p-6 text-slate-600" role="status">
          <span class="h-6 w-6 animate-spin rounded-full border-4 border-red-200 border-t-red-600" aria-hidden="true"></span>
          <span>Carregando Pokémon...</span>
        </div>
      }

      @if (status() === 'ready' && hasMore() && !searching()) {
        <div class="mt-8 text-center">
          <button type="button" class="rounded-xl bg-slate-800 px-6 py-3 font-semibold text-white shadow transition hover:bg-slate-700 focus:outline-none focus:ring-4 focus:ring-slate-300" (click)="loadMore()">
            Carregar mais
          </button>
        </div>
      }
    </section>
  `,
})
export class PokemonList implements OnInit, OnDestroy {
  private readonly service = inject(PokemonService);
  private readonly state = inject(PokemonListState);

  protected readonly pokemons = this.state.pokemons;
  protected readonly status = this.state.status;
  protected readonly hasMore = this.state.hasMore;
  protected readonly query = this.state.query;
  protected readonly searching = this.state.searching;

  ngOnInit(): void {
    if (this.state.alreadyLoaded) {
      this.state.restoreScroll();
      return;
    }
    this.loadMore();
  }

  ngOnDestroy(): void {
    this.state.rememberScroll();
  }

  protected loadMore(): void {
    this.status.set('loading');
    this.service.getPage(this.state.offset).subscribe({
      next: (page) => {
        this.state.listCache = [...this.state.listCache, ...page.items];
        this.state.offset += page.items.length;
        this.pokemons.set(this.state.listCache);
        this.hasMore.set(page.hasMore);
        this.status.set('ready');
      },
      error: () => this.status.set('error'),
    });
  }

  protected search(event: Event): void {
    event.preventDefault();
    const term = this.query().trim();
    if (!term) return;
    this.searching.set(term);
    this.pokemons.set([]);
    this.status.set('loading');
    this.service.getPokemon(term).subscribe({
      next: (pokemon) => {
        this.pokemons.set(pokemon ? [pokemon] : []);
        this.status.set(pokemon ? 'ready' : 'not-found');
      },
      error: () => this.status.set('error'),
    });
  }

  protected clearSearch(): void {
    this.query.set('');
    this.searching.set('');
    this.pokemons.set(this.state.listCache);
    this.status.set('ready');
    if (this.state.listCache.length === 0) this.loadMore();
  }

  protected retry(): void {
    if (this.searching()) {
      this.search(new Event('submit'));
    } else {
      this.loadMore();
    }
  }
}
