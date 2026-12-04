import type { ReactNode } from 'react'

const estilos = {
  aviso: 'border border-amber-200 bg-amber-50 text-amber-900',
  erro: 'border border-red-200 bg-red-50 text-red-900',
}

interface Props {
  tipo: keyof typeof estilos
  icone: string
  titulo: string
  children?: ReactNode
}

export function Feedback({ tipo, icone, titulo, children }: Props) {
  return (
    <div role="alert" className={`rounded-2xl p-8 text-center ${estilos[tipo]}`}>
      <p className="text-5xl" aria-hidden="true">
        {icone}
      </p>
      <p className="mt-3 text-lg">{titulo}</p>
      {children}
    </div>
  )
}

export function Carregando() {
  return (
    <div role="status" className="mt-6 flex items-center justify-center gap-3 p-6 text-slate-600">
      <span aria-hidden="true" className="h-6 w-6 animate-spin rounded-full border-4 border-red-200 border-t-red-600" />
      <span>Carregando Pokémon...</span>
    </div>
  )
}
