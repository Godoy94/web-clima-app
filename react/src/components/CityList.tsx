import type { City } from '../api/weather'
import { cityLabel } from '../lib/cityLabel'

interface Props {
  cities: City[]
  onSelect: (city: City) => void
}

export function CityList({ cities, onSelect }: Props) {
  return (
    <div className="rounded-2xl bg-white/10 p-4">
      <h2 className="mb-3 text-lg font-semibold">Encontramos {cities.length} cidades. Qual delas?</h2>
      <ul className="grid gap-2 sm:grid-cols-2">
        {cities.map((city) => (
          <li key={city.id}>
            <button
              type="button"
              onClick={() => onSelect(city)}
              className="w-full rounded-xl bg-white/90 px-4 py-3 text-left text-slate-800 transition hover:bg-white focus:outline-none focus:ring-4 focus:ring-sky-300"
            >
              <span className="block font-semibold">{city.name}</span>
              <span className="block text-sm text-slate-500">{cityLabel(city)}</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}
