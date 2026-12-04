import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { FORECAST_URL, GEOCODING_URL, WeatherService } from './weather.service';
import { ForecastResponse } from './weather.models';

const forecastResponse: ForecastResponse = {
  current: {
    temperature_2m: 25.6,
    apparent_temperature: 26.1,
    relative_humidity_2m: 62,
    wind_speed_10m: 10.4,
    weather_code: 2,
  },
  daily: {
    time: ['2026-12-04', '2026-12-05', '2026-12-06', '2026-12-07', '2026-12-08', '2026-12-09'],
    weather_code: [3, 80, 95, 95, 55, 0],
    temperature_2m_max: [26, 21, 24, 25, 27, 28],
    temperature_2m_min: [16, 17, 17, 19, 19, 18],
  },
};

describe('WeatherService', () => {
  let service: WeatherService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(WeatherService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('busca cidades em português e converte o resultado', () => {
    let cities: unknown;
    service.searchCities(' Campinas ').subscribe((result) => (cities = result));

    const req = http.expectOne((r) => r.url === GEOCODING_URL);
    expect(req.request.params.get('name')).toBe('Campinas');
    expect(req.request.params.get('language')).toBe('pt');
    req.flush({
      results: [
        { id: 1, name: 'Campinas', latitude: -22.9, longitude: -47.06, country: 'Brasil', admin1: 'São Paulo' },
      ],
    });

    expect(cities).toEqual([
      { id: 1, name: 'Campinas', latitude: -22.9, longitude: -47.06, country: 'Brasil', admin1: 'São Paulo' },
    ]);
  });

  it('retorna lista vazia quando a API não encontra a cidade', () => {
    let cities: unknown;
    service.searchCities('xyzxyz').subscribe((result) => (cities = result));
    http.expectOne((r) => r.url === GEOCODING_URL).flush({ generationtime_ms: 0.1 });
    expect(cities).toEqual([]);
  });

  it('monta a previsão atual e dos próximos 5 dias', () => {
    let forecast: any;
    service.getForecast({ latitude: -22.9, longitude: -47.06 }).subscribe((result) => (forecast = result));

    const req = http.expectOne((r) => r.url === FORECAST_URL);
    expect(req.request.params.get('latitude')).toBe('-22.9');
    expect(req.request.params.get('timezone')).toBe('auto');
    req.flush(forecastResponse);

    expect(forecast.current).toEqual({
      temperature: 25.6,
      apparentTemperature: 26.1,
      humidity: 62,
      windSpeed: 10.4,
      weatherCode: 2,
    });
    expect(forecast.days).toHaveLength(5);
    expect(forecast.days[0]).toEqual({ date: '2026-12-05', weatherCode: 80, max: 21, min: 17 });
  });

  it('propaga o erro quando a API falha', () => {
    let failed = false;
    service.getForecast({ latitude: 0, longitude: 0 }).subscribe({ error: () => (failed = true) });
    http.expectOne((r) => r.url === FORECAST_URL).flush('erro', { status: 500, statusText: 'Server Error' });
    expect(failed).toBe(true);
  });
});
