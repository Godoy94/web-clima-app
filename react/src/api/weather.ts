export interface City {
  id: number
  name: string
  latitude: number
  longitude: number
  country: string
  admin1?: string
}

export interface CurrentWeather {
  temperature: number
  apparentTemperature: number
  humidity: number
  windSpeed: number
  weatherCode: number
}

export interface DailyForecast {
  date: string
  weatherCode: number
  min: number
  max: number
}

export interface Forecast {
  current: CurrentWeather
  days: DailyForecast[]
}

interface GeocodingResponse {
  results?: {
    id: number
    name: string
    latitude: number
    longitude: number
    country?: string
    admin1?: string
  }[]
}

interface ForecastResponse {
  current: {
    temperature_2m: number
    apparent_temperature: number
    relative_humidity_2m: number
    wind_speed_10m: number
    weather_code: number
  }
  daily: {
    time: string[]
    weather_code: number[]
    temperature_2m_max: number[]
    temperature_2m_min: number[]
  }
}

export const GEOCODING_URL = 'https://geocoding-api.open-meteo.com/v1/search'
export const FORECAST_URL = 'https://api.open-meteo.com/v1/forecast'

async function getJson<T>(url: string): Promise<T> {
  const response = await fetch(url)
  if (!response.ok) {
    throw new Error(`Falha na requisição (${response.status})`)
  }
  return (await response.json()) as T
}

/** Busca cidades pelo nome. Retorna lista vazia quando nada é encontrado. */
export async function searchCities(name: string): Promise<City[]> {
  const params = new URLSearchParams({ name: name.trim(), count: '8', language: 'pt', format: 'json' })
  const data = await getJson<GeocodingResponse>(`${GEOCODING_URL}?${params}`)
  return (data.results ?? []).map((result) => ({
    id: result.id,
    name: result.name,
    latitude: result.latitude,
    longitude: result.longitude,
    country: result.country ?? '',
    admin1: result.admin1,
  }))
}

/** Busca o tempo atual e a previsão dos próximos 5 dias (a partir de amanhã). */
export async function getForecast(city: Pick<City, 'latitude' | 'longitude'>): Promise<Forecast> {
  const params = new URLSearchParams({
    latitude: String(city.latitude),
    longitude: String(city.longitude),
    current: 'temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,weather_code',
    daily: 'weather_code,temperature_2m_max,temperature_2m_min',
    timezone: 'auto',
    forecast_days: '6',
  })
  const data = await getJson<ForecastResponse>(`${FORECAST_URL}?${params}`)
  return {
    current: {
      temperature: data.current.temperature_2m,
      apparentTemperature: data.current.apparent_temperature,
      humidity: data.current.relative_humidity_2m,
      windSpeed: data.current.wind_speed_10m,
      weatherCode: data.current.weather_code,
    },
    days: data.daily.time.slice(1, 6).map((date, index) => ({
      date,
      weatherCode: data.daily.weather_code[index + 1],
      max: data.daily.temperature_2m_max[index + 1],
      min: data.daily.temperature_2m_min[index + 1],
    })),
  }
}
