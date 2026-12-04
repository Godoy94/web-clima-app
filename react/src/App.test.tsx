import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import App from './App'
import * as api from './api/weather'
import type { City, Forecast } from './api/weather'

vi.mock('./api/weather', async (importOriginal) => {
  const original = await importOriginal<typeof import('./api/weather')>()
  return { ...original, searchCities: vi.fn(), getForecast: vi.fn() }
})

const searchCities = vi.mocked(api.searchCities)
const getForecast = vi.mocked(api.getForecast)

const campinas: City = { id: 1, name: 'Campinas', latitude: -22.9, longitude: -47.06, country: 'Brasil', admin1: 'São Paulo' }
const campinasPt: City = { id: 2, name: 'Campinas', latitude: 41.1, longitude: -8.6, country: 'Portugal', admin1: 'Porto' }

const forecast: Forecast = {
  current: { temperature: 25.6, apparentTemperature: 27, humidity: 62, windSpeed: 10.4, weatherCode: 0 },
  days: [
    { date: '2026-12-05', weatherCode: 80, max: 21, min: 17 },
    { date: '2026-12-06', weatherCode: 95, max: 24, min: 17 },
    { date: '2026-12-07', weatherCode: 3, max: 25, min: 19 },
    { date: '2026-12-08', weatherCode: 55, max: 27, min: 19 },
    { date: '2026-12-09', weatherCode: 0, max: 28, min: 18 },
  ],
}

async function searchFor(text: string) {
  const user = userEvent.setup()
  await user.type(screen.getByLabelText('Cidade'), text)
  await user.click(screen.getByRole('button', { name: 'Buscar' }))
  return user
}

describe('App', () => {
  beforeEach(() => {
    searchCities.mockReset()
    getForecast.mockReset()
  })

  it('mostra o estado vazio ao abrir', () => {
    render(<App />)
    expect(screen.getByText(/Digite o nome de uma cidade/)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Buscar' })).toBeDisabled()
  })

  it('mostra a previsão direto quando só existe uma cidade', async () => {
    searchCities.mockResolvedValue([campinas])
    getForecast.mockResolvedValue(forecast)
    render(<App />)

    await searchFor('Campinas')

    expect(await screen.findByTestId('current-temp')).toHaveTextContent('26°C')
    expect(getForecast).toHaveBeenCalledWith(campinas)
    expect(screen.getByText('Céu limpo')).toBeInTheDocument()
    expect(screen.getByText('62%')).toBeInTheDocument()
    expect(screen.getAllByTestId('day')).toHaveLength(5)
  })

  it('deixa o usuário escolher quando há várias cidades', async () => {
    searchCities.mockResolvedValue([campinas, campinasPt])
    getForecast.mockResolvedValue(forecast)
    render(<App />)

    const user = await searchFor('Campinas')
    expect(await screen.findByText('Encontramos 2 cidades. Qual delas?')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /Portugal/ }))

    expect(getForecast).toHaveBeenCalledWith(campinasPt)
    expect(await screen.findByRole('button', { name: 'Trocar cidade' })).toBeInTheDocument()
  })

  it('avisa quando a cidade não existe', async () => {
    searchCities.mockResolvedValue([])
    render(<App />)
    await searchFor('Xyzxyz')
    expect(await screen.findByRole('alert')).toHaveTextContent('Nenhuma cidade encontrada para "Xyzxyz"')
  })

  it('mostra mensagem de erro quando a API falha', async () => {
    searchCities.mockRejectedValue(new Error('falhou'))
    render(<App />)
    await searchFor('Campinas')
    expect(await screen.findByRole('alert')).toHaveTextContent('Não foi possível consultar a previsão')
  })
})
