import type { SearchCriteria } from "../types";
import { MUSASHINO_CENTER } from "../data/constants";

type WeatherCondition = SearchCriteria["weather"];

interface OpenMeteoForecast {
  hourly?: {
    time?: string[];
    temperature_2m?: number[];
    apparent_temperature?: number[];
    precipitation_probability?: number[];
    weather_code?: number[];
  };
}

export interface WeatherSuggestion {
  condition: WeatherCondition;
  label: string;
  summary: string;
  temperatureC?: number;
  apparentTemperatureC?: number;
  precipitationProbability?: number;
  sourceName: string;
}

const forecastUrl = new URL("https://api.open-meteo.com/v1/forecast");
forecastUrl.searchParams.set("latitude", String(MUSASHINO_CENTER.latitude));
forecastUrl.searchParams.set("longitude", String(MUSASHINO_CENTER.longitude));
forecastUrl.searchParams.set("hourly", "temperature_2m,apparent_temperature,precipitation_probability,weather_code");
forecastUrl.searchParams.set("timezone", "Asia/Tokyo");
forecastUrl.searchParams.set("forecast_days", "7");

export async function fetchMusashinoWeather(requestedDate: string, requestedTime: string) {
  const response = await fetch(forecastUrl.toString());
  if (!response.ok) throw new Error("weather_fetch_failed");
  const forecast = (await response.json()) as OpenMeteoForecast;
  return suggestWeatherCondition(forecast, requestedDate, requestedTime);
}

export function suggestWeatherCondition(
  forecast: OpenMeteoForecast,
  requestedDate: string,
  requestedTime: string
): WeatherSuggestion | null {
  const hourly = forecast.hourly;
  if (!hourly?.time?.length) return null;
  const index = findNearestForecastIndex(hourly.time, requestedDate, requestedTime);
  if (index < 0) return null;

  const temperatureC = hourly.temperature_2m?.[index];
  const apparentTemperatureC = hourly.apparent_temperature?.[index] ?? temperatureC;
  const precipitationProbability = hourly.precipitation_probability?.[index];
  const weatherCode = hourly.weather_code?.[index];
  const condition = classifyWeather({ apparentTemperatureC, precipitationProbability, weatherCode });

  return {
    condition,
    label: conditionLabel(condition),
    summary: buildWeatherSummary(condition, temperatureC, apparentTemperatureC, precipitationProbability),
    temperatureC,
    apparentTemperatureC,
    precipitationProbability,
    sourceName: "Open-Meteo"
  };
}

function findNearestForecastIndex(times: string[], requestedDate: string, requestedTime: string) {
  const requested = new Date(`${requestedDate}T${requestedTime || "10:00"}`);
  if (Number.isNaN(requested.getTime())) return -1;
  let nearestIndex = -1;
  let nearestDistance = Number.POSITIVE_INFINITY;
  times.forEach((time, index) => {
    const forecastTime = new Date(time);
    const distance = Math.abs(forecastTime.getTime() - requested.getTime());
    if (distance < nearestDistance) {
      nearestIndex = index;
      nearestDistance = distance;
    }
  });
  return nearestIndex;
}

function classifyWeather({
  apparentTemperatureC,
  precipitationProbability,
  weatherCode
}: {
  apparentTemperatureC?: number;
  precipitationProbability?: number;
  weatherCode?: number;
}): WeatherCondition {
  if (isRainCode(weatherCode) || (precipitationProbability ?? 0) >= 45) return "rain";
  if ((apparentTemperatureC ?? 0) >= 28) return "hot";
  if ((apparentTemperatureC ?? 99) <= 8) return "cold";
  return "clear";
}

function isRainCode(code?: number) {
  if (code === undefined) return false;
  return (code >= 51 && code <= 67) || (code >= 80 && code <= 82) || (code >= 95 && code <= 99);
}

function conditionLabel(condition: WeatherCondition) {
  if (condition === "rain") return "雨";
  if (condition === "hot") return "暑い";
  if (condition === "cold") return "寒い";
  return "通常";
}

function buildWeatherSummary(
  condition: WeatherCondition,
  temperatureC?: number,
  apparentTemperatureC?: number,
  precipitationProbability?: number
) {
  const parts = [
    temperatureC !== undefined ? `気温${Math.round(temperatureC)}度` : null,
    apparentTemperatureC !== undefined ? `体感${Math.round(apparentTemperatureC)}度` : null,
    precipitationProbability !== undefined ? `降水確率${precipitationProbability}%` : null
  ].filter(Boolean);
  return `${conditionLabel(condition)}判定${parts.length ? `（${parts.join(" / ")}）` : ""}`;
}
