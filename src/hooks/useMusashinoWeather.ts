import { useEffect, useState } from "react";
import { fetchMusashinoWeather } from "../services/weather";
import type { WeatherSuggestion } from "../services/weather";

export function useMusashinoWeather(requestedDate: string, requestedTime: string) {
  const [suggestion, setSuggestion] = useState<WeatherSuggestion | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(false);
    fetchMusashinoWeather(requestedDate, requestedTime)
      .then((nextSuggestion) => {
        if (!cancelled) setSuggestion(nextSuggestion);
      })
      .catch(() => {
        if (!cancelled) {
          setSuggestion(null);
          setError(true);
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [requestedDate, requestedTime]);

  return { suggestion, loading, error };
}
