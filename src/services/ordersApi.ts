// src/services/ordersApi.ts
import type { 
  Order, 
  OrdersResponse, 
  OrderStats, 
  FilterParams
} from '@/types/orders';
import { API_BASE_URL } from '@/config/api';

interface BulkUpdateData {
  status?: string;
  is_packaged?: boolean;
  action?: string;
}


// Fonction pour récupérer le token
const getAuthToken = (): string | null => {
  return localStorage.getItem('access_token') || 
         localStorage.getItem('admin_access_token') ||
         sessionStorage.getItem('access_token');
};

// Headers communs
const getHeaders = (isFormData: boolean = false) => {
  const token = getAuthToken();
  const headers: HeadersInit = {
    'Accept': 'application/json',
  };
  
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  
  if (!isFormData) {
    headers['Content-Type'] = 'application/json';
  }
  
  return headers;
};

// Service API pour les commandes
export const ordersApi = {
  // Récupérer toutes les commandes avec filtres
  async getOrders(params?: FilterParams): Promise<OrdersResponse> {
    try {
      const queryParams = new URLSearchParams();
      
      if (params?.page) queryParams.append('page', params.page.toString());
      if (params?.page_size) queryParams.append('page_size', params.page_size.toString());
      if (params?.status) queryParams.append('status', params.status);
      if (params?.search) queryParams.append('search', params.search);
      if (params?.start_date) queryParams.append('date_from', params.start_date);
      if (params?.end_date) queryParams.append('date_to', params.end_date);
      if (params?.ordering) queryParams.append('ordering', params.ordering);
      
      const queryString = queryParams.toString();
      // CORRECTION ICI : Utiliser /commandes/admin/all/ au lieu de /commandes/stats/
      const url = `${API_BASE_URL}/commandes/admin/all/${queryString ? `?${queryString}` : ''}`;
      
      console.log('🔄 Fetching orders from:', url);
      
      const response = await fetch(url, {
        headers: getHeaders(),
      });
      
      if (!response.ok) {
        if (response.status === 401) {
          localStorage.removeItem('access_token');
          localStorage.removeItem('admin_access_token');
          sessionStorage.removeItem('access_token');
          throw new Error('Non authentifié - Token invalide ou expiré');
        }
        if (response.status === 403) {
          throw new Error('Accès interdit - Vous n\'avez pas les permissions');
        }
        const errorData = await response.json().catch(() => ({}));
        throw new Error(`Erreur HTTP ${response.status}: ${errorData.detail || errorData.message || 'Erreur inconnue'}`);
      }
      
      const data = await response.json();
      console.log('✅ Orders data received:', data);
      
      return data;
    } catch (error) {
      console.error('❌ Error in getOrders:', error);
      throw error;
    }
  },

  // Récupérer les statistiques des commandes
  async getOrderStats(): Promise<OrderStats> {
    try {
      const url = `${API_BASE_URL}/commandes/stats/admin/dashboard/`;
      console.log('🔄 Fetching order stats from:', url);
      
      const response = await fetch(url, {
        headers: getHeaders(),
      });
      
      if (!response.ok) {
        throw new Error(`Erreur HTTP ${response.status}`);
      }
      
      const data = await response.json();
      console.log('✅ Order stats received:', data);
      
      // Adapter la réponse à votre interface OrderStats
      return {
        total_orders: data.overview?.total_orders || 0,
        total_revenue: data.overview?.total_revenue || 0,
        monthly_orders: data.overview?.orders_last_7_days || 0,
        status_stats: data.status_distribution || {},
        admin_stats: {
          orders_last_7_days: data.overview?.orders_last_7_days || 0,
          revenue_last_7_days: data.overview?.revenue_last_7_days || 0,
          average_order_value: data.overview?.avg_order_value || 0,
          pending_orders: data.status_distribution?.['En attente'] || 0,
          completed_orders: data.status_distribution?.['Livré'] || 0,
          cancelled_orders: data.status_distribution?.['Annulé'] || 0,
        }
      };
    } catch (error) {
      console.error('❌ Error in getOrderStats:', error);
      return getDefaultOrderStats();
    }
  },

  // Récupérer une commande spécifique
  async getOrder(id: number): Promise<Order> {
    try {
      const url = `${API_BASE_URL}/commandes/admin/all/${id}/`;
      console.log('🔄 Fetching order from:', url);
      
      const response = await fetch(url, {
        headers: getHeaders(),
      });
      
      if (!response.ok) {
        throw new Error(`Erreur HTTP ${response.status}`);
      }
      
      const data = await response.json();
      console.log('✅ Order data received:', data);
      
      return data;
    } catch (error) {
      console.error('❌ Error in getOrder:', error);
      throw error;
    }
  },

  // Mettre à jour le statut d'une commande
  async updateOrderStatus(id: number, status: string): Promise<Order> {
    try {
      const url = `${API_BASE_URL}/commandes/admin/all/${id}/`;
      console.log('🔄 Updating order status at:', url, { status });
      
      const response = await fetch(url, {
        method: 'PATCH',
        headers: getHeaders(),
        body: JSON.stringify({ status }),
      });
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(`Erreur HTTP ${response.status}: ${errorData.detail || errorData.message || 'Erreur inconnue'}`);
      }
      
      const updatedOrder = await response.json();
      console.log('✅ Order status updated:', updatedOrder);
      
      return updatedOrder;
    } catch (error) {
      console.error('❌ Error in updateOrderStatus:', error);
      throw error;
    }
  },

  // Marquer comme emballé
  async markAsPackaged(id: number): Promise<Order> {
    try {
      const url = `${API_BASE_URL}/commandes/admin/all/${id}/`;
      console.log('🔄 Marking order as packaged:', url);
      
      const response = await fetch(url, {
        method: 'PATCH',
        headers: getHeaders(),
        body: JSON.stringify({ is_packaged: true }),
      });
      
      if (!response.ok) {
        throw new Error(`Erreur HTTP ${response.status}`);
      }
      
      const updatedOrder = await response.json();
      console.log('✅ Order marked as packaged:', updatedOrder);
      
      return updatedOrder;
    } catch (error) {
      console.error('❌ Error in markAsPackaged:', error);
      throw error;
    }
  },

  // Supprimer une commande
  async deleteOrder(id: number): Promise<void> {
    try {
      const url = `${API_BASE_URL}/commandes/admin/all/${id}/`;
      console.log('🔄 Deleting order at:', url);
      
      const response = await fetch(url, {
        method: 'DELETE',
        headers: getHeaders(),
      });
      
      if (!response.ok) {
        throw new Error(`Erreur HTTP ${response.status}`);
      }
      
      console.log('✅ Order deleted:', id);
    } catch (error) {
      console.error('❌ Error in deleteOrder:', error);
      throw error;
    }
  },

  // Actions en masse
  async bulkUpdateOrders(orderIds: number[], data: BulkUpdateData): Promise<void> {
    try {
      const url = `${API_BASE_URL}/commandes/admin/bulk-action/`;
      console.log('🔄 Bulk updating orders:', url, orderIds);
      
      const response = await fetch(url, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify({
          order_ids: orderIds,
          ...data
        }),
      });
      
      if (!response.ok) {
        throw new Error(`Erreur HTTP ${response.status}`);
      }
      
      console.log('✅ Orders bulk updated');
    } catch (error) {
      console.error('❌ Error in bulkUpdateOrders:', error);
      throw error;
    }
  },

  async bulkDeleteOrders(orderIds: number[]): Promise<void> {
    try {
      const url = `${API_BASE_URL}/commandes/admin/bulk-action/`;
      console.log('🔄 Bulk deleting orders:', url, orderIds);
      
      const response = await fetch(url, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify({
          order_ids: orderIds,
          action: 'delete'
        }),
      });
      
      if (!response.ok) {
        throw new Error(`Erreur HTTP ${response.status}`);
      }
      
      console.log('✅ Orders bulk deleted');
    } catch (error) {
      console.error('❌ Error in bulkDeleteOrders:', error);
      throw error;
    }
  },

  // Exporter les commandes
  async exportOrders(params?: {
    status?: string;
    start_date?: string;
    end_date?: string;
  }): Promise<void> {
    try {
      const queryParams = new URLSearchParams();
      
      if (params?.status) queryParams.append('status', params.status);
      if (params?.start_date) queryParams.append('date_from', params.start_date);
      if (params?.end_date) queryParams.append('date_to', params.end_date);
      
      const queryString = queryParams.toString();
      const url = `${API_BASE_URL}/commandes/export/${queryString ? `?${queryString}` : ''}`;
      
      console.log('🔄 Exporting orders from:', url);
      
      const response = await fetch(url, {
        headers: getHeaders(),
      });
      
      if (!response.ok) {
        throw new Error(`Erreur HTTP ${response.status}`);
      }
      
      // Télécharger le fichier CSV
      const blob = await response.blob();
      const downloadUrl = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = downloadUrl;
      link.download = `commandes_${new Date().toISOString().split('T')[0]}.csv`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(downloadUrl);
      
      console.log('✅ Orders exported successfully');
    } catch (error) {
      console.error('❌ Error in exportOrders:', error);
      throw error;
    }
  },
};

function getDefaultOrderStats(): OrderStats {
  return {
    total_orders: 0,
    total_revenue: 0,
    monthly_orders: 0,
    status_stats: {},
    admin_stats: {
      orders_last_7_days: 0,
      revenue_last_7_days: 0,
      average_order_value: 0,
      pending_orders: 0,
      completed_orders: 0,
      cancelled_orders: 0,
    }
  };
}