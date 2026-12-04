import { Navigate, Route, Routes } from 'react-router'
import { Layout } from './components/Layout'
import { PokemonDetailPage } from './pages/PokemonDetailPage'
import { PokemonListPage } from './pages/PokemonListPage'

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<PokemonListPage />} />
        <Route path="pokemon/:id" element={<PokemonDetailPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  )
}
