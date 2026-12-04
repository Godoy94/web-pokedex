import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, catchError, forkJoin, map, of, switchMap, throwError } from 'rxjs';
import { Pokemon, PokemonListResponse, PokemonPage, PokemonResponse, toPokemon } from './pokemon.models';

export const POKEAPI_URL = 'https://pokeapi.co/api/v2';
export const PAGE_SIZE = 24;

@Injectable({ providedIn: 'root' })
export class PokemonService {
  private readonly http = inject(HttpClient);

  /** Carrega uma página da lista já com os detalhes (imagem e tipos) de cada Pokémon. */
  getPage(offset = 0, limit = PAGE_SIZE): Observable<PokemonPage> {
    return this.http
      .get<PokemonListResponse>(`${POKEAPI_URL}/pokemon`, { params: { offset, limit } })
      .pipe(
        switchMap((list) => {
          if (list.results.length === 0) return of({ items: [], hasMore: false });
          return forkJoin(list.results.map((item) => this.http.get<PokemonResponse>(item.url))).pipe(
            map((details) => ({ items: details.map(toPokemon), hasMore: list.next !== null })),
          );
        }),
      );
  }

  /** Busca um Pokémon pelo nome ou número. Retorna `null` quando ele não existe (404). */
  getPokemon(nameOrId: string | number): Observable<Pokemon | null> {
    const key = String(nameOrId).trim().toLowerCase().replace(/^#/, '').replace(/^0+(?=\d)/, '');
    return this.http.get<PokemonResponse>(`${POKEAPI_URL}/pokemon/${encodeURIComponent(key)}`).pipe(
      map(toPokemon),
      catchError((error: HttpErrorResponse) => (error.status === 404 ? of(null) : throwError(() => error))),
    );
  }
}
