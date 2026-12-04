import type { DailyForecast } from '../api/weather'
import { describeWeather, formatDay } from '../lib/weatherCodes'

export function DailyForecastList({ days }: { days: DailyForecast[] }) {
  return (
    <section aria-labelledby="next-days-title">
      <h2 id="next-days-title" className="mb-3 text-lg font-semibold">
        Próximos 5 dias
      </h2>
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-5">
        {days.map((day) => {
          const info = describeWeather(day.weatherCode)
          return (
            <li key={day.date} data-testid="day" className="rounded-2xl bg-white/15 p-4 text-center shadow backdrop-blur">
              <p className="text-sm font-medium capitalize text-sky-100">{formatDay(day.date)}</p>
              <p className="my-2 text-4xl" role="img" aria-label={info.label}>
                {info.icon}
              </p>
              <p className="text-sm">
                <span className="font-semibold">{Math.round(day.max)}°</span>
                <span className="text-sky-200"> / {Math.round(day.min)}°</span>
              </p>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
