import { useEffect, useState } from "react";
import type { Facility } from "../types";
import { loadFacilities } from "../services/data";

export function useFacilities() {
  const [facilities, setFacilities] = useState<Facility[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadFacilities()
      .then(setFacilities)
      .finally(() => setLoading(false));
  }, []);

  return { facilities, loading };
}
