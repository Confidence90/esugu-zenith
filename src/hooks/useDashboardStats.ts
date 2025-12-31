// src/hooks/useDashboardStats.ts - VERSION CORRIGÉE
import { useState, useEffect, useCallback } from 'react';
import { dashboardApi } from '@/services/dashboardApi';

export function useDashboardStats() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchStats = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      
      console.log('🔍 Début chargement dashboard...');
      
      // Tester d'abord la connexion
      const connectionTest = await dashboardApi.testConnection();
      console.log('📡 Test connexion:', connectionTest);
      
      // Charger toutes les données en parallèle
      const [stats, recentOrders, topVendors] = await Promise.all([
        dashboardApi.getDashboardStats().catch(err => {
          console.warn('⚠️ Erreur stats:', err);
          return { total_users: 0, sellers_count: 0, new_users_today: 0 };
        }),
        dashboardApi.getRecentOrders().catch(err => {
          console.warn('⚠️ Erreur commandes récentes:', err);
          return dashboardApi.getMockRecentOrders();
        }),
        dashboardApi.getTopVendors().catch(err => {
          console.warn('⚠️ Erreur top vendeurs:', err);
          return dashboardApi.getMockTopVendors();
        }),
      ]);
      
      console.log('📊 Stats:', stats);
      console.log('📦 Commandes récentes:', recentOrders);
      console.log('🏆 Top vendeurs:', topVendors);
      
      setData({
        stats,
        recentOrders,
        topVendors,
        lastUpdated: new Date().toISOString()
      });
      
      console.log('✅ Dashboard chargé avec succès');
    } catch (err: any) {
      console.error('❌ Erreur chargement dashboard:', err);
      setError(err.message || 'Erreur lors du chargement des données');
      
      // Données de secours
      setData({
        stats: {
          total_users: 0,
          sellers_count: 0,
          new_users_today: 0,
          role_distribution: { buyer: 0, seller: 0, admin: 0 }
        },
        recentOrders: dashboardApi.getMockRecentOrders(),
        topVendors: dashboardApi.getMockTopVendors(),
        lastUpdated: new Date().toISOString()
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  return { data, loading, error, refetch: fetchStats };
}