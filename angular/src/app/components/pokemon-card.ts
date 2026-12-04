import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Pokemon } from '../pokemon/pokemon.models';
import { formatName, formatNumber } from '../pokemon/pokemon-labels';
import { TypeBadge } from './type-badge';

@Component({
  selector: 'app-pokemon-card',
  imports: [RouterLink, TypeBadge],
  template: `
    <a
      [routerLink]="['/pokemon', pokemon().id]"
      class="group flex h-full flex-col items-center rounded-2xl bg-white p-4 text-center shadow-sm ring-1 ring-slate-200 transition hover:-translate-y-1 hover:shadow-lg focus:outline-none focus:ring-4 focus:ring-red-300"
      [attr.aria-label]="'Ver detalhes de ' + formatName(pokemon().name)"
    >
      <span class="self-end font-mono text-sm text-slate-400">{{ formatNumber(pokemon().id) }}</span>
      <img [src]="pokemon().image" [alt]="formatName(pokemon().name)" loading="lazy" width="120" height="120" class="h-28 w-28 object-contain transition group-hover:scale-110" />
      <h2 class="mt-2 text-lg font-bold text-slate-800">{{ formatName(pokemon().name) }}</h2>
      <div class="mt-2 flex flex-wrap justify-center gap-1">
        @for (type of pokemon().types; track type) {
          <app-type-badge [type]="type" />
        }
      </div>
    </a>
  `,
})
export class PokemonCard {
  readonly pokemon = input.required<Pokemon>();
  protected readonly formatName = formatName;
  protected readonly formatNumber = formatNumber;
}
