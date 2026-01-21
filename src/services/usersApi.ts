// src/services/usersApi.ts - VERSION CORRIGÉE
import type { User, UsersResponse, Stats } from '@/types/users';

const API_BASE_URL = 'http://localhost:8000/api';

// Fonction pour récupérer le token
const getAuthToken = (): string | null => {
  return localStorage.getItem('access_token') || 
         localStorage.getItem('admin_access_token') ||
         sessionStorage.getItem('access_token');
};

// Service API pour les utilisateurs avec authentification
export const usersApi = {
  async getUsers(params?: {
    role?: string;
    search?: string;
    is_active?: boolean;
    page?: number;
    page_size?: number;
  }): Promise<UsersResponse> {
    try {
      const token = getAuthToken();
      if (!token) {
        throw new Error('Utilisateur non authentifié - Veuillez vous reconnecter');
      }

      const queryParams = new URLSearchParams();
      
      if (params?.role) queryParams.append('role', params.role);
      if (params?.search) queryParams.append('search', params.search);
      if (params?.is_active !== undefined) queryParams.append('is_active', params.is_active.toString());
      if (params?.page) queryParams.append('page', params.page.toString());
      if (params?.page_size) queryParams.append('page_size', params.page_size.toString());
      
      const queryString = queryParams.toString();
      const url = `${API_BASE_URL}/users/admin/users/${queryString ? `?${queryString}` : ''}`;
      
      console.log('🔄 Fetching users from:', url);
      
      const response = await fetch(url, {
        headers: {
          'Accept': 'application/json',
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
      });
      
      if (!response.ok) {
        if (response.status === 401) {
          localStorage.removeItem('access_token');
          localStorage.removeItem('admin_access_token');
          sessionStorage.removeItem('access_token')
          throw new Error('Non authentifié - Token invalide ou expiré');
        }
        if (response.status === 403) {
          throw new Error('Accès interdit - Vous n\'avez pas les permissions administrateur');
        }
        const errorData = await response.json().catch(() => ({}));
        throw new Error(`Erreur HTTP ${response.status} lors du chargement des utilisateurs`);
      }
      
      const data = await response.json();
      console.log('✅ Users data received:', data);
      
      return data;
    } catch (error) {
      console.error('❌ Error in getUsers:', error);
      throw error;
    }
  },

  async getUserStats(): Promise<Stats> {
    try {
      const token = getAuthToken();
      if (!token) {
        throw new Error('Utilisateur non authentifié - Veuillez vous reconnecter');
      }

      const url = `${API_BASE_URL}/users/admin/stats/`;
      console.log('🔄 Fetching stats from:', url);
      
      const response = await fetch(url, {
        headers: {
          'Accept': 'application/json',
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
      });
      
      if (!response.ok) {
        if (response.status === 401) {
          localStorage.removeItem('access_token');
          localStorage.removeItem('admin_access_token');
          throw new Error('Non authentifié - Token invalide ou expiré');
        }
        if (response.status === 403) {
          throw new Error('Accès interdit - Vous n\'avez pas les permissions administrateur');
        }
        throw new Error(`Erreur HTTP ${response.status} lors du chargement des statistiques`);
      }
      
      const data = await response.json();
      console.log('✅ Stats data received:', data);
      
      return data;
    } catch (error) {
      console.error('❌ Error in getUserStats:', error);
      return getDefaultStats();
    }
  },

  async bulkUpdateUsers(userIds: number[], data: Partial<User>): Promise<void> {
    const token = getAuthToken();
    if (!token) throw new Error('Non authentifié');

    const url = `${API_BASE_URL}/users/admin/bulk-update/`;
    
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify({
        user_ids: userIds,
        ...data
      }),
    });

    if (!response.ok) {
      throw new Error(`Erreur HTTP ${response.status}`);
    }
  },

  async bulkResetPasswords(userIds: number[]): Promise<void> {
    const token = getAuthToken();
    if (!token) throw new Error('Non authentifié');

    const url = `${API_BASE_URL}/users/admin/bulk-reset-password/`;
    
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify({ user_ids: userIds }),
    });

    if (!response.ok) {
      throw new Error(`Erreur HTTP ${response.status}`);
    }
  },

  async bulkRequestPasswordReset(userIds: number[]): Promise<void> {
    const token = getAuthToken();
    if (!token) throw new Error('Non authentifié');

    const url = `${API_BASE_URL}/users/admin/bulk-request-password-reset/`;
    
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify({ user_ids: userIds }),
    });

    if (!response.ok) {
      throw new Error(`Erreur HTTP ${response.status}`);
    }
  },

  async updateUser(userId: number, data: Partial<User>): Promise<User> {
    try {
      const token = getAuthToken();
      if (!token) {
        throw new Error('Utilisateur non authentifié - Veuillez vous reconnecter');
      }

      const url = `${API_BASE_URL}/users/admin/users/${userId}/`;
      console.log('🔄 Updating user at:', url, data);
      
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
        throw new Error(`Erreur HTTP ${response.status} lors de la mise à jour`);
      }
      
      return await response.json();
    } catch (error) {
      console.error('❌ Error in updateUser:', error);
      throw error;
    }
  },
  
   async approveVendorKyc(vendorId: number): Promise<any> {
    const token = getAuthToken();
    if (!token) throw new Error('Non authentifié');

    const url = `${API_BASE_URL}/users/admin/vendors/${vendorId}/approve-kyc/`;
    
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error || `Erreur HTTP ${response.status}`);
    }
    
    return await response.json();
  },

  async rejectVendorKyc(vendorId: number, reason?: string): Promise<any> {
    const token = getAuthToken();
    if (!token) throw new Error('Non authentifié');

    const url = `${API_BASE_URL}/users/admin/vendors/${vendorId}/reject-kyc/`;
    
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify({ reason }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error || `Erreur HTTP ${response.status}`);
    }
    
    return await response.json();
  },

  async updateVendorStatus(vendorId: number, data: {
    is_active?: boolean;
    is_seller_pending?: boolean;
    vendor_profile?: {
      status?: 'pending' | 'approved' | 'rejected';
    };
  }): Promise<any> {
    const token = getAuthToken();
    if (!token) throw new Error('Non authentifié');

    const url = `${API_BASE_URL}/users/admin/vendors/${vendorId}/status/`;
    
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error || `Erreur HTTP ${response.status}`);
    }
    
    return await response.json();
  },

  // 🔥 FONCTION POUR RÉCUPÉRER LES VENDEURS
  async getVendors(params?: {
    status?: string;
    kyc_status?: string;
    search?: string;
    page?: number;
    page_size?: number;
  }): Promise<any> {
    const token = getAuthToken();
    if (!token) throw new Error('Non authentifié');

    const queryParams = new URLSearchParams();
    
    if (params?.status) queryParams.append('status', params.status);
    if (params?.kyc_status) queryParams.append('kyc_status', params.kyc_status);
    if (params?.search) queryParams.append('search', params.search);
    if (params?.page) queryParams.append('page', params.page.toString());
    if (params?.page_size) queryParams.append('page_size', params.page_size.toString());
    
    const queryString = queryParams.toString();
    const url = `${API_BASE_URL}/users/admin/vendors/${queryString ? `?${queryString}` : ''}`;
    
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
    
    return await response.json();
  },

  async getVendorsStats(): Promise<any> {
    const token = getAuthToken();
    if (!token) throw new Error('Non authentifié');

    const url = `${API_BASE_URL}/users/admin/vendors/stats/`;
    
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
    
    return await response.json();
  },
};

function getDefaultStats(): Stats {
  return {
    total_users: 0,
    active_users: 0,
    sellers_count: 0,
    new_users_today: 0,
    role_distribution: {
      buyer: 0,
      seller: 0,
      admin: 0,
    },
  };
}