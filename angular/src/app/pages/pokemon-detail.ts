import { Component, effect, inject, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TypeBadge } from '../components/type-badge';
import { MAX_STAT, formatName, formatNumber, statLabel } from '../pokemon/pokemon-labels';
import { Pokemon } from '../pokemon/pokemon.models';
import { PokemonService } from '../pokemon/pokemon.service';

type Status = 'loading' | 'ready' | 'not-found' | 'error';

@Component({
  selector: 'app-pokemon-detail',
  imports: [RouterLink, TypeBadge],
  template: `
    <a routerLink="/" class="mb-6 inline-flex items-center gap-1 font-semibold text-red-600 hover:underline">← Voltar para a lista</a>

    @switch (status()) {
      @case ('loading') {
        <div class="flex items-center justify-center gap-3 p-10 text-slate-600" role="status">
          <span class="h-6 w-6 animate-spin rounded-full border-4 border-red-200 border-t-red-600" aria-hidden="true"></span>
          <span>Carregando Pokémon...</span>
        </div>
      }
      @case ('not-found') {
        <div class="rounded-2xl border border-amber-200 bg-amber-50 p-8 text-center text-amber-900" role="alert">
          <p class="text-5xl" aria-hidden="true">🔎</p>
          <p class="mt-3 text-lg">Pokémon não encontrado.</p>
        </div>
      }
      @case ('error') {
        <div class="rounded-2xl border border-red-200 bg-red-50 p-8 text-center text-red-900" role="alert">
          <p class="text-5xl" aria-hidden="true">⚠️</p>
          <p class="mt-3 text-lg">Não foi possível carregar este Pokémon agora.</p>
        </div>
      }
      @case ('ready') {
        @if (pokemon(); as p) {
          <article class="grid gap-6 rounded-3xl bg-white p-6 shadow-lg ring-1 ring-slate-200 md:grid-cols-2" aria-labelledby="pokemon-name">
            <div class="flex flex-col items-center justify-center rounded-2xl bg-gradient-to-br from-slate-100 to-slate-200 p-6">
              <img [src]="p.image" [alt]="formatName(p.name)" width="280" height="280" class="h-64 w-64 object-contain drop-shadow-xl" />
            </div>
            <div>
              <p class="font-mono text-slate-400">{{ formatNumber(p.id) }}</p>
              <h1 id="pokemon-name" class="text-4xl font-bold text-slate-800">{{ formatName(p.name) }}</h1>
              <div class="mt-3 flex flex-wrap gap-2">
                @for (type of p.types; track type) {
                  <app-type-badge [type]="type" />
                }
              </div>

              <dl class="mt-6 grid grid-cols-2 gap-3">
                <div class="rounded-xl bg-slate-50 p-3">
                  <dt class="text-xs uppercase tracking-wide text-slate-500">Altura</dt>
                  <dd class="text-xl font-semibold" data-testid="height">{{ p.height.toLocaleString('pt-BR') }} m</dd>
                </div>
                <div class="rounded-xl bg-slate-50 p-3">
                  <dt class="text-xs uppercase tracking-wide text-slate-500">Peso</dt>
                  <dd class="text-xl font-semibold" data-testid="weight">{{ p.weight.toLocaleString('pt-BR') }} kg</dd>
                </div>
              </dl>

              <h2 class="mt-6 font-semibold text-slate-700">Habilidades</h2>
              <ul class="mt-2 flex flex-wrap gap-2">
                @for (ability of p.abilities; track ability) {
                  <li class="rounded-lg bg-slate-100 px-3 py-1 text-sm">{{ formatName(ability) }}</li>
                }
              </ul>

              <h2 class="mt-6 font-semibold text-slate-700">Atributos base</h2>
              <ul class="mt-2 flex flex-col gap-2">
                @for (stat of p.stats; track stat.name) {
                  <li class="grid grid-cols-[110px_40px_1fr] items-center gap-2 text-sm">
                    <span class="text-slate-500">{{ statLabel(stat.name) }}</span>
                    <span class="text-right font-semibold">{{ stat.value }}</span>
                    <div class="h-2.5 overflow-hidden rounded-full bg-slate-200" role="progressbar" [attr.aria-label]="statLabel(stat.name)" [attr.aria-valuenow]="stat.value" aria-valuemin="0" [attr.aria-valuemax]="maxStat">
                      <div class="h-full rounded-full" [class]="stat.value >= 90 ? 'bg-emerald-500' : stat.value >= 60 ? 'bg-amber-400' : 'bg-red-400'" [style.width.%]="(stat.value / maxStat) * 100"></div>
                    </div>
                  </li>
                }
              </ul>

              <nav class="mt-8 flex justify-between text-sm font-semibold" aria-label="Navegar entre Pokémon">
                @if (p.id > 1) {
                  <a [routerLink]="['/pokemon', p.id - 1]" class="text-red-600 hover:underline">← {{ formatNumber(p.id - 1) }}</a>
                } @else {
                  <span></span>
                }
                <a [routerLink]="['/pokemon', p.id + 1]" class="text-red-600 hover:underline">{{ formatNumber(p.id + 1) }} →</a>
              </nav>
            </div>
          </article>
        }
      }
    }
  `,
})
export class PokemonDetail {
  private readonly service = inject(PokemonService);

  /** Vem do parâmetro `:id` da rota (withComponentInputBinding). */
  readonly id = input.required<string>();

  protected readonly pokemon = signal<Pokemon | null>(null);
  protected readonly status = signal<Status>('loading');
  protected readonly maxStat = MAX_STAT;
  protected readonly formatName = formatName;
  protected readonly formatNumber = formatNumber;
  protected readonly statLabel = statLabel;

  constructor() {
    effect((onCleanup) => {
      const id = this.id();
      this.status.set('loading');
      const subscription = this.service.getPokemon(id).subscribe({
        next: (pokemon) => {
          this.pokemon.set(pokemon);
          this.status.set(pokemon ? 'ready' : 'not-found');
        },
        error: () => this.status.set('error'),
      });
      onCleanup(() => subscription.unsubscribe());
    });
  }
}
