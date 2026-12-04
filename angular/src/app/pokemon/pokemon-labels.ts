interface TypeStyle {
  label: string;
  classes: string;
}

const TYPES: Record<string, TypeStyle> = {
  normal: { label: 'Normal', classes: 'bg-stone-400 text-white' },
  fire: { label: 'Fogo', classes: 'bg-orange-500 text-white' },
  water: { label: 'Água', classes: 'bg-blue-500 text-white' },
  grass: { label: 'Planta', classes: 'bg-green-500 text-white' },
  electric: { label: 'Elétrico', classes: 'bg-yellow-400 text-slate-900' },
  ice: { label: 'Gelo', classes: 'bg-cyan-300 text-slate-900' },
  fighting: { label: 'Lutador', classes: 'bg-red-700 text-white' },
  poison: { label: 'Venenoso', classes: 'bg-purple-500 text-white' },
  ground: { label: 'Terra', classes: 'bg-amber-600 text-white' },
  flying: { label: 'Voador', classes: 'bg-indigo-400 text-white' },
  psychic: { label: 'Psíquico', classes: 'bg-pink-500 text-white' },
  bug: { label: 'Inseto', classes: 'bg-lime-500 text-slate-900' },
  rock: { label: 'Pedra', classes: 'bg-yellow-700 text-white' },
  ghost: { label: 'Fantasma', classes: 'bg-violet-700 text-white' },
  dragon: { label: 'Dragão', classes: 'bg-indigo-700 text-white' },
  dark: { label: 'Sombrio', classes: 'bg-neutral-700 text-white' },
  steel: { label: 'Aço', classes: 'bg-slate-400 text-white' },
  fairy: { label: 'Fada', classes: 'bg-pink-300 text-slate-900' },
};

export function typeStyle(type: string): TypeStyle {
  return TYPES[type] ?? { label: type, classes: 'bg-slate-500 text-white' };
}

const STATS: Record<string, string> = {
  hp: 'HP',
  attack: 'Ataque',
  defense: 'Defesa',
  'special-attack': 'Ataque esp.',
  'special-defense': 'Defesa esp.',
  speed: 'Velocidade',
};

export function statLabel(stat: string): string {
  return STATS[stat] ?? stat;
}

/** 25 -> "#025" */
export function formatNumber(id: number): string {
  return `#${String(id).padStart(3, '0')}`;
}

/** "lightning-rod" -> "Lightning rod" */
export function formatName(name: string): string {
  const text = name.replace(/-/g, ' ');
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/** Maior valor base possível de um atributo, usado para a largura das barras. */
export const MAX_STAT = 255;
