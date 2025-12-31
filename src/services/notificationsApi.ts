// src/services/notificationsApi.ts
/*import type { Notification } from '@/types/notification';

const API_BASE_URL = 'http://localhost:8000/api';

const getAuthToken = (): string | null => {
  return localStorage.getItem('access_token') || 
         localStorage.getItem('admin_access_token') ||
         sessionStorage.getItem('access_token');
};

export interface NotificationStats {
  total_sent: number;
  total_scheduled: number;
  open_rate: number;
  active_users: number;
}

export interface CreateNotificationData {
  title: string;
  message: string;
  target: 'all' | 'buyers' | 'sellers';
  send_immediately: boolean;
  scheduled_at?: string;
}

export const notificationsApi = {
  async getNotifications(params?: {
    page?: number;
    page_size?: number;
    type?: string;
  }): Promise<{
    count: number;
    results: Notification[];
    next: string | null;
    previous: string | null;
  }> {
    try {
      const token = getAuthToken();
      if (!token) {
        throw new Error('Utilisateur non authentifié');
      }

      const queryParams = new URLSearchParams();
      if (params?.page) queryParams.append('page', params.page.toString());
      if (params?.page_size) queryParams.append('page_size', params.page_size.toString());
      if (params?.type) queryParams.append('type', params.type);
      
      const queryString = queryParams.toString();
      const url = `${API_BASE_URL}/notifications/admin/${queryString ? `?${queryString}` : ''}`;
      
      const response = await fetch(url, {
        headers: {
          'Accept': 'application/json',
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
      });
      
      if (!response.ok) {
        throw new Error(`Erreur HTTP ${response.status}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error('Error fetching notifications:', error);
      throw error;
    }
  },

  async getNotificationStats(): Promise<NotificationStats> {
    try {
      const token = getAuthToken();
      if (!token) {
        throw new Error('Utilisateur non authentifié');
      }

      const url = `${API_BASE_URL}/notifications/admin/stats/`;
      
      const response = await fetch(url, {
        headers: {
          'Accept': 'application/json',
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
      });
      
      if (!response.ok) {
        throw new Error(`Erreur HTTP ${response.status}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error('Error fetching notification stats:', error);
      throw error;
    }
  },

  async createNotification(data: CreateNotificationData): Promise<Notification> {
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
        body: JSON.stringify(data),
      });
      
      if (!response.ok) {
        throw new Error(`Erreur HTTP ${response.status}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error('Error creating notification:', error);
      throw error;
    }
  },

  async deleteNotification(notificationId: number): Promise<void> {
    try {
      const token = getAuthToken();
      if (!token) {
        throw new Error('Utilisateur non authentifié');
      }

      const url = `${API_BASE_URL}/notifications/admin/${notificationId}/`;
      
      const response = await fetch(url, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });
      
      if (!response.ok) {
        throw new Error(`Erreur HTTP ${response.status}`);
      }
    } catch (error) {
      console.error('Error deleting notification:', error);
      throw error;
    }
  },
};*/