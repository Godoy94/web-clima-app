export interface WeatherInfo {
  label: string;
  icon: string;
}

/** Converte os códigos WMO usados pelo Open-Meteo em rótulos em português e ícones. */
export function describeWeather(code: number): WeatherInfo {
  if (code === 0) return { label: 'Céu limpo', icon: '☀️' };
  if (code === 1) return { label: 'Predominantemente limpo', icon: '🌤️' };
  if (code === 2) return { label: 'Parcialmente nublado', icon: '⛅' };
  if (code === 3) return { label: 'Nublado', icon: '☁️' };
  if (code === 45 || code === 48) return { label: 'Neblina', icon: '🌫️' };
  if (code >= 51 && code <= 57) return { label: 'Garoa', icon: '🌦️' };
  if (code === 61) return { label: 'Chuva fraca', icon: '🌧️' };
  if (code === 63) return { label: 'Chuva moderada', icon: '🌧️' };
  if (code === 65 || code === 66 || code === 67) return { label: 'Chuva forte', icon: '🌧️' };
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) return { label: 'Neve', icon: '❄️' };
  if (code >= 80 && code <= 82) return { label: 'Pancadas de chuva', icon: '🌦️' };
  if (code === 95) return { label: 'Trovoadas', icon: '⛈️' };
  if (code === 96 || code === 99) return { label: 'Trovoadas com granizo', icon: '⛈️' };
  return { label: 'Condição desconhecida', icon: '🌡️' };
}

/** Recebe uma data no formato AAAA-MM-DD e devolve algo como "sáb., 05/12". */
export function formatDay(isoDate: string): string {
  const [year, month, day] = isoDate.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  const weekday = new Intl.DateTimeFormat('pt-BR', { weekday: 'short' }).format(date);
  return `${weekday} ${String(day).padStart(2, '0')}/${String(month).padStart(2, '0')}`;
}
