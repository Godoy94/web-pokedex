import { Link, Outlet } from 'react-router'

export function Layout() {
  return (
    <div className="min-h-screen bg-slate-100 text-slate-800">
      <header className="bg-gradient-to-r from-red-600 to-rose-500 text-white shadow">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-5">
          <Link to="/" className="flex items-center gap-3">
            <span aria-hidden="true" className="relative h-9 w-9 rounded-full border-4 border-slate-900 bg-white">
              <span className="absolute inset-x-0 top-0 h-1/2 rounded-t-full bg-red-500" />
            </span>
            <span className="text-2xl font-bold">Pokédex</span>
          </Link>
          <span className="rounded-full bg-white/20 px-3 py-1 text-xs font-semibold uppercase tracking-widest">Versão React</span>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-8">
        <Outlet />
      </main>
      <footer className="pb-8 text-center text-sm text-slate-500">
        Dados:{' '}
        <a className="underline" href="https://pokeapi.co/" target="_blank" rel="noopener">
          PokeAPI
        </a>{' '}
        · Feito por{' '}
        <a className="underline" href="https://github.com/Godoy94" target="_blank" rel="noopener">
          Gustavo Godoy
        </a>
      </footer>
    </div>
  )
}
