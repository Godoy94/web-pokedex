import { Component, computed, input } from '@angular/core';
import { typeStyle } from '../pokemon/pokemon-labels';

@Component({
  selector: 'app-type-badge',
  template: `<span class="inline-block rounded-full px-3 py-0.5 text-xs font-semibold uppercase tracking-wide {{ style().classes }}">{{ style().label }}</span>`,
})
export class TypeBadge {
  readonly type = input.required<string>();
  protected readonly style = computed(() => typeStyle(this.type()));
}
