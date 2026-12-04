import { render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import * as api from '../api/pokeapi'
import { pokemon } from '../test/fixtures'
import { PokemonDetailPage } from './PokemonDetailPage'

vi.mock('../api/pokeapi', () => ({ getPage: vi.fn(), getPokemon: vi.fn() }))
const getPokemon = vi.mocked(api.getPokemon)

function open(path: string) {
  render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/pokemon/:id" element={<PokemonDetailPage />} />
      </Routes>
    </MemoryRouter>,
  )
}

describe('PokemonDetailPage', () => {
  beforeEach(() => {
    getPokemon.mockReset()
  })

  it('mostra atributos, altura, peso, habilidades e tipos', async () => {
    getPokemon.mockResolvedValue(pokemon(25, 'pikachu'))
    open('/pokemon/25')

    expect(await screen.findByRole('heading', { level: 1 })).toHaveTextContent('Pikachu')
    expect(getPokemon).toHaveBeenCalledWith('25')
    expect(screen.getByText('#025')).toBeInTheDocument()
    expect(screen.getByTestId('height')).toHaveTextContent('0,4 m')
    expect(screen.getByTestId('weight')).toHaveTextContent('6 kg')
    expect(screen.getByText('Lightning rod')).toBeInTheDocument()
    expect(screen.getByText('Elétrico')).toBeInTheDocument()

    const bars = screen.getAllByRole('progressbar')
    expect(bars).toHaveLength(3)
    expect(screen.getByRole('progressbar', { name: 'Velocidade' })).toHaveAttribute('aria-valuenow', '90')
  })

  it('avisa quando o Pokémon não existe', async () => {
    getPokemon.mockResolvedValue(null)
    open('/pokemon/99999')
    expect(await screen.findByRole('alert')).toHaveTextContent('Pokémon não encontrado')
  })

  it('mostra erro quando a API falha', async () => {
    getPokemon.mockRejectedValue(new Error('falhou'))
    open('/pokemon/25')
    expect(await screen.findByRole('alert')).toHaveTextContent('Não foi possível carregar este Pokémon')
  })
})
