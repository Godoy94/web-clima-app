import { describe, expect, it } from 'vitest'
import { describeWeather, formatDay } from './weatherCodes'

describe('weatherCodes', () => {
  it('traduz os códigos do tempo para português', () => {
    expect(describeWeather(0)).toEqual({ label: 'Céu limpo', icon: '☀️' })
    expect(describeWeather(63).label).toBe('Chuva moderada')
    expect(describeWeather(95).label).toBe('Trovoadas')
    expect(describeWeather(1234).label).toBe('Condição desconhecida')
  })

  it('formata a data com dia da semana e dia/mês', () => {
    expect(formatDay('2026-12-05')).toMatch(/^sáb\.? 05\/12$/)
  })
})
