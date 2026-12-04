import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes, Link } from 'react-router'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import * as api from '../api/pokeapi'
import { resetListStore } from '../lib/listStore'
import { pokemon } from '../test/fixtures'
import { PokemonListPage } from './PokemonListPage'

vi.mock('../api/pokeapi', () => ({ getPage: vi.fn(), getPokemon: vi.fn() }))
const getPage = vi.mocked(api.getPage)
const getPokemon = vi.mocked(api.getPokemon)

function renderPage() {
  return render(
    <MemoryRouter>
      <Routes>
        <Route path="/" element={<PokemonListPage />} />
        <Route
          path="/pokemon/:id"
          element={
            <div>
              <p>Página de detalhes</p>
              <Link to="/">Voltar para a lista</Link>
            </div>
          }
        />
      </Routes>
    </MemoryRouter>,
  )
}

const cardNames = () => screen.getAllByRole('heading', { level: 2 }).map((h) => h.textContent)

describe('PokemonListPage', () => {
  beforeEach(() => {
    resetListStore()
    getPage.mockReset()
    getPokemon.mockReset()
  })

  it('mostra a primeira página com nome, número e tipos', async () => {
    getPage.mockResolvedValue({ items: [pokemon(1, 'bulbasaur', ['grass', 'poison']), pokemon(4, 'charmander', ['fire'])], hasMore: true })
    renderPage()

    const card = await screen.findByRole('link', { name: 'Ver detalhes de Bulbasaur' })
    expect(card).toHaveAttribute('href', '/pokemon/1')
    expect(within(card).getByText('#001')).toBeInTheDocument()
    expect(within(card).getByText('Planta')).toBeInTheDocument()
    expect(screen.getByText('Fogo')).toBeInTheDocument()
    expect(cardNames()).toEqual(['Bulbasaur', 'Charmander'])
  })

  it('carrega mais Pokémon a partir do offset atual', async () => {
    getPage
      .mockResolvedValueOnce({ items: [pokemon(1, 'bulbasaur')], hasMore: true })
      .mockResolvedValueOnce({ items: [pokemon(2, 'ivysaur')], hasMore: false })
    renderPage()

    await userEvent.setup().click(await screen.findByRole('button', { name: 'Carregar mais' }))

    expect(await screen.findByText('Ivysaur')).toBeInTheDocument()
    expect(getPage).toHaveBeenLastCalledWith(1)
    expect(cardNames()).toEqual(['Bulbasaur', 'Ivysaur'])
    expect(screen.queryByRole('button', { name: 'Carregar mais' })).not.toBeInTheDocument()
  })

  it('busca por nome ou número e permite limpar a busca', async () => {
    getPage.mockResolvedValue({ items: [pokemon(1, 'bulbasaur')], hasMore: true })
    getPokemon.mockResolvedValue(pokemon(25, 'pikachu'))
    renderPage()
    const user = userEvent.setup()
    await screen.findByText('Bulbasaur')

    await user.type(screen.getByLabelText('Buscar Pokémon por nome ou número'), '25')
    await user.click(screen.getByRole('button', { name: 'Buscar' }))

    expect(await screen.findByText('Pikachu')).toBeInTheDocument()
    expect(getPokemon).toHaveBeenCalledWith('25')
    expect(cardNames()).toEqual(['Pikachu'])

    await user.click(screen.getByRole('button', { name: 'Limpar busca' }))
    expect(cardNames()).toEqual(['Bulbasaur'])
  })


  it('mantém as páginas já carregadas e o scroll ao voltar dos detalhes', async () => {
    getPage
      .mockResolvedValueOnce({ items: [pokemon(1, 'bulbasaur')], hasMore: true })
      .mockResolvedValueOnce({ items: [pokemon(2, 'ivysaur')], hasMore: true })
    const user = userEvent.setup()
    renderPage()
    await screen.findByText('Bulbasaur')
    await user.click(screen.getByRole('button', { name: 'Carregar mais' }))
    expect(await screen.findByText('Ivysaur')).toBeInTheDocument()

    Object.defineProperty(window, 'scrollY', { configurable: true, writable: true, value: 420 })
    const scrollTo = vi.spyOn(window, 'scrollTo').mockImplementation(() => undefined)

    await user.click(screen.getByRole('link', { name: 'Ver detalhes de Bulbasaur' }))
    expect(screen.getByText('Página de detalhes')).toBeInTheDocument()
    expect(getPage).toHaveBeenCalledTimes(2)

    await user.click(screen.getByRole('link', { name: 'Voltar para a lista' }))
    expect(await screen.findByText('Ivysaur')).toBeInTheDocument()
    expect(cardNames()).toEqual(['Bulbasaur', 'Ivysaur'])
    expect(screen.getByRole('button', { name: 'Carregar mais' })).toBeInTheDocument()
    expect(getPage).toHaveBeenCalledTimes(2)
    expect(scrollTo).toHaveBeenCalledWith(0, 420)
    scrollTo.mockRestore()
  })

  it('mantém o termo e o resultado da busca ao voltar dos detalhes', async () => {
    getPage.mockResolvedValue({ items: [pokemon(1, 'bulbasaur')], hasMore: true })
    getPokemon.mockResolvedValue(pokemon(25, 'pikachu'))
    const user = userEvent.setup()
    renderPage()
    await screen.findByText('Bulbasaur')

    await user.type(screen.getByLabelText('Buscar Pokémon por nome ou número'), '25')
    await user.click(screen.getByRole('button', { name: 'Buscar' }))
    expect(await screen.findByText('Pikachu')).toBeInTheDocument()

    await user.click(screen.getByRole('link', { name: 'Ver detalhes de Pikachu' }))
    await user.click(screen.getByRole('link', { name: 'Voltar para a lista' }))

    expect(getPokemon).toHaveBeenCalledTimes(1)
    expect(screen.getByLabelText('Buscar Pokémon por nome ou número')).toHaveValue('25')
    expect(screen.getByText(/Resultado da busca por/)).toBeInTheDocument()
    expect(cardNames()).toEqual(['Pikachu'])
  })

  it('avisa quando o Pokémon não é encontrado', async () => {
    getPage.mockResolvedValue({ items: [], hasMore: false })
    getPokemon.mockResolvedValue(null)
    renderPage()
    const user = userEvent.setup()

    await user.type(screen.getByLabelText('Buscar Pokémon por nome ou número'), 'agumon')
    await user.click(screen.getByRole('button', { name: 'Buscar' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('Nenhum Pokémon encontrado para "agumon"')
  })

  it('mostra erro quando a API falha', async () => {
    getPage.mockRejectedValue(new Error('falhou'))
    renderPage()
    expect(await screen.findByRole('alert')).toHaveTextContent('Não foi possível carregar os Pokémon')
  })
})
