import { useEffect, useState } from "react";
import type { PopulationArea, SearchLog } from "../types";
import { loadPopulation } from "../services/data";
import { getSearchLogs } from "../services/storage";

export function useAdminData() {
  const [logs, setLogs] = useState<SearchLog[]>([]);
  const [population, setPopulation] = useState<PopulationArea[]>([]);

  useEffect(() => {
    loadPopulation().then((populationRows) => {
      setLogs(getSearchLogs());
      setPopulation(populationRows);
    });
  }, []);

  return { logs, population };
}
