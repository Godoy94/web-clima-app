import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import { City, Forecast, ForecastResponse, GeocodingResponse } from './weather.models';

export const GEOCODING_URL = 'https://geocoding-api.open-meteo.com/v1/search';
export const FORECAST_URL = 'https://api.open-meteo.com/v1/forecast';

@Injectable({ providedIn: 'root' })
export class WeatherService {
  private readonly http = inject(HttpClient);

  /** Busca cidades pelo nome. Retorna lista vazia quando nada é encontrado. */
  searchCities(name: string): Observable<City[]> {
    return this.http
      .get<GeocodingResponse>(GEOCODING_URL, {
        params: { name: name.trim(), count: 8, language: 'pt', format: 'json' },
      })
      .pipe(
        map((response) =>
          (response.results ?? []).map((result) => ({
            id: result.id,
            name: result.name,
            latitude: result.latitude,
            longitude: result.longitude,
            country: result.country ?? '',
            admin1: result.admin1,
          })),
        ),
      );
  }

  /** Busca o tempo atual e a previsão dos próximos 5 dias (a partir de amanhã). */
  getForecast(city: Pick<City, 'latitude' | 'longitude'>): Observable<Forecast> {
    return this.http
      .get<ForecastResponse>(FORECAST_URL, {
        params: {
          latitude: city.latitude,
          longitude: city.longitude,
          current:
            'temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,weather_code',
          daily: 'weather_code,temperature_2m_max,temperature_2m_min',
          timezone: 'auto',
          forecast_days: 6,
        },
      })
      .pipe(
        map((response) => ({
          current: {
            temperature: response.current.temperature_2m,
            apparentTemperature: response.current.apparent_temperature,
            humidity: response.current.relative_humidity_2m,
            windSpeed: response.current.wind_speed_10m,
            weatherCode: response.current.weather_code,
          },
          days: response.daily.time.slice(1, 6).map((date, index) => ({
            date,
            weatherCode: response.daily.weather_code[index + 1],
            max: response.daily.temperature_2m_max[index + 1],
            min: response.daily.temperature_2m_min[index + 1],
          })),
        })),
      );
  }
}
