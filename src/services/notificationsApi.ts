// src/services/notificationsApi.ts
import type { 
  Notification, 
  NotificationsResponse, 
  NotificationStats,
  CreateNotificationPayload 
} from '@/types/notification';

const API_BASE_URL = 'http://localhost:8000/api';

const getAuthToken = (): string | null => {
  return localStorage.getItem('access_token') || 
         localStorage.getItem('admin_access_token') ||
         sessionStorage.getItem('access_token');
};

export const notificationsApi = {
  async getNotifications(params?: {
    page?: number;
    page_size?: number;
    status?: string;
    type?: string;
    priority?: string;
    search?: string;
  }): Promise<NotificationsResponse> {
    try {
      const token = getAuthToken();
      if (!token) {
        throw new Error('Utilisateur non authentifié');
      }

      const queryParams = new URLSearchParams();
      
      if (params?.page) queryParams.append('page', params.page.toString());
      if (params?.page_size) queryParams.append('page_size', params.page_size.toString());
      if (params?.status) queryParams.append('status', params.status);
      if (params?.type) queryParams.append('type', params.type);
      if (params?.priority) queryParams.append('priority', params.priority);
      if (params?.search) queryParams.append('search', params.search);
      
      const queryString = queryParams.toString();
      const url = `${API_BASE_URL}/notifications/admin${queryString ? `?${queryString}` : ''}`;
      console.log('📡 URL de récupération notifications:', url);
      const response = await fetch(url, {
        headers: {
          'Accept': 'application/json',
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
      });
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        console.error('❌ Erreur API:', errorData);
        throw new Error(errorData.error || `Erreur HTTP ${response.status}`);
      }
      
      const data = await response.json();
      console.log('✅ Données reçues:', data);
      return data;
      
    } catch (error) {
      console.error('❌ Error fetching notifications:', error);
      throw new Error('Erreur lors de la récupération des notifications');
    }
  },

  async getNotificationStats(): Promise<NotificationStats> {
    try {
      const token = getAuthToken();
      if (!token) {
        throw new Error('Utilisateur non authentifié');
      }

      const url = `${API_BASE_URL}/notifications/admin/stats/`;
      console.log('📡 URL stats:', url);
      const response = await fetch(url, {
        headers: {
          'Accept': 'application/json',
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
      });
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || `Erreur HTTP ${response.status}`);
      }
      
      const data = await response.json();
      console.log('✅ Stats reçues:', data);
      return data;
    } catch (error) {
      console.error('Error fetching notification stats:', error);
      throw error;
    }
  },

  async createNotification(payload: CreateNotificationPayload): Promise<{ message: string; notification: Notification }> {
    try {
      const token = getAuthToken();
      if (!token) {
        throw new Error('Utilisateur non authentifié');
      }

      // Formater les données pour le backend
      const requestData = {
        admin_only: true,
        type: payload.type,
        content: payload.message,
        priority: payload.priority,
        data: {
          title: payload.title,
          ...payload,
        },
        created_by: null, // Le backend remplira avec l'utilisateur connecté
      };

      const url = `${API_BASE_URL}/notifications/admin/`;
      
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(requestData),
      });
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || `Erreur HTTP ${response.status}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error('Error creating notification:', error);
      throw error;
    }
  },

  async sendNotificationToUsers(payload: {
    users: number[];
    user_groups: string[];
    notification: {
      type: string;
      content: string;
      priority: string;
    };
  }): Promise<{ message: string; sent_count: number; recipients: number[] }> {
    try {
      const token = getAuthToken();
      if (!token) {
        throw new Error('Utilisateur non authentifié');
      }

      const url = `${API_BASE_URL}/notifications/admin/send/`;
      
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || `Erreur HTTP ${response.status}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error('Error sending notification:', error);
      throw error;
    }
  },

  async updateNotification(id: number, data: Partial<Notification>): Promise<Notification> {
    try {
      const token = getAuthToken();
      if (!token) {
        throw new Error('Utilisateur non authentifié');
      }

      const url = `${API_BASE_URL}/notifications/admin/${id}/`;
      
      const response = await fetch(url, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(data),
      });
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || `Erreur HTTP ${response.status}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error('Error updating notification:', error);
      throw error;
    }
  },

  async deleteNotification(id: number): Promise<{ message: string }> {
    try {
      const token = getAuthToken();
      if (!token) {
        throw new Error('Utilisateur non authentifié');
      }

      const url = `${API_BASE_URL}/notifications/admin/${id}/`;
      
      const response = await fetch(url, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || `Erreur HTTP ${response.status}`);
      }
      
      return { message: 'Notification supprimée avec succès' };
    } catch (error) {
      console.error('Error deleting notification:', error);
      throw error;
    }
  },

  async bulkAction(action: string, notification_ids: number[]): Promise<{ message: string }> {
    try {
      const token = getAuthToken();
      if (!token) {
        throw new Error('Utilisateur non authentifié');
      }

      const url = `${API_BASE_URL}/notifications/admin/bulk/`;
      
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({ action, notification_ids }),
      });
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || `Erreur HTTP ${response.status}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error('Error performing bulk action:', error);
      throw error;
    }
  },

  async markAllRead(): Promise<{ message: string; count: number }> {
    try {
      // Pour marquer toutes les notifications comme lues, nous utilisons l'action en masse
      const token = getAuthToken();
      if (!token) {
        throw new Error('Utilisateur non authentifié');
      }

      // D'abord, récupérer toutes les notifications non lues
      const response = await this.getNotifications({ status: 'unread' });
      const unreadIds = response.results.map(n => n.id);
      
      if (unreadIds.length === 0) {
        return { message: 'Aucune notification à marquer comme lue', count: 0 };
      }

      return await this.bulkAction('mark_read', unreadIds);
    } catch (error) {
      console.error('Error marking all as read:', error);
      throw error;
    }
  },
};