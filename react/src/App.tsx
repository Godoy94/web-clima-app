import { useState } from 'react'
import { getForecast, searchCities, type City, type Forecast } from './api/weather'
import { CityList } from './components/CityList'
import { CurrentWeatherCard } from './components/CurrentWeatherCard'
import { DailyForecastList } from './components/DailyForecastList'
import { SearchForm } from './components/SearchForm'
import { Loading, StatusMessage } from './components/StatusMessage'

type Status = 'idle' | 'loading' | 'choosing' | 'ready' | 'not-found' | 'error'

export default function App() {
  const [status, setStatus] = useState<Status>('idle')
  const [cities, setCities] = useState<City[]>([])
  const [selectedCity, setSelectedCity] = useState<City | null>(null)
  const [forecast, setForecast] = useState<Forecast | null>(null)
  const [lastQuery, setLastQuery] = useState('')

  async function selectCity(city: City) {
    setSelectedCity(city)
    setStatus('loading')
    try {
      setForecast(await getForecast(city))
      setStatus('ready')
    } catch {
      setStatus('error')
    }
  }

  async function handleSearch(name: string) {
    setLastQuery(name)
    setStatus('loading')
    setForecast(null)
    setSelectedCity(null)
    try {
      const found = await searchCities(name)
      setCities(found)
      if (found.length === 0) setStatus('not-found')
      else if (found.length === 1) await selectCity(found[0])
      else setStatus('choosing')
    } catch {
      setStatus('error')
    }
  }

  function backToCities() {
    setForecast(null)
    setSelectedCity(null)
    setStatus('choosing')
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-sky-500 via-blue-600 to-indigo-800 px-4 py-10 text-white">
      <div className="mx-auto flex max-w-3xl flex-col gap-6">
        <header className="text-center">
          <p className="text-sm font-semibold uppercase tracking-widest text-sky-100">Versão React</p>
          <h1 className="mt-1 text-4xl font-bold sm:text-5xl">Clima Agora</h1>
          <p className="mt-2 text-sky-100">Previsão do tempo para qualquer cidade, com dados do Open-Meteo.</p>
        </header>

        <SearchForm loading={status === 'loading'} onSearch={handleSearch} />

        <section aria-live="polite" className="flex flex-col gap-6">
          {status === 'idle' && (
            <StatusMessage icon="🌎" title="Digite o nome de uma cidade para ver a previsão do tempo." />
          )}
          {status === 'loading' && <Loading />}
          {status === 'not-found' && (
            <StatusMessage role="alert" icon="🔎" title={`Nenhuma cidade encontrada para "${lastQuery}".`}>
              Confira a grafia e tente novamente.
            </StatusMessage>
          )}
          {status === 'error' && (
            <StatusMessage role="alert" variant="error" icon="⚠️" title="Não foi possível consultar a previsão agora.">
              Verifique sua conexão e tente novamente.
            </StatusMessage>
          )}
          {status === 'choosing' && <CityList cities={cities} onSelect={selectCity} />}
          {status === 'ready' && forecast && selectedCity && (
            <>
              <CurrentWeatherCard
                city={selectedCity}
                current={forecast.current}
                onChangeCity={cities.length > 1 ? backToCities : undefined}
              />
              <DailyForecastList days={forecast.days} />
            </>
          )}
        </section>

        <footer className="text-center text-sm text-sky-100">
          Dados:{' '}
          <a className="underline" href="https://open-meteo.com/" target="_blank" rel="noopener">
            Open-Meteo
          </a>{' '}
          · Feito por{' '}
          <a className="underline" href="https://github.com/Godoy94" target="_blank" rel="noopener">
            Gustavo Godoy
          </a>
        </footer>
      </div>
    </main>
  )
}
