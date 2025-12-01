// src/services/vendorApi.ts - CRÉEZ CE FICHIER
import type { VendorProduct } from '@/types/vendor';

const API_BASE_URL = 'http://localhost:8000/api';

const getAuthToken = (): string | null => {
  return localStorage.getItem('access_token') || sessionStorage.getItem('access_token');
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
};