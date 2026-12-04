import { Component } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink],
  template: `
    <div class="min-h-screen bg-slate-100 text-slate-800">
      <header class="bg-gradient-to-r from-red-600 to-rose-500 text-white shadow">
        <div class="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-5">
          <a routerLink="/" class="flex items-center gap-3">
            <span class="relative h-9 w-9 rounded-full border-4 border-slate-900 bg-white" aria-hidden="true">
              <span class="absolute inset-x-0 top-0 h-1/2 rounded-t-full bg-red-500"></span>
            </span>
            <span class="text-2xl font-bold">Pokédex</span>
          </a>
          <span class="rounded-full bg-white/20 px-3 py-1 text-xs font-semibold uppercase tracking-widest">Versão Angular</span>
        </div>
      </header>
      <main class="mx-auto max-w-6xl px-4 py-8">
        <router-outlet />
      </main>
      <footer class="pb-8 text-center text-sm text-slate-500">
        Dados: <a class="underline" href="https://pokeapi.co/" target="_blank" rel="noopener">PokeAPI</a>
        · Feito por <a class="underline" href="https://github.com/Godoy94" target="_blank" rel="noopener">Gustavo Godoy</a>
      </footer>
    </div>
  `,
})
export class App {}
