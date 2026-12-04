import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router'
import { getPokemon } from '../api/pokeapi'
import type { Pokemon } from '../api/types'
import { Carregando, Feedback } from '../components/Feedback'
import { StatBar } from '../components/StatBar'
import { TypeBadge } from '../components/TypeBadge'
import { formatName, formatNumber } from '../lib/labels'

type Status = 'loading' | 'ready' | 'not-found' | 'error'

export function PokemonDetailPage() {
  const { id = '' } = useParams()
  const [loaded, setLoaded] = useState<{ id: string; status: Status; pokemon: Pokemon | null }>({
    id: '',
    status: 'loading',
    pokemon: null,
  })
  // Enquanto o resultado do id atual não chega, a tela fica em "carregando".
  const status: Status = loaded.id === id ? loaded.status : 'loading'
  const pokemon = loaded.pokemon

  useEffect(() => {
    let ignore = false
    getPokemon(id)
      .then((result) => {
        if (!ignore) setLoaded({ id, status: result ? 'ready' : 'not-found', pokemon: result })
      })
      .catch(() => {
        if (!ignore) setLoaded({ id, status: 'error', pokemon: null })
      })
    return () => {
      ignore = true
    }
  }, [id])

  return (
    <>
      <Link to="/" className="mb-6 inline-flex items-center gap-1 font-semibold text-red-600 hover:underline">
        ← Voltar para a lista
      </Link>

      {status === 'loading' && <Carregando />}
      {status === 'not-found' && <Feedback tipo="aviso" icone="🔎" titulo="Pokémon não encontrado." />}
      {status === 'error' && <Feedback tipo="erro" icone="⚠️" titulo="Não foi possível carregar este Pokémon agora." />}

      {status === 'ready' && pokemon && (
        <article aria-labelledby="pokemon-name" className="grid gap-6 rounded-3xl bg-white p-6 shadow-lg ring-1 ring-slate-200 md:grid-cols-2">
          <div className="flex flex-col items-center justify-center rounded-2xl bg-gradient-to-br from-slate-100 to-slate-200 p-6">
            <img src={pokemon.image} alt={formatName(pokemon.name)} width={280} height={280} className="h-64 w-64 object-contain drop-shadow-xl" />
          </div>
          <div>
            <p className="font-mono text-slate-400">{formatNumber(pokemon.id)}</p>
            <h1 id="pokemon-name" className="text-4xl font-bold text-slate-800">
              {formatName(pokemon.name)}
            </h1>
            <div className="mt-3 flex flex-wrap gap-2">
              {pokemon.types.map((type) => (
                <TypeBadge key={type} type={type} />
              ))}
            </div>

            <dl className="mt-6 grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-slate-50 p-3">
                <dt className="text-xs uppercase tracking-wide text-slate-500">Altura</dt>
                <dd className="text-xl font-semibold" data-testid="height">
                  {pokemon.height.toLocaleString('pt-BR')} m
                </dd>
              </div>
              <div className="rounded-xl bg-slate-50 p-3">
                <dt className="text-xs uppercase tracking-wide text-slate-500">Peso</dt>
                <dd className="text-xl font-semibold" data-testid="weight">
                  {pokemon.weight.toLocaleString('pt-BR')} kg
                </dd>
              </div>
            </dl>

            <h2 className="mt-6 font-semibold text-slate-700">Habilidades</h2>
            <ul className="mt-2 flex flex-wrap gap-2">
              {pokemon.abilities.map((ability) => (
                <li key={ability} className="rounded-lg bg-slate-100 px-3 py-1 text-sm">
                  {formatName(ability)}
                </li>
              ))}
            </ul>

            <h2 className="mt-6 font-semibold text-slate-700">Atributos base</h2>
            <ul className="mt-2 flex flex-col gap-2">
              {pokemon.stats.map((stat) => (
                <StatBar key={stat.name} name={stat.name} value={stat.value} />
              ))}
            </ul>

            <nav aria-label="Navegar entre Pokémon" className="mt-8 flex justify-between text-sm font-semibold">
              {pokemon.id > 1 ? (
                <Link to={`/pokemon/${pokemon.id - 1}`} className="text-red-600 hover:underline">
                  ← {formatNumber(pokemon.id - 1)}
                </Link>
              ) : (
                <span />
              )}
              <Link to={`/pokemon/${pokemon.id + 1}`} className="text-red-600 hover:underline">
                {formatNumber(pokemon.id + 1)} →
              </Link>
            </nav>
          </div>
        </article>
      )}
    </>
  )
}
