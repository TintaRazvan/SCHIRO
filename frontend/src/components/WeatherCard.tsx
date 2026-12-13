
import { useEffect, useState } from "react";
import {
  Cloud,
  CloudFog,
  CloudDrizzle,
  CloudRain,
  CloudSnow,
  CloudSun,
  Sun,
  Wind,
  Snowflake,
} from "lucide-react";

import "./WeatherCard.css";

interface Props {
  resortName: string;
  latitude: number;
  longitude: number;
}

interface WeatherData {
  temperature: number;
  windSpeed: number;
  snowfall: number;
  weatherCode: number;
  forecast: {
    day: string;
    min: number;
    max: number;
    weatherCode: number;
  }[];
}

const weatherDescriptions: Record<number, string> = {
  0: "Cer senin",
  1: "Predominant senin",
  2: "Parțial noros",
  3: "Noros",
  45: "Ceață",
  48: "Ceață cu depuneri",
  51: "Burniță ușoară",
  53: "Burniță moderată",
  55: "Burniță densă",
  56: "Burniță înghețată",
  57: "Burniță înghețată",
  61: "Ploaie ușoară",
  63: "Ploaie moderată",
  65: "Ploaie puternică",
  66: "Ploaie înghețată",
  67: "Ploaie înghețată",
  71: "Ninsoare ușoară",
  73: "Ninsoare moderată",
  75: "Ninsoare abundentă",
  77: "Fulgi de zăpadă",
  80: "Averse de ploaie",
  81: "Averse moderate",
  82: "Averse puternice",
  85: "Averse de ninsoare",
  86: "Averse abundente de ninsoare",
  95: "Furtună",
  96: "Furtună cu grindină",
  99: "Furtună cu grindină",
};

function getWeatherIcon(code: number) {
  if (code === 0) return <Sun size={45} strokeWidth={1.5} />;
  if (code === 1 || code === 2) return <CloudSun size={45} strokeWidth={1.5} />;
  if (code === 3) return <Cloud size={45} strokeWidth={1.5} />;
  if (code === 45 || code === 48) return <CloudFog size={45} strokeWidth={1.5} />;
  if (code >= 51 && code <= 57) return <CloudDrizzle size={45} strokeWidth={1.5} />;
  if (code >= 61 && code <= 67) return <CloudRain size={45} strokeWidth={1.5} />;
  if (code >= 71 && code <= 77) return <Snowflake size={45} strokeWidth={1.5} />;
  if (code >= 80 && code <= 82) return <CloudRain size={45} strokeWidth={1.5} />;
  if (code === 85 || code === 86) return <CloudSnow size={45} strokeWidth={1.5} />;
  if (code >= 95) return <CloudRain size={45} strokeWidth={1.5} />;

  return <Cloud size={45} strokeWidth={1.5} />;
}

export default function WeatherCard({
  resortName,
  latitude,
  longitude,
}: Props) {
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    const controller = new AbortController();

    async function fetchWeather() {
      try {
        setLoading(true);
        setError(false);

        const params = new URLSearchParams({
          latitude: String(latitude),
          longitude: String(longitude),
          current: "temperature_2m,weather_code,wind_speed_10m",
          daily:
            "weather_code,temperature_2m_max,temperature_2m_min,snowfall_sum",
          forecast_days: "5",
          timezone: "auto",
        });

        const response = await fetch(
          `https://api.open-meteo.com/v1/forecast?${params}`,
          { signal: controller.signal }
        );

        if (!response.ok) {
          throw new Error("Nu s-au putut încărca datele meteo.");
        }

        const data = await response.json();

        const forecast = data.daily.time.map(
          (date: string, index: number) => ({
            day: new Intl.DateTimeFormat("ro-RO", {
              weekday: "short",
              timeZone: "UTC",
            }).format(new Date(`${date}T12:00:00Z`)),
            min: Math.round(data.daily.temperature_2m_min[index]),
            max: Math.round(data.daily.temperature_2m_max[index]),
            weatherCode: data.daily.weather_code[index],
          })
        );

        setWeather({
          temperature: Math.round(data.current.temperature_2m),
          windSpeed: Math.round(data.current.wind_speed_10m),
          snowfall: Number(data.daily.snowfall_sum[0] ?? 0),
          weatherCode: data.current.weather_code,
          forecast,
        });
      } catch (err) {
        if (err instanceof Error && err.name === "AbortError") {
          return;
        }

        setError(true);
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    fetchWeather();

    return () => controller.abort();
  }, [latitude, longitude]);

  if (loading) {
    return (
      <div className="weather-card weather-unavailable">
        <span>VREME ÎN {resortName.toUpperCase()}</span>
        <Cloud size={35} />
        <p>Se încarcă prognoza meteo...</p>
      </div>
    );
  }

  if (error || !weather) {
    return (
      <div className="weather-card weather-unavailable">
        <span>VREME ÎN {resortName.toUpperCase()}</span>
        <CloudFog size={35} />
        <p>Prognoza meteo nu este disponibilă momentan.</p>
      </div>
    );
  }

  return (
    <div className="weather-card">
      <div className="weather-card-heading">
        VREME ÎN {resortName.toUpperCase()}
      </div>

      <div className="weather-current">
        <div className="weather-current-icon">
          {getWeatherIcon(weather.weatherCode)}
        </div>

        <div>
          <strong>{weather.temperature}°C</strong>
          <p>
            {weatherDescriptions[weather.weatherCode] ?? "Condiții meteo"}
          </p>
          <span>
            <Wind size={13} />
            {weather.windSpeed} km/h vânt
          </span>
        </div>
      </div>

      <div className="weather-extra">
        <Snowflake size={15} />
        Ninsoare azi: {weather.snowfall.toFixed(1)} cm
      </div>

      <div className="weather-forecast">
        {weather.forecast.map((day) => (
          <div className="weather-forecast-row" key={day.day}>
            <strong>{day.day}</strong>

            {getWeatherIcon(day.weatherCode)}

            <span>
              {day.min}° / {day.max}°
            </span>
          </div>
        ))}
      </div>

      <p className="weather-demo-note">
        Prognoză furnizată de Open-Meteo.
      </p>
    </div>
  );
}
