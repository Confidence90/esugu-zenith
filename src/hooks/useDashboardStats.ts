// src/hooks/useDashboardStats.ts - VERSION CORRIGÉE
import { useState, useEffect } from 'react';
import { dashboardApi } from '@/services/dashboardApi';

export interface DashboardData {
  stats: any;
  recentOrders: any[];
  topVendors: any[];
}

export function useDashboardStats() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      console.log('🔄 Chargement des données dashboard...');
      
      // Récupérer les statistiques principales
      const stats = await dashboardApi.getDashboardStats();
      
      // Récupérer les autres données (avec gestion d'erreur)
      let recentOrders: any[] = [];
      let topVendors: any[] = [];
      
      try {
        recentOrders = await dashboardApi.getRecentOrders();
      } catch (err) {
        console.warn('⚠️ Erreur récupération commandes récentes:', err);
        recentOrders = dashboardApi.getMockRecentOrders();
      }
      
      try {
        topVendors = await dashboardApi.getTopVendors();
      } catch (err) {
        console.warn('⚠️ Erreur récupération top vendeurs:', err);
        topVendors = dashboardApi.getMockTopVendors();
      }
      
      setData({
        stats,
        recentOrders,
        topVendors,
      });
      
      console.log('✅ Données dashboard chargées avec succès');
      
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erreur lors du chargement des données';
      setError(errorMessage);
      console.error('❌ Error fetching dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  return {
    data,
    loading,
    error,
    refetch: fetchDashboardData,
  };
}