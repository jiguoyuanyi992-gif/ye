"use client";

import { useState, useEffect, useRef } from "react";
import { GlassCard } from "./glass-card";
import { Sun, Cloud, CloudRain, CloudSnow, CloudLightning, CloudFog } from "lucide-react";

const WEATHER_KEY = "nl-weather-cache";
const CACHE_MS = 30 * 60 * 1000;
const FALLBACK_LAT = 29.558;
const FALLBACK_LON = 103.758;

function getIcon(c: number) {
  if (c === 0) return <Sun size={22} className="text-[#E8A87C]" />;
  if (c <= 3) return <Cloud size={22} className="text-[#7A8F7A]" />;
  if (c <= 48) return <CloudFog size={22} className="text-[#7A8F7A]" />;
  if (c <= 82) return <CloudRain size={22} className="text-[#7EC8E3]" />;
  if (c <= 77) return <CloudSnow size={22} className="text-[#7EC8E3]" />;
  return <CloudLightning size={22} className="text-[#E8A87C]" />;
}

function getDesc(c: number) {
  if (c === 0) return "晴朗";
  if (c <= 1) return "晴";
  if (c <= 2) return "多云";
  if (c <= 3) return "阴天";
  if (c <= 48) return "有雾";
  if (c <= 67) return "下雨";
  if (c <= 77) return "下雪";
  if (c <= 82) return "阵雨";
  return "雷暴";
}

export function WeatherCard() {
  const [weather, setWeather] = useState<{ temp: number; feels: number; code: number; humidity: number } | null>(null);
  const [done, setDone] = useState(false);
  const [failed, setFailed] = useState(false);
  const mounted = useRef(true);

  useEffect(() => {
    return () => { mounted.current = false; };
  }, []);

  useEffect(() => {
    // 1. Check cache first
    try {
      const raw = localStorage.getItem(WEATHER_KEY);
      if (raw) {
        const { d, t } = JSON.parse(raw);
        if (Date.now() - t < CACHE_MS) {
          setWeather(d);
          setDone(true);
          return;
        }
      }
    } catch {}

    let geoDone = false;

    const fetchWeather = (lat: number, lon: number) => {
      const controller = new AbortController();
      const fetchTimeout = setTimeout(() => controller.abort(), 5000);

      fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,apparent_temperature,weather_code,relative_humidity_2m&timezone=auto`,
        { signal: controller.signal }
      )
        .then((r) => r.json())
        .then((d) => {
          clearTimeout(fetchTimeout);
          if (!mounted.current) return;
          const data = {
            temp: Math.round(d.current.temperature_2m),
            feels: Math.round(d.current.apparent_temperature),
            code: d.current.weather_code,
            humidity: d.current.relative_humidity_2m,
          };
          setWeather(data);
          try { localStorage.setItem(WEATHER_KEY, JSON.stringify({ d: data, t: Date.now() })); } catch {}
          setDone(true);
        })
        .catch((e) => {
          clearTimeout(fetchTimeout);
          console.error("Weather fetch failed:", e?.message || e);
          setFailed(true);
          setDone(true);
        });
    };

    const finishFail = (err: string) => {
      if (geoDone) return;
      geoDone = true;
      console.error("Weather error:", err);
      // Fallback to default city coordinates instead of giving up
      fetchWeather(FALLBACK_LAT, FALLBACK_LON);
    };

    // 2. No geolocation at all — use fallback
    if (!navigator.geolocation) {
      fetchWeather(FALLBACK_LAT, FALLBACK_LON);
      return;
    }

    // 3. Safety timeout (10s max for locating)
    const geoGuard = setTimeout(() => {
      if (!geoDone) {
        geoDone = true;
        fetchWeather(FALLBACK_LAT, FALLBACK_LON);
      }
    }, 10000);

    // 4. Try user location
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        if (geoDone) return;
        geoDone = true;
        clearTimeout(geoGuard);
        fetchWeather(pos.coords.latitude, pos.coords.longitude);
      },
      (e) => {
        clearTimeout(geoGuard);
        finishFail(`geo error: ${e?.message || e?.code || "unknown"}`);
      },
      { timeout: 8000, enableHighAccuracy: false }
    );
  }, []);

  if (!done) return null;
  if (failed || !weather) return null;

  return (
    <GlassCard className="mb-4">
      <div className="flex items-center gap-3">
        {getIcon(weather.code)}
        <div className="flex-1">
          <div className="flex items-baseline gap-1">
            <span className="text-xl font-bold text-[#4A5D4A]">{weather.temp}°</span>
            <span className="text-xs text-[#7A8F7A]">体感 {weather.feels}°</span>
          </div>
          <p className="text-xs text-[#7A8F7A]">{getDesc(weather.code)} · 湿度 {weather.humidity}%</p>
        </div>
      </div>
    </GlassCard>
  );
}

