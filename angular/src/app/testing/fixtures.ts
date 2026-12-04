import { Pokemon, PokemonResponse } from '../pokemon/pokemon.models';

export function pokemonResponse(id: number, name: string, types = ['electric']): PokemonResponse {
  return {
    id,
    name,
    height: 4,
    weight: 60,
    sprites: {
      front_default: `https://img/front/${id}.png`,
      other: { 'official-artwork': { front_default: `https://img/art/${id}.png` } },
    },
    types: types.map((type, index) => ({ slot: index + 1, type: { name: type } })),
    abilities: [{ ability: { name: 'static' } }, { ability: { name: 'lightning-rod' } }],
    stats: [
      { base_stat: 35, stat: { name: 'hp' } },
      { base_stat: 55, stat: { name: 'attack' } },
      { base_stat: 90, stat: { name: 'speed' } },
    ],
  };
}

export function pokemon(id: number, name: string, types = ['electric']): Pokemon {
  return {
    id,
    name,
    image: `https://img/art/${id}.png`,
    types,
    height: 0.4,
    weight: 6,
    abilities: ['static', 'lightning-rod'],
    stats: [
      { name: 'hp', value: 35 },
      { name: 'attack', value: 55 },
      { name: 'speed', value: 90 },
    ],
  };
}
