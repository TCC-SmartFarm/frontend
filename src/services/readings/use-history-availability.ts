import { useQuery } from "@tanstack/react-query";
import { useAuthToken } from "@/services/auth";
import { useUserId } from "@/services/auth";
import { historyQueryOptions, type HistoryCache } from "@/services/readings/history-query-options";
import { availableDaysFrom } from "@/services/readings/available-days";

// Module-level para ter identidade estável: o TanStack memoiza o resultado do
// select por (data, selectFn), então uma arrow inline recalcularia a cada render.
const selectAvailableDays = (cache: HistoryCache): number =>
  availableDaysFrom(cache.readings);

// Compartilha a query com useSensorHistory (mesma chave, mesma queryFn) e só
// projeta outro recorte: quantos dias de dados o sensor realmente tem.
export const useHistoryAvailability = (devEUI: string | null) => {
  const { getToken } = useAuthToken();
  const { userId } = useUserId();

  return useQuery({
    ...historyQueryOptions(devEUI, userId, getToken),
    select: selectAvailableDays,
  });
};
