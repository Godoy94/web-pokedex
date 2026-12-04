import { Routes } from '@angular/router';
import { PokemonDetail } from './pages/pokemon-detail';
import { PokemonList } from './pages/pokemon-list';

export const routes: Routes = [
  { path: '', component: PokemonList, title: 'Pokédex · Angular' },
  { path: 'pokemon/:id', component: PokemonDetail, title: 'Detalhes · Pokédex' },
  { path: '**', redirectTo: '' },
];
