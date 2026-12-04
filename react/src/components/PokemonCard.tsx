import { Link } from 'react-router'
import type { Pokemon } from '../api/types'
import { formatName, formatNumber } from '../lib/labels'
import { TypeBadge } from './TypeBadge'

export function PokemonCard({ pokemon }: { pokemon: Pokemon }) {
  const name = formatName(pokemon.name)
  return (
    <Link
      to={`/pokemon/${pokemon.id}`}
      aria-label={`Ver detalhes de ${name}`}
      className="group flex h-full flex-col items-center rounded-2xl bg-white p-4 text-center shadow-sm ring-1 ring-slate-200 transition hover:-translate-y-1 hover:shadow-lg focus:outline-none focus:ring-4 focus:ring-red-300"
    >
      <span className="self-end font-mono text-sm text-slate-400">{formatNumber(pokemon.id)}</span>
      <img src={pokemon.image} alt={name} loading="lazy" width={120} height={120} className="h-28 w-28 object-contain transition group-hover:scale-110" />
      <h2 className="mt-2 text-lg font-bold text-slate-800">{name}</h2>
      <div className="mt-2 flex flex-wrap justify-center gap-1">
        {pokemon.types.map((type) => (
          <TypeBadge key={type} type={type} />
        ))}
      </div>
    </Link>
  )
}
