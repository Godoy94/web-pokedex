import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { pokemonResponse } from '../testing/fixtures';
import { Pokemon, PokemonPage } from './pokemon.models';
import { POKEAPI_URL, PokemonService } from './pokemon.service';

describe('PokemonService', () => {
  let service: PokemonService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    service = TestBed.inject(PokemonService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('carrega uma página e busca os detalhes de cada Pokémon', () => {
    let page: PokemonPage | undefined;
    service.getPage(0, 2).subscribe((result) => (page = result));

    const list = http.expectOne((r) => r.url === `${POKEAPI_URL}/pokemon`);
    expect(list.request.params.get('offset')).toBe('0');
    expect(list.request.params.get('limit')).toBe('2');
    list.flush({
      count: 1351,
      next: 'https://pokeapi.co/api/v2/pokemon?offset=2&limit=2',
      results: [
        { name: 'bulbasaur', url: `${POKEAPI_URL}/pokemon/1/` },
        { name: 'ivysaur', url: `${POKEAPI_URL}/pokemon/2/` },
      ],
    });
    http.expectOne(`${POKEAPI_URL}/pokemon/1/`).flush(pokemonResponse(1, 'bulbasaur', ['grass', 'poison']));
    http.expectOne(`${POKEAPI_URL}/pokemon/2/`).flush(pokemonResponse(2, 'ivysaur', ['grass', 'poison']));

    expect(page?.hasMore).toBe(true);
    expect(page?.items.map((p) => p.name)).toEqual(['bulbasaur', 'ivysaur']);
    expect(page?.items[0].types).toEqual(['grass', 'poison']);
  });

  it('converte o detalhe (imagem oficial, altura em metros e peso em kg)', () => {
    let result: Pokemon | null = null;
    service.getPokemon('Pikachu').subscribe((p) => (result = p));
    http.expectOne(`${POKEAPI_URL}/pokemon/pikachu`).flush(pokemonResponse(25, 'pikachu'));

    expect(result).toMatchObject({
      id: 25,
      name: 'pikachu',
      image: 'https://img/art/25.png',
      height: 0.4,
      weight: 6,
      abilities: ['static', 'lightning-rod'],
    });
  });

  it('aceita o número com # e zeros à esquerda', () => {
    service.getPokemon('#025').subscribe();
    http.expectOne(`${POKEAPI_URL}/pokemon/25`).flush(pokemonResponse(25, 'pikachu'));
  });

  it('retorna null quando o Pokémon não existe', () => {
    let result: Pokemon | null | undefined;
    service.getPokemon('naoexiste').subscribe((p) => (result = p));
    http.expectOne(`${POKEAPI_URL}/pokemon/naoexiste`).flush('Not Found', { status: 404, statusText: 'Not Found' });
    expect(result).toBeNull();
  });

  it('propaga outros erros da API', () => {
    let failed = false;
    service.getPokemon('pikachu').subscribe({ error: () => (failed = true) });
    http.expectOne(`${POKEAPI_URL}/pokemon/pikachu`).flush('erro', { status: 500, statusText: 'Server Error' });
    expect(failed).toBe(true);
  });
});
