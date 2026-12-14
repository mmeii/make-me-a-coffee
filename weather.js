// The local weather, from Open-Meteo (free, no key). Only asked for when the visitor opts in.
const API = 'https://api.open-meteo.com/v1/forecast';

const HOT = 22; // °C and up: something cold
const COLD = 14; // °C and down: something hot

// WMO weather codes, roughly grouped.
function sky(code) {
  if (code === 0) return 'clear';
  if (code <= 3) return 'cloudy';
  if (code <= 48) return 'foggy';
  if (code <= 67 || (code >= 80 && code <= 82)) return 'rainy';
  if (code <= 86) return 'snowy';
  return 'stormy';
}

export async function weatherHere() {
  const { coords } = await new Promise((resolve, reject) =>
    navigator.geolocation.getCurrentPosition(resolve, reject, { timeout: 10000, maximumAge: 30 * 60 * 1000 }),
  );
  // One decimal place is about 10 km: enough for the weather, without sharing where you are exactly.
  const query = new URLSearchParams({
    latitude: coords.latitude.toFixed(1),
    longitude: coords.longitude.toFixed(1),
    current: 'temperature_2m,weather_code',
  });
  const response = await fetch(`${API}?${query}`, { signal: AbortSignal.timeout(10000) });
  if (!response.ok) throw new Error(`Weather ${response.status}`);
  const { current } = await response.json();
  return { celsius: current.temperature_2m, sky: sky(current.weather_code) };
}

export function suits({ ice, scoop }, celsius) {
  if (celsius >= HOT) return Boolean(ice || scoop);
  if (celsius <= COLD) return !ice && !scoop;
  return true;
}

export function summary({ celsius, sky }) {
  const american = new Intl.Locale(navigator.language).maximize().region === 'US';
  const degrees = american ? `${Math.round(celsius * 1.8 + 32)}°F` : `${Math.round(celsius)}°C`;
  const leaning = celsius >= HOT ? 'iced it is' : celsius <= COLD ? 'something warm' : 'anything goes';
  return `${degrees} and ${sky}: ${leaning}`;
}
