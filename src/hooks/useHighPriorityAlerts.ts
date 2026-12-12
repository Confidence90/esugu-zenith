import { useQuery } from "@tanstack/react-query";
import { adminPagesApi } from "@/services/adminPagesApi";

/** Nombre d'alertes prioritaires (commandes bloquées, stock faible…) pour la cloche de l'en-tête. */
export function useHighPriorityAlerts(): number {
  const { data } = useQuery({
    queryKey: ["admin-alerts"],
    queryFn: adminPagesApi.getAlerts,
    staleTime: 60_000,
    refetchInterval: 5 * 60_000,
    retry: false,
  });
  return data?.high_priority_alerts ?? 0;
}
