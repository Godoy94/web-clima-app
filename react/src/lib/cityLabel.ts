import type { City } from '../api/weather'

export function cityLabel(city: City): string {
  return [city.admin1, city.country].filter(Boolean).join(', ')
}
