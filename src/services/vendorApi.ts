// src/services/vendorApi.ts - CRÉEZ CE FICHIER
import type { VendorProduct , Vendor, VendorStats, VendorsResponse} from '@/types/vendor';

const API_BASE_URL = 'http://localhost:8000/api';

const getAuthToken = (): string | null => {
  return localStorage.getItem('access_token') || 
         localStorage.getItem('admin_access_token') ||
         sessionStorage.getItem('access_token');
};

export const vendorApi = {
  async getVendorProducts(): Promise<VendorProduct[]> {
    try {
      const token = getAuthToken();
      if (!token) {
        throw new Error('Utilisateur non authentifié');
      }

      const response = await fetch(`${API_BASE_URL}/listings/vendor/`, {
        headers: {
          'Accept': 'application/json',
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
      });
      
      if (!response.ok) {
        throw new Error(`Erreur HTTP ${response.status}`);
      }
      
      const data = await response.json();
      return data.results || data;
    } catch (error) {
      console.error('❌ Error in getVendorProducts:', error);
      throw error;
    }
  },

  async deleteProduct(productId: number): Promise<void> {
    try {
      const token = getAuthToken();
      if (!token) {
        throw new Error('Utilisateur non authentifié');
      }

      const response = await fetch(`${API_BASE_URL}/listings/${productId}/`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });
      
      if (!response.ok) {
        throw new Error(`Erreur HTTP ${response.status}`);
      }
    } catch (error) {
      console.error('❌ Error in deleteProduct:', error);
      throw error;
    }
  },

  async updateProduct(productId: number, data: Partial<VendorProduct>): Promise<VendorProduct> {
    try {
      const token = getAuthToken();
      if (!token) {
        throw new Error('Utilisateur non authentifié');
      }

      const response = await fetch(`${API_BASE_URL}/listings/${productId}/`, {
        method: 'PATCH',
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
      console.error('❌ Error in updateProduct:', error);
      throw error;
    }
  },

  async getVendors(params?: {
    status?: string;
    kyc_status?: string;
    search?: string;
    page?: number;
    page_size?: number;
    order_by?: string;
  }): Promise<VendorsResponse> {
    try {
      const token = getAuthToken();
      if (!token) {
        throw new Error('Utilisateur non authentifié - Veuillez vous reconnecter');
      }

      const queryParams = new URLSearchParams();
      
      if (params?.status) queryParams.append('status', params.status);
      if (params?.kyc_status) queryParams.append('kyc_status', params.kyc_status);
      if (params?.search) queryParams.append('search', params.search);
      if (params?.page) queryParams.append('page', params.page.toString());
      if (params?.page_size) queryParams.append('page_size', params.page_size.toString());
      if (params?.order_by) queryParams.append('order_by', params.order_by);
      
      const queryString = queryParams.toString();
      const url = `${API_BASE_URL}/users/admin/vendors/${queryString ? `?${queryString}` : ''}`;
      
      console.log('🔄 Fetching vendors from:', url);
      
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
        throw new Error(`Erreur HTTP ${response.status} lors du chargement des vendeurs`);
      }
      
      const data = await response.json();
      console.log('✅ Vendors data received:', data);
      
      return data;
    } catch (error) {
      console.error('❌ Error in getVendors:', error);
      throw error;
    }
  },

  async getVendorStats(): Promise<VendorStats> {
    try {
      const token = getAuthToken();
      if (!token) {
        throw new Error('Utilisateur non authentifié - Veuillez vous reconnecter');
      }

      const url = `${API_BASE_URL}/users/admin/vendors/stats/`;
      console.log('🔄 Fetching vendor stats from:', url);
      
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
      console.log('✅ Vendor stats received:', data);
      
      return data;
    } catch (error) {
      console.error('❌ Error in getVendorStats:', error);
      return getDefaultVendorStats();
    }
  },

  async updateVendorStatus(vendorId: number, data: { 
    is_active?: boolean;
    is_seller_pending?: boolean;
    vendor_profile?: { status: string };
  }): Promise<Vendor> {
    try {
      const token = getAuthToken();
      if (!token) {
        throw new Error('Utilisateur non authentifié - Veuillez vous reconnecter');
      }

      const url = `${API_BASE_URL}/users/admin/vendors/${vendorId}/status/`;
      console.log('🔄 Updating vendor status at:', url, data);
      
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
        throw new Error(`Erreur HTTP ${response.status} lors de la mise à jour`);
      }
      
      return await response.json();
    } catch (error) {
      console.error('❌ Error in updateVendorStatus:', error);
      throw error;
    }
  },

  async approveVendorKYC(vendorId: number): Promise<Vendor> {
    try {
      const token = getAuthToken();
      if (!token) {
        throw new Error('Utilisateur non authentifié - Veuillez vous reconnecter');
      }

      const url = `${API_BASE_URL}/users/admin/kyc/${vendorId}/approve/`;
      
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
      });
      
      if (!response.ok) {
        throw new Error(`Erreur HTTP ${response.status}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error('❌ Error in approveVendorKYC:', error);
      throw error;
    }
  },

  async rejectVendorKYC(vendorId: number, reason?: string): Promise<Vendor> {
    try {
      const token = getAuthToken();
      if (!token) {
        throw new Error('Utilisateur non authentifié - Veuillez vous reconnecter');
      }

      const url = `${API_BASE_URL}/users/vendors/kyc/${vendorId}/reject/`;
      
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({ reason }),
      });
      
      if (!response.ok) {
        throw new Error(`Erreur HTTP ${response.status}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error('❌ Error in rejectVendorKYC:', error);
      throw error;
    }
  },

  async getVendorDetails(vendorId: number): Promise<Vendor> {
    try {
      const token = getAuthToken();
      if (!token) {
        throw new Error('Utilisateur non authentifié - Veuillez vous reconnecter');
      }

      const url = `${API_BASE_URL}/users/admin/vendors/${vendorId}/`;
      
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
      console.error('❌ Error in getVendorDetails:', error);
      throw error;
    }
  },
   async getVendorKYCList(params?: {
    kyc_status?: string;
    search?: string;
    page?: number;
    page_size?: number;
  }): Promise<any> {
    try {
      const token = getAuthToken();
      if (!token) {
        throw new Error('Utilisateur non authentifié');
      }

      const queryParams = new URLSearchParams();
      
      if (params?.kyc_status) queryParams.append('kyc_status', params.kyc_status);
      if (params?.search) queryParams.append('search', params.search);
      if (params?.page) queryParams.append('page', params.page.toString());
      if (params?.page_size) queryParams.append('page_size', params.page_size.toString());
      
      const queryString = queryParams.toString();
      const url = `${API_BASE_URL}/users/admin/kyc/${queryString ? `?${queryString}` : ''}`;
      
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
      console.error('❌ Error in getVendorKYCList:', error);
      throw error;
    }
  },

  async getVendorKYCDetails(vendorId: number): Promise<any> {
    try {
      const token = getAuthToken();
      if (!token) {
        throw new Error('Utilisateur non authentifié');
      }

      const url = `${API_BASE_URL}/users/admin/vendors/kyc/`;
      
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
      console.error('❌ Error in getVendorKYCDetails:', error);
      throw error;
    }
  },

  async getKYCStats(): Promise<any> {
    try {
      const token = getAuthToken();
      if (!token) {
        throw new Error('Utilisateur non authentifié');
      }

      const url = `${API_BASE_URL}/users/admin/kyc/stats/`;
      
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
      console.error('❌ Error in getKYCStats:', error);
      throw error;
    }
  },

  async approveKYC(vendorId: number): Promise<any> {
    try {
      const token = getAuthToken();
      if (!token) {
        throw new Error('Utilisateur non authentifié');
      }

      const url = `${API_BASE_URL}/users/admin/kyc/${vendorId}/approve/`;
      
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });
      
      if (!response.ok) {
        throw new Error(`Erreur HTTP ${response.status}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error('❌ Error in approveKYC:', error);
      throw error;
    }
  },

  async rejectKYC(vendorId: number, reason: string): Promise<any> {
    try {
      const token = getAuthToken();
      if (!token) {
        throw new Error('Utilisateur non authentifié');
      }

      const url = `${API_BASE_URL}/users/admin/kyc/${vendorId}/reject/`;
      
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({ reason }),
      });
      
      if (!response.ok) {
        throw new Error(`Erreur HTTP ${response.status}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error('❌ Error in rejectKYC:', error);
      throw error;
    }
  },
};
function getDefaultVendorStats(): VendorStats {
  return {
    total_vendors: 0,
    active_vendors: 0,
    pending_vendors: 0,
    total_revenue: 0,
    avg_rating: 0,
    new_vendors_today: 0,
    kyc_distribution: {
      pending: 0,
      approved: 0,
      rejected: 0,
    },
  };
}