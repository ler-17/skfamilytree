import { useEffect, useState } from 'react';

const LAT = 47.6080, LON = -122.3352;
const URL = 
    `https://api.open-meteo.com/v1/forecast?latitude=${LAT}&longitude=${LON}&current=is_day,weather_code&timezone=auto`;

function skyFromCode(code) {
  if (code <= 2) return 'clear'; 
  if (code === 3 || code === 45 || code === 48) return 'cloudy';
  return 'wet'; 
}

export default function useWeather() {
  const [w, setW] = useState(() => ({
    isDay: !window.matchMedia('(prefers-color-scheme: dark)').matches,
    sky: 'neutral',
  }));

  useEffect(() => {
    let off = false;
    const load = async () => {
      try {
        const r = await fetch(URL);
        if (!r.ok) throw new Error(r.status);
        const { current } = await r.json();
        if (!off) setW({ isDay: current.is_day === 1, sky: skyFromCode(current.weather_code) });
      } catch { }
    };
    load();
    const t = setInterval(load, 15 * 60 * 1000);   // refresh every 15 min
    return () => { off = true; clearInterval(t); };
  }, []);

  const q = new URLSearchParams(window.location.search);
  return {
    isDay: q.get('time') ? q.get('time') === 'day' : w.isDay,
    sky: q.get('sky') || w.sky,
  };
}
