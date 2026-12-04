import { describe, expect, it } from 'vitest'
import { formatName, formatNumber, statLabel, typeStyle } from './labels'

describe('labels', () => {
  it('formata número e nome', () => {
    expect(formatNumber(25)).toBe('#025')
    expect(formatNumber(1025)).toBe('#1025')
    expect(formatName('lightning-rod')).toBe('Lightning rod')
  })

  it('traduz tipos e atributos', () => {
    expect(typeStyle('fire').label).toBe('Fogo')
    expect(typeStyle('desconhecido').label).toBe('desconhecido')
    expect(statLabel('special-attack')).toBe('Ataque esp.')
  })
})
