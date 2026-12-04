import { afterEach, describe, expect, it, vi } from 'vitest'
import { FORECAST_URL, GEOCODING_URL, getForecast, searchCities } from './weather'

function mockFetch(body: unknown, ok = true, status = 200) {
  const fetchMock = vi.fn().mockResolvedValue({ ok, status, json: () => Promise.resolve(body) })
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

afterEach(() => vi.unstubAllGlobals())

describe('API de clima', () => {
  it('busca cidades em português e converte o resultado', async () => {
    const fetchMock = mockFetch({
      results: [{ id: 1, name: 'Campinas', latitude: -22.9, longitude: -47.06, country: 'Brasil', admin1: 'São Paulo' }],
    })

    const cities = await searchCities(' Campinas ')

    const url = new URL(fetchMock.mock.calls[0][0])
    expect(`${url.origin}${url.pathname}`).toBe(GEOCODING_URL)
    expect(url.searchParams.get('name')).toBe('Campinas')
    expect(url.searchParams.get('language')).toBe('pt')
    expect(cities).toEqual([
      { id: 1, name: 'Campinas', latitude: -22.9, longitude: -47.06, country: 'Brasil', admin1: 'São Paulo' },
    ])
  })

  it('retorna lista vazia quando a cidade não existe', async () => {
    mockFetch({ generationtime_ms: 0.1 })
    await expect(searchCities('xyzxyz')).resolves.toEqual([])
  })

  it('monta a previsão atual e dos próximos 5 dias', async () => {
    const fetchMock = mockFetch({
      current: { temperature_2m: 25.6, apparent_temperature: 26.1, relative_humidity_2m: 62, wind_speed_10m: 10.4, weather_code: 2 },
      daily: {
        time: ['2026-12-04', '2026-12-05', '2026-12-06', '2026-12-07', '2026-12-08', '2026-12-09'],
        weather_code: [3, 80, 95, 95, 55, 0],
        temperature_2m_max: [26, 21, 24, 25, 27, 28],
        temperature_2m_min: [16, 17, 17, 19, 19, 18],
      },
    })

    const forecast = await getForecast({ latitude: -22.9, longitude: -47.06 })

    const url = new URL(fetchMock.mock.calls[0][0])
    expect(`${url.origin}${url.pathname}`).toBe(FORECAST_URL)
    expect(url.searchParams.get('latitude')).toBe('-22.9')
    expect(forecast.current.humidity).toBe(62)
    expect(forecast.days).toHaveLength(5)
    expect(forecast.days[0]).toEqual({ date: '2026-12-05', weatherCode: 80, max: 21, min: 17 })
  })

  it('lança erro quando a API responde com falha', async () => {
    mockFetch({}, false, 500)
    await expect(getForecast({ latitude: 0, longitude: 0 })).rejects.toThrow('500')
  })
})
