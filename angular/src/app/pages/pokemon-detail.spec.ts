import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of, throwError } from 'rxjs';
import { PokemonService } from '../pokemon/pokemon.service';
import { pokemon } from '../testing/fixtures';
import { PokemonDetail } from './pokemon-detail';

describe('PokemonDetail', () => {
  let fixture: ComponentFixture<PokemonDetail>;
  let el: HTMLElement;
  const service = { getPokemon: vi.fn() };

  async function open(id: string) {
    fixture = TestBed.createComponent(PokemonDetail);
    fixture.componentRef.setInput('id', id);
    el = fixture.nativeElement;
    await fixture.whenStable();
  }

  beforeEach(async () => {
    service.getPokemon.mockReset();
    await TestBed.configureTestingModule({
      imports: [PokemonDetail],
      providers: [provideRouter([]), { provide: PokemonService, useValue: service }],
    }).compileComponents();
  });

  it('mostra atributos, altura, peso, habilidades e tipos', async () => {
    service.getPokemon.mockReturnValue(of(pokemon(25, 'pikachu')));
    await open('25');

    expect(service.getPokemon).toHaveBeenCalledWith('25');
    expect(el.querySelector('h1')?.textContent).toContain('Pikachu');
    expect(el.textContent).toContain('#025');
    expect(el.querySelector('[data-testid=height]')?.textContent).toContain('0,4 m');
    expect(el.querySelector('[data-testid=weight]')?.textContent).toContain('6 kg');
    expect(el.textContent).toContain('Lightning rod');
    expect(el.textContent).toContain('Elétrico');

    const bars = el.querySelectorAll('[role=progressbar]');
    expect(bars).toHaveLength(3);
    expect(bars[2].getAttribute('aria-label')).toBe('Velocidade');
    expect(bars[2].getAttribute('aria-valuenow')).toBe('90');
  });

  it('avisa quando o Pokémon não existe', async () => {
    service.getPokemon.mockReturnValue(of(null));
    await open('99999');
    expect(el.querySelector('[role=alert]')?.textContent).toContain('Pokémon não encontrado');
  });

  it('mostra erro quando a API falha', async () => {
    service.getPokemon.mockReturnValue(throwError(() => new Error('falhou')));
    await open('25');
    expect(el.querySelector('[role=alert]')?.textContent).toContain('Não foi possível carregar este Pokémon');
  });
});
