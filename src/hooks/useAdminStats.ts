// src/hooks/useAdminStats.ts
import { useState, useEffect } from 'react';

interface AdminStats {
  total_users: number;
  active_users: number;
  sellers_count: number;
  new_users_today: number;
  total_products: number;
  monthly_revenue: number;
  pending_orders: number;
  pending_messages: number;
}

export function useAdminStats() {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchStats = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // TODO: Implémenter l'appel API réel
      // const response = await fetch('/api/admin/stats/');
      // const data = await response.json();
      
      // Données simulées pour le moment
      const mockData: AdminStats = {
        total_users: 12458,
        active_users: 11890,
        sellers_count: 432,
        new_users_today: 45,
        total_products: 8742,
        monthly_revenue: 24580,
        pending_orders: 28,
        pending_messages: 12,
      };
      
      setStats(mockData);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur lors du chargement des statistiques');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  return {
    stats,
    loading,
    error,
    refetch: fetchStats,
  };
}