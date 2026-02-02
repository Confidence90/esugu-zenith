// src/hooks/useAdminReviews.ts
import { useState, useCallback } from 'react';
import { adminReviewsApi } from '@/services/adminReviewsApi';
import type {
  Review,
  ReviewDashboard,
  ReviewFilterType,
  ModerationAction,
  ReviewsByType,
  ReviewTypeStats
} from '@/types/reviews';

// Définir une constante pour le by_type par défaut
const defaultByType: ReviewsByType = {
  product: { count: 0, average_rating: 0, verified_count: 0 },
  seller: { count: 0, average_rating: 0, verified_count: 0 },
  buyer: { count: 0, average_rating: 0, verified_count: 0 },
  platform: { count: 0, average_rating: 0, verified_count: 0 }
};

export function useAdminReviews() {
  const [dashboard, setDashboard] = useState<ReviewDashboard | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [pagination, setPagination] = useState({
    page: 1,
    page_size: 20,
    total: 0,
    total_pages: 1,
    has_next: false,
    has_previous: false
  });

  // Récupérer le dashboard
  const fetchDashboard = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const data = await adminReviewsApi.getDashboard();
      
      // Convertir les données API en format ReviewDashboard
      const dashboardData: ReviewDashboard = {
        global_stats: {
          total_reviews: Number(data.global_stats?.total_reviews) || 0,
          average_rating: Number(data.global_stats?.average_rating) || 0,
          verified_purchases: Number(data.global_stats?.verified_purchases) || 0,
          verified_percentage: Number(data.global_stats?.verified_percentage) || 0,
          recent_reviews: Number(data.global_stats?.recent_reviews) || 0,
          pending_replies: Number(data.global_stats?.pending_replies) || 0,
          response_rate: Number(data.global_stats?.response_rate) || 0
        },
        by_type: data.by_type || defaultByType,
        rating_distribution: data.rating_distribution || {},
        top_sellers: data.top_sellers || [],
        trends: data.trends || {
          daily_stats: [],
          trend: { daily_change: 0, rating_change: 0, direction: 'stable' }
        }
      };
      
      setDashboard(dashboardData);
      return dashboardData;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Erreur lors du chargement du dashboard';
      setError(message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  // Récupérer les avis avec filtres
  const fetchReviews = async (params: {
    page?: number;
    type?: ReviewFilterType;
    rating?: string;
    verified?: string;
    has_reply?: string;
    search?: string;
    date_from?: string;
    date_to?: string;
  }) => {
    try {
      setLoading(true);
      setError(null);
      
      const data = await adminReviewsApi.getAllReviews({
        page: params.page || 1,
        page_size: 20,
        type: params.type === 'all' ? '' : params.type,
        rating: params.rating,
        verified: params.verified,
        has_reply: params.has_reply,
        search: params.search,
        date_from: params.date_from,
        date_to: params.date_to
      });
      
      // Mettre à jour les avis et la pagination
      setReviews(data.reviews || []);
      setPagination({
        page: Number(data.pagination?.page) || 1,
        page_size: Number(data.pagination?.page_size) || 20,
        total: Number(data.pagination?.total) || 0,
        total_pages: Number(data.pagination?.total_pages) || 1,
        has_next: Boolean(data.pagination?.has_next) || false,
        has_previous: Boolean(data.pagination?.has_previous) || false
      });
      
      return data;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Erreur lors du chargement des avis';
      setError(message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  // Modérer un avis
  const moderateReview = async (reviewId: number, action: ModerationAction, reason?: string) => {
    try {
      const result = await adminReviewsApi.moderateReview(reviewId, action, reason);
      
      // Mettre à jour localement
      if (action === 'delete') {
        setReviews(prev => prev.filter(review => review.id !== reviewId));
        if (dashboard) {
          setDashboard({
            ...dashboard,
            global_stats: {
              ...dashboard.global_stats,
              total_reviews: dashboard.global_stats.total_reviews - 1
            }
          });
        }
      } else {
        setReviews(prev => prev.map(review => {
          if (review.id === reviewId) {
            return {
              ...review,
              is_hidden: action === 'hide',
              hidden_reason: action === 'hide' ? reason : undefined
            };
          }
          return review;
        }));
      }
      
      return result;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Erreur lors de la modération';
      setError(message);
      throw err;
    }
  };

  // Exporter les avis
  const exportReviews = async (params: any) => {
    try {
      const blob = await adminReviewsApi.exportReviews(params);
      
      // Créer un lien de téléchargement
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `avis_${new Date().toISOString().split('T')[0]}.csv`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      
      return true;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Erreur lors de l\'export';
      setError(message);
      throw err;
    }
  };

  // Rafraîchir toutes les données
  const refreshAll = async () => {
    try {
      setLoading(true);
      await Promise.all([
        fetchDashboard(),
        fetchReviews({ page: pagination.page })
      ]);
    } catch (err) {
      console.error('Erreur lors du rafraîchissement:', err);
    } finally {
      setLoading(false);
    }
  };

  return {
    // Données
    dashboard,
    reviews,
    pagination,
    
    // États
    loading,
    error,
    
    // Fonctions
    fetchDashboard,
    fetchReviews,
    moderateReview,
    exportReviews,
    refreshAll,
    
    // Navigation pagination
    goToPage: (page: number) => fetchReviews({ page })
  };
}