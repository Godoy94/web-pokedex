export interface PokemonStat {
  name: string;
  value: number;
}

export interface Pokemon {
  id: number;
  name: string;
  image: string;
  types: string[];
  /** Altura em metros. */
  height: number;
  /** Peso em quilos. */
  weight: number;
  abilities: string[];
  stats: PokemonStat[];
}

export interface PokemonPage {
  items: Pokemon[];
  hasMore: boolean;
}

/** Formato bruto da lista paginada da PokeAPI. */
export interface PokemonListResponse {
  count: number;
  next: string | null;
  results: { name: string; url: string }[];
}

/** Formato bruto (resumido) do detalhe de um Pokémon na PokeAPI. */
export interface PokemonResponse {
  id: number;
  name: string;
  height: number;
  weight: number;
  sprites: {
    front_default: string | null;
    other?: { 'official-artwork'?: { front_default: string | null } };
  };
  types: { slot: number; type: { name: string } }[];
  abilities: { ability: { name: string } }[];
  stats: { base_stat: number; stat: { name: string } }[];
}

export function toPokemon(data: PokemonResponse): Pokemon {
  return {
    id: data.id,
    name: data.name,
    image: data.sprites.other?.['official-artwork']?.front_default ?? data.sprites.front_default ?? '',
    types: [...data.types].sort((a, b) => a.slot - b.slot).map((t) => t.type.name),
    height: data.height / 10,
    weight: data.weight / 10,
    abilities: data.abilities.map((a) => a.ability.name),
    stats: data.stats.map((s) => ({ name: s.stat.name, value: s.base_stat })),
  };
}
