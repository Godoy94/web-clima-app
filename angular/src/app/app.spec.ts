import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of, throwError } from 'rxjs';
import { App } from './app';
import { City, Forecast } from './weather/weather.models';
import { WeatherService } from './weather/weather.service';

const campinas: City = { id: 1, name: 'Campinas', latitude: -22.9, longitude: -47.06, country: 'Brasil', admin1: 'São Paulo' };
const campinasPt: City = { id: 2, name: 'Campinas', latitude: 41.1, longitude: -8.6, country: 'Portugal', admin1: 'Porto' };

const forecast: Forecast = {
  current: { temperature: 25.6, apparentTemperature: 27, humidity: 62, windSpeed: 10.4, weatherCode: 0 },
  days: [
    { date: '2026-12-05', weatherCode: 80, max: 21, min: 17 },
    { date: '2026-12-06', weatherCode: 95, max: 24, min: 17 },
    { date: '2026-12-07', weatherCode: 3, max: 25, min: 19 },
    { date: '2026-12-08', weatherCode: 55, max: 27, min: 19 },
    { date: '2026-12-09', weatherCode: 0, max: 28, min: 18 },
  ],
};

describe('App', () => {
  let fixture: ComponentFixture<App>;
  let element: HTMLElement;
  const weather = { searchCities: vi.fn(), getForecast: vi.fn() };

  async function searchFor(text: string) {
    const input = element.querySelector<HTMLInputElement>('#city')!;
    input.value = text;
    input.dispatchEvent(new Event('input'));
    await fixture.whenStable();
    element.querySelector<HTMLButtonElement>('button[type=submit]')!.click();
    await fixture.whenStable();
  }

  beforeEach(async () => {
    weather.searchCities.mockReset();
    weather.getForecast.mockReset();
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [{ provide: WeatherService, useValue: weather }],
    }).compileComponents();
    fixture = TestBed.createComponent(App);
    element = fixture.nativeElement;
    await fixture.whenStable();
  });

  it('mostra o estado vazio ao abrir', () => {
    expect(element.querySelector('[data-testid=empty-state]')?.textContent).toContain('Digite o nome de uma cidade');
    expect(element.querySelector<HTMLButtonElement>('button[type=submit]')!.disabled).toBe(true);
  });

  it('mostra a previsão direto quando só existe uma cidade', async () => {
    weather.searchCities.mockReturnValue(of([campinas]));
    weather.getForecast.mockReturnValue(of(forecast));

    await searchFor('Campinas');

    expect(weather.getForecast).toHaveBeenCalledWith(campinas);
    expect(element.querySelector('[data-testid=current-temp]')?.textContent).toContain('26°C');
    expect(element.textContent).toContain('Céu limpo');
    expect(element.textContent).toContain('62%');
    expect(element.querySelectorAll('[data-testid=day]')).toHaveLength(5);
  });

  it('deixa o usuário escolher quando há várias cidades', async () => {
    weather.searchCities.mockReturnValue(of([campinas, campinasPt]));
    weather.getForecast.mockReturnValue(of(forecast));

    await searchFor('Campinas');
    expect(element.textContent).toContain('Encontramos 2 cidades');

    const options = Array.from(element.querySelectorAll<HTMLButtonElement>('ul button'));
    options.find((b) => b.textContent?.includes('Portugal'))!.click();
    await fixture.whenStable();

    expect(weather.getForecast).toHaveBeenCalledWith(campinasPt);
    expect(element.textContent).toContain('Trocar cidade');
  });

  it('avisa quando a cidade não existe', async () => {
    weather.searchCities.mockReturnValue(of([]));
    await searchFor('Xyzxyz');
    expect(element.querySelector('[role=alert]')?.textContent).toContain('Nenhuma cidade encontrada para "Xyzxyz"');
  });

  it('mostra mensagem de erro quando a API falha', async () => {
    weather.searchCities.mockReturnValue(throwError(() => new Error('falhou')));
    await searchFor('Campinas');
    expect(element.querySelector('[role=alert]')?.textContent).toContain('Não foi possível consultar a previsão');
  });
});
