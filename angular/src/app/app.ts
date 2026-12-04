import { DecimalPipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { describeWeather, formatDay } from './weather/weather-codes';
import { City, Forecast } from './weather/weather.models';
import { WeatherService } from './weather/weather.service';

type Status = 'idle' | 'loading' | 'choosing' | 'ready' | 'not-found' | 'error';

@Component({
  selector: 'app-root',
  imports: [DecimalPipe],
  templateUrl: './app.html',
})
export class App {
  private readonly weather = inject(WeatherService);

  protected readonly query = signal('');
  protected readonly status = signal<Status>('idle');
  protected readonly cities = signal<City[]>([]);
  protected readonly selectedCity = signal<City | null>(null);
  protected readonly forecast = signal<Forecast | null>(null);
  protected readonly lastQuery = signal('');

  protected readonly currentInfo = computed(() => {
    const forecast = this.forecast();
    return forecast ? describeWeather(forecast.current.weatherCode) : null;
  });

  protected readonly describeWeather = describeWeather;
  protected readonly formatDay = formatDay;

  protected onInput(event: Event): void {
    this.query.set((event.target as HTMLInputElement).value);
  }

  protected search(event?: Event): void {
    event?.preventDefault();
    const name = this.query().trim();
    if (name.length < 2) return;

    this.lastQuery.set(name);
    this.status.set('loading');
    this.forecast.set(null);
    this.selectedCity.set(null);

    this.weather.searchCities(name).subscribe({
      next: (cities) => {
        this.cities.set(cities);
        if (cities.length === 0) {
          this.status.set('not-found');
        } else if (cities.length === 1) {
          this.selectCity(cities[0]);
        } else {
          this.status.set('choosing');
        }
      },
      error: () => this.status.set('error'),
    });
  }

  protected selectCity(city: City): void {
    this.selectedCity.set(city);
    this.status.set('loading');
    this.weather.getForecast(city).subscribe({
      next: (forecast) => {
        this.forecast.set(forecast);
        this.status.set('ready');
      },
      error: () => this.status.set('error'),
    });
  }

  protected backToCities(): void {
    this.forecast.set(null);
    this.selectedCity.set(null);
    this.status.set('choosing');
  }

  protected cityLabel(city: City): string {
    return [city.admin1, city.country].filter(Boolean).join(', ');
  }
}
