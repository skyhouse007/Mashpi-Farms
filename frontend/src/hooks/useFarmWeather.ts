import { useEffect, useState } from 'react';
import { FARM_COORDS } from '../data/nearbyVisitPlaces';

export type WeatherDay = {
  date: string;
  dayLabel: string;
  maxC: number;
  weatherCode: number;
};

export type FarmWeather = {
  currentC: number;
  currentLabel: string;
  currentWeatherCode: number;
  daily: WeatherDay[];
};

function describeWeather(code: number): string {
  if (code === 0) return 'Clear';
  if (code === 1) return 'Mostly clear';
  if (code === 2) return 'Partly cloudy';
  if (code === 3) return 'Overcast';
  if (code >= 51 && code <= 67) return 'Drizzle';
  if (code >= 71 && code <= 77) return 'Snow';
  if (code >= 80 && code <= 82) return 'Rain showers';
  if (code >= 95) return 'Thunderstorm';
  return 'Mostly cloudy';
}

function dayShort(isoDate: string) {
  return new Date(isoDate).toLocaleDateString('en-IN', { weekday: 'short', timeZone: 'Asia/Kolkata' });
}

export function useFarmWeather() {
  const [weather, setWeather] = useState<FarmWeather | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const { lat, lng } = FARM_COORDS;
    const url =
      `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}` +
      '&current=temperature_2m,weather_code&daily=weather_code,temperature_2m_max&timezone=Asia%2FKolkata&forecast_days=8';

    fetch(url)
      .then((r) => {
        if (!r.ok) throw new Error('Weather unavailable');
        return r.json();
      })
      .then((data) => {
        const daily: WeatherDay[] = (data.daily?.time as string[]).map((date, i) => ({
          date,
          dayLabel: dayShort(date),
          maxC: Math.round(data.daily.temperature_2m_max[i] as number),
          weatherCode: data.daily.weather_code[i] as number,
        }));
        const currentWeatherCode = data.current.weather_code as number;
        setWeather({
          currentC: Math.round(data.current.temperature_2m as number),
          currentLabel: describeWeather(currentWeatherCode),
          currentWeatherCode,
          daily,
        });
        setError('');
      })
      .catch(() => setError('Could not load live weather'))
      .finally(() => setLoading(false));
  }, []);

  return { weather, loading, error };
}