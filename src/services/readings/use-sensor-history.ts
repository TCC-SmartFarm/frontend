import { useCallback } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAuthToken } from "@/services/auth";
import { useUserId } from "@/services/auth";
import { historyQueryOptions, type HistoryCache } from "@/services/readings/history-query-options";
import type { RawReading } from "@/services/readings/fetch-sensor-history";
import { filterReadingsByDays } from "@/services/readings/filter-readings-by-days";

// Recebe o devEUI: é por ele que a rota /api/sensors/influx/:userId/:days/:devEUI
// filtra no Influx. O cache guarda o histórico completo; `days` só recorta
// localmente.
export const useSensorHistory = (devEUI: string | null, days: number) => {
  const { getToken } = useAuthToken();
  const { userId } = useUserId();

  const select = useCallback(
    (cache: HistoryCache): RawReading[] => filterReadingsByDays(cache.readings, days),
    [days],
  );

  return useQuery({
    ...historyQueryOptions(devEUI, userId, getToken),
    select,
  });
};
