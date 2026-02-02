// src/services/adminReviewsApi.ts - VERSION CORRIGÉE
import type {
  Review,
  ReviewDashboard,
  TopSeller,
  ReviewsByType,
  ReviewStats
} from '@/types/reviews';

const API_BASE_URL = 'http://localhost:8000/api';

// CORRECTION : Même fonction que dans usersApi.ts
const getAuthToken = (): string | null => {
  return localStorage.getItem('access_token') || 
         localStorage.getItem('admin_access_token') || // AJOUTÉ
         sessionStorage.getItem('access_token');
};

// Types pour les réponses API
export interface AdminReviewsResponse {
  filters: {
    type: string;
    rating: string;
    verified: string;
    has_reply: string;
    date_from: string;
    date_to: string;
    search: string;
  };
  stats: {
    total: number;
    average_rating: number;
    verified_percentage: number;
  };
  reviews: Review[];
  pagination: {
    page: number;
    page_size: number;
    total: number;
    total_pages: number;
    has_next: boolean;
    has_previous: boolean;
  };
}

export interface AdminDashboardResponse {
  admin: {
    id: number;
    email: string;
    name: string;
  };
  global_stats: ReviewStats;
  by_type: ReviewsByType;
  rating_distribution: Record<number, number>;
  top_sellers: TopSeller[];
  trends: {
    daily_stats: { date: string; count: number; avg_rating: number }[];
    trend: { daily_change: number; rating_change: number; direction: string };
  };
}

export interface AnalyticsResponse {
  global_performance: any;
  by_type: ReviewsByType;
  time_trends: any;
  top_performers: {
    top_sellers: TopSeller[];
    top_listings?: any[];
  };
  common_issues: any;
  recommendations: any[];
}

// Service API pour les avis admin
export const adminReviewsApi = {
  // Dashboard admin
  async getDashboard(): Promise<AdminDashboardResponse> {
    try {
      const token = getAuthToken();
      if (!token) {
        console.error('❌ No token found for reviews admin');
        throw new Error('Non authentifié - Token manquant');
      }

      const url = `${API_BASE_URL}/reviews/admin/dashboard/`;
      
      console.log(`🔄 Fetching reviews dashboard from: ${url}`);
      console.log(`🔑 Using token: ${token.substring(0, 20)}...`);
      
      const response = await fetch(url, {
        headers: {
          'Accept': 'application/json',
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
      });
      
      console.log(`📡 Response status: ${response.status}`);
      
      if (!response.ok) {
        if (response.status === 401) {
          console.error('❌ 401 Unauthorized - Token might be invalid or expired');
          localStorage.removeItem('access_token');
          localStorage.removeItem('admin_access_token');
          sessionStorage.removeItem('access_token');
        }
        
        const errorText = await response.text();
        console.error('❌ Error response:', errorText);
        throw new Error(`Erreur HTTP ${response.status}: ${errorText || 'Accès refusé'}`);
      }
      
      const data = await response.json();
      console.log('✅ Reviews dashboard data received:', data);
      return data;
    } catch (error) {
      console.error('❌ Erreur lors de la récupération du dashboard:', error);
      throw error;
    }
  },

  // Tous les avis avec filtres
  async getAllReviews(params: {
    page?: number;
    page_size?: number;
    type?: string;
    rating?: string;
    verified?: string;
    has_reply?: string;
    date_from?: string;
    date_to?: string;
    search?: string;
  }): Promise<AdminReviewsResponse> {
    try {
      const token = getAuthToken();
      if (!token) {
        console.error('❌ No token found for reviews');
        throw new Error('Non authentifié - Token manquant');
      }

      const queryParams = new URLSearchParams();
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== '') {
          queryParams.append(key, value.toString());
        }
      });
      
      const url = `${API_BASE_URL}/reviews/admin/all/?${queryParams.toString()}`;
      
      console.log(`🔄 Fetching reviews from: ${url}`);
      console.log(`🔑 Using token: ${token.substring(0, 20)}...`);
      
      const response = await fetch(url, {
        headers: {
          'Accept': 'application/json',
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
      });
      
      console.log(`📡 Response status: ${response.status}`);
      
      if (!response.ok) {
        if (response.status === 401) {
          console.error('❌ 401 Unauthorized');
          localStorage.removeItem('access_token');
          localStorage.removeItem('admin_access_token');
          sessionStorage.removeItem('access_token');
        }
        
        const errorText = await response.text();
        console.error('❌ Error response:', errorText);
        throw new Error(`Erreur HTTP ${response.status}: ${errorText || 'Accès refusé'}`);
      }
      
      const data = await response.json();
      console.log('✅ Reviews data received:', {
        count: data.reviews?.length || 0,
        pagination: data.pagination
      });
      return data;
    } catch (error) {
      console.error('❌ Erreur lors de la récupération des avis:', error);
      throw error;
    }
  },

  // Analytics détaillés
  async getAnalytics(): Promise<AnalyticsResponse> {
    try {
      const token = getAuthToken();
      if (!token) {
        throw new Error('Non authentifié');
      }

      const url = `${API_BASE_URL}/reviews/admin/platform-analytics/`;
      
      console.log(`🔄 Fetching analytics from: ${url}`);
      
      const response = await fetch(url, {
        headers: {
          'Accept': 'application/json',
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
      });
      
      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Erreur HTTP ${response.status}: ${errorText}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error('❌ Erreur lors de la récupération des analytics:', error);
      throw error;
    }
  },

  // Modérer un avis
  async moderateReview(reviewId: number, action: string, reason?: string): Promise<any> {
    try {
      const token = getAuthToken();
      if (!token) {
        throw new Error('Non authentifié');
      }

      const url = `${API_BASE_URL}/reviews/admin/moderate/${reviewId}/`;
      
      console.log(`🔄 Moderating review ${reviewId} with action: ${action}`);
      
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({ action, reason }),
      });
      
      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Erreur HTTP ${response.status}: ${errorText}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error('❌ Erreur lors de la modération:', error);
      throw error;
    }
  },

  // Avis d'un utilisateur spécifique
  async getUserReviews(userId: number): Promise<any> {
    try {
      const token = getAuthToken();
      if (!token) {
        throw new Error('Non authentifié');
      }

      const url = `${API_BASE_URL}/reviews/admin/user/${userId}/`;
      
      const response = await fetch(url, {
        headers: {
          'Accept': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
      });
      
      if (!response.ok) {
        throw new Error(`Erreur HTTP ${response.status}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error('❌ Erreur lors de la récupération des avis utilisateur:', error);
      throw error;
    }
  },

  // Exporter les avis
  async exportReviews(params: any): Promise<Blob> {
    try {
      const token = getAuthToken();
      if (!token) {
        throw new Error('Non authentifié');
      }

      const queryParams = new URLSearchParams(params);
      const url = `${API_BASE_URL}/reviews/admin/export/?${queryParams.toString()}`;
      
      const response = await fetch(url, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });
      
      if (!response.ok) {
        throw new Error(`Erreur HTTP ${response.status}`);
      }
      
      return await response.blob();
    } catch (error) {
      console.error('❌ Erreur lors de l\'export:', error);
      throw error;
    }
  },
};