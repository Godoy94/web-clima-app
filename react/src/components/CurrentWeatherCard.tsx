import type { City, CurrentWeather } from '../api/weather'
import { cityLabel } from '../lib/cityLabel'
import { describeWeather } from '../lib/weatherCodes'

interface Props {
  city: City
  current: CurrentWeather
  onChangeCity?: () => void
}

const round = (value: number) => Math.round(value)

export function CurrentWeatherCard({ city, current, onChangeCity }: Props) {
  const info = describeWeather(current.weatherCode)
  return (
    <article aria-labelledby="current-title" className="rounded-2xl bg-white/15 p-6 shadow-lg backdrop-blur">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 id="current-title" className="text-2xl font-bold">
            {city.name}
          </h2>
          <p className="text-sky-100">{cityLabel(city)}</p>
        </div>
        {onChangeCity && (
          <button
            type="button"
            onClick={onChangeCity}
            className="rounded-lg px-3 py-1 text-sm underline underline-offset-4 hover:bg-white/10"
          >
            Trocar cidade
          </button>
        )}
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-6">
        <span className="text-7xl" aria-hidden="true">
          {info.icon}
        </span>
        <div>
          <p className="text-6xl font-bold" data-testid="current-temp">
            {round(current.temperature)}°C
          </p>
          <p className="text-lg">{info.label}</p>
        </div>
      </div>
      <dl className="mt-6 grid grid-cols-3 gap-3 text-center">
        <div className="rounded-xl bg-white/10 p-3">
          <dt className="text-xs uppercase tracking-wide text-sky-100">Sensação</dt>
          <dd className="text-xl font-semibold">{round(current.apparentTemperature)}°C</dd>
        </div>
        <div className="rounded-xl bg-white/10 p-3">
          <dt className="text-xs uppercase tracking-wide text-sky-100">Umidade</dt>
          <dd className="text-xl font-semibold">{current.humidity}%</dd>
        </div>
        <div className="rounded-xl bg-white/10 p-3">
          <dt className="text-xs uppercase tracking-wide text-sky-100">Vento</dt>
          <dd className="text-xl font-semibold">{round(current.windSpeed)} km/h</dd>
        </div>
      </dl>
    </article>
  )
}
