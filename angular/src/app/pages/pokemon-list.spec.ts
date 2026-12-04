import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of, throwError } from 'rxjs';
import { PokemonListState } from '../pokemon/pokemon-list-state';
import { PokemonService } from '../pokemon/pokemon.service';
import { pokemon } from '../testing/fixtures';
import { PokemonList } from './pokemon-list';

describe('PokemonList', () => {
  let fixture: ComponentFixture<PokemonList>;
  let el: HTMLElement;
  const service = { getPage: vi.fn(), getPokemon: vi.fn() };

  const cards = () => Array.from(el.querySelectorAll('app-pokemon-card h2')).map((h) => h.textContent?.trim());
  const button = (text: string) =>
    Array.from(el.querySelectorAll<HTMLButtonElement>('button')).find((b) => b.textContent?.includes(text))!;

  async function create() {
    fixture = TestBed.createComponent(PokemonList);
    el = fixture.nativeElement;
    await fixture.whenStable();
  }

  async function search(text: string) {
    const input = el.querySelector<HTMLInputElement>('#search')!;
    input.value = text;
    input.dispatchEvent(new Event('input'));
    await fixture.whenStable();
    button('Buscar').click();
    await fixture.whenStable();
  }

  beforeEach(async () => {
    service.getPage.mockReset();
    service.getPokemon.mockReset();
    await TestBed.configureTestingModule({
      imports: [PokemonList],
      providers: [provideRouter([]), { provide: PokemonService, useValue: service }],
    }).compileComponents();
    TestBed.inject(PokemonListState).reset();
  });

  it('mostra a primeira página com nome, número e tipos', async () => {
    service.getPage.mockReturnValue(of({ items: [pokemon(1, 'bulbasaur', ['grass', 'poison']), pokemon(4, 'charmander', ['fire'])], hasMore: true }));
    await create();

    expect(cards()).toEqual(['Bulbasaur', 'Charmander']);
    expect(el.textContent).toContain('#001');
    expect(el.textContent).toContain('Planta');
    expect(el.textContent).toContain('Fogo');
    expect(el.querySelector('a[href="/pokemon/1"]')).not.toBeNull();
  });

  it('carrega mais Pokémon a partir do offset atual', async () => {
    service.getPage
      .mockReturnValueOnce(of({ items: [pokemon(1, 'bulbasaur')], hasMore: true }))
      .mockReturnValueOnce(of({ items: [pokemon(2, 'ivysaur')], hasMore: false }));
    await create();

    button('Carregar mais').click();
    await fixture.whenStable();

    expect(service.getPage).toHaveBeenLastCalledWith(1);
    expect(cards()).toEqual(['Bulbasaur', 'Ivysaur']);
    expect(button('Carregar mais')).toBeUndefined();
  });

  it('busca por nome ou número e permite limpar a busca', async () => {
    service.getPage.mockReturnValue(of({ items: [pokemon(1, 'bulbasaur')], hasMore: true }));
    service.getPokemon.mockReturnValue(of(pokemon(25, 'pikachu')));
    await create();

    await search('25');
    expect(service.getPokemon).toHaveBeenCalledWith('25');
    expect(cards()).toEqual(['Pikachu']);

    button('Limpar busca').click();
    await fixture.whenStable();
    expect(cards()).toEqual(['Bulbasaur']);
  });


  it('mantém as páginas já carregadas e o scroll ao reabrir a lista', async () => {
    service.getPage
      .mockReturnValueOnce(of({ items: [pokemon(1, 'bulbasaur')], hasMore: true }))
      .mockReturnValueOnce(of({ items: [pokemon(2, 'ivysaur')], hasMore: true }));
    await create();
    button('Carregar mais').click();
    await fixture.whenStable();
    expect(cards()).toEqual(['Bulbasaur', 'Ivysaur']);

    Object.defineProperty(window, 'scrollY', { configurable: true, writable: true, value: 420 });
    const scrollTo = vi.spyOn(window, 'scrollTo').mockImplementation(() => undefined);
    fixture.destroy();

    await create();
    expect(service.getPage).toHaveBeenCalledTimes(2);
    expect(cards()).toEqual(['Bulbasaur', 'Ivysaur']);
    expect(button('Carregar mais')).toBeDefined();
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(scrollTo).toHaveBeenCalledWith(0, 420);
    scrollTo.mockRestore();
  });

  it('mantém o termo e o resultado da busca ao reabrir a lista', async () => {
    service.getPage.mockReturnValue(of({ items: [pokemon(1, 'bulbasaur')], hasMore: true }));
    service.getPokemon.mockReturnValue(of(pokemon(25, 'pikachu')));
    await create();
    await search('25');
    expect(cards()).toEqual(['Pikachu']);

    fixture.destroy();
    await create();

    expect(service.getPokemon).toHaveBeenCalledTimes(1);
    expect(el.querySelector<HTMLInputElement>('#search')?.value).toBe('25');
    expect(el.textContent).toContain('Resultado da busca por');
    expect(cards()).toEqual(['Pikachu']);
  });

  it('avisa quando o Pokémon não é encontrado', async () => {
    service.getPage.mockReturnValue(of({ items: [], hasMore: false }));
    service.getPokemon.mockReturnValue(of(null));
    await create();
    await search('agumon');
    expect(el.querySelector('[role=alert]')?.textContent).toContain('Nenhum Pokémon encontrado para "agumon"');
  });

  it('mostra erro quando a API falha', async () => {
    service.getPage.mockReturnValue(throwError(() => new Error('falhou')));
    await create();
    expect(el.querySelector('[role=alert]')?.textContent).toContain('Não foi possível carregar os Pokémon');
  });
});
