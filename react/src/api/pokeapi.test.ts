import { afterEach, describe, expect, it, vi } from 'vitest'
import { pokemonResponse } from '../test/fixtures'
import { POKEAPI_URL, getPage, getPokemon } from './pokeapi'

function response(body: unknown, status = 200) {
  return { ok: status < 400, status, json: () => Promise.resolve(body) }
}

afterEach(() => vi.unstubAllGlobals())

describe('PokeAPI', () => {
  it('carrega uma página e busca os detalhes de cada Pokémon', async () => {
    const fetchMock = vi.fn((url: string) => {
      if (url.includes('?offset=')) {
        return Promise.resolve(
          response({
            count: 1351,
            next: `${POKEAPI_URL}/pokemon?offset=2&limit=2`,
            results: [
              { name: 'bulbasaur', url: `${POKEAPI_URL}/pokemon/1/` },
              { name: 'ivysaur', url: `${POKEAPI_URL}/pokemon/2/` },
            ],
          }),
        )
      }
      const id = Number(url.split('/').filter(Boolean).pop())
      return Promise.resolve(response(pokemonResponse(id, id === 1 ? 'bulbasaur' : 'ivysaur', ['grass', 'poison'])))
    })
    vi.stubGlobal('fetch', fetchMock)

    const page = await getPage(0, 2)

    expect(fetchMock).toHaveBeenCalledWith(`${POKEAPI_URL}/pokemon?offset=0&limit=2`)
    expect(fetchMock).toHaveBeenCalledTimes(3)
    expect(page.hasMore).toBe(true)
    expect(page.items.map((p) => p.name)).toEqual(['bulbasaur', 'ivysaur'])
    expect(page.items[0].types).toEqual(['grass', 'poison'])
  })

  it('converte o detalhe (imagem oficial, altura em metros e peso em kg)', async () => {
    const fetchMock = vi.fn().mockResolvedValue(response(pokemonResponse(25, 'pikachu')))
    vi.stubGlobal('fetch', fetchMock)

    const pokemon = await getPokemon('Pikachu')

    expect(fetchMock).toHaveBeenCalledWith(`${POKEAPI_URL}/pokemon/pikachu`)
    expect(pokemon).toMatchObject({ id: 25, image: 'https://img/art/25.png', height: 0.4, weight: 6, abilities: ['static', 'lightning-rod'] })
  })

  it('aceita o número com # e zeros à esquerda', async () => {
    const fetchMock = vi.fn().mockResolvedValue(response(pokemonResponse(25, 'pikachu')))
    vi.stubGlobal('fetch', fetchMock)
    await getPokemon('#025')
    expect(fetchMock).toHaveBeenCalledWith(`${POKEAPI_URL}/pokemon/25`)
  })

  it('retorna null quando o Pokémon não existe', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(response('Not Found', 404)))
    await expect(getPokemon('naoexiste')).resolves.toBeNull()
  })

  it('propaga outros erros da API', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(response('erro', 500)))
    await expect(getPokemon('pikachu')).rejects.toThrow('500')
  })
})
