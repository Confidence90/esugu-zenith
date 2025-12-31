// src/services/productsApi.ts
import type { Product, ProductsResponse, ProductStats, Category, CreateProductData, UpdateProductData } from '@/types/listings';

const API_BASE_URL = 'http://localhost:8000/api';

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
    'Authorization': `Bearer ${token}`,
  };
  
  if (!isFormData) {
    headers['Content-Type'] = 'application/json';
  }
  
  return headers;
};

// Service API pour les produits
export const productsApi = {
  // Récupérer tous les produits avec filtres
  async getProducts(params?: {
    search?: string;
    status?: string;
    category?: string;
    user?: string;
    min_price?: number;
    max_price?: number;
    ordering?: string;
    page?: number;
    page_size?: number;
  }): Promise<ProductsResponse> {
    try {
      const token = getAuthToken();
      if (!token) {
        throw new Error('Utilisateur non authentifié');
      }

      const queryParams = new URLSearchParams();
      
      if (params?.search) queryParams.append('search', params.search);
      if (params?.status) queryParams.append('status', params.status);
      if (params?.category) queryParams.append('category', params.category);
      if (params?.user) queryParams.append('user', params.user);
      if (params?.min_price) queryParams.append('price_min', params.min_price.toString());
      if (params?.max_price) queryParams.append('price_max', params.max_price.toString());
      if (params?.ordering) queryParams.append('ordering', params.ordering);
      if (params?.page) queryParams.append('page', params.page.toString());
      if (params?.page_size) queryParams.append('page_size', params.page_size.toString());
      
      const queryString = queryParams.toString();
      const url = `${API_BASE_URL}/listings/listings/${queryString ? `?${queryString}` : ''}`;
      
      console.log('🔄 Fetching products from:', url);
      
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
        throw new Error(`Erreur HTTP ${response.status} lors du chargement des produits: ${errorData.detail || errorData.message || 'Erreur inconnue'}`);
      }
      
      const data = await response.json();
      console.log('✅ Products data received:', data);
      
      return data;
    } catch (error) {
      console.error('❌ Error in getProducts:', error);
      throw error;
    }
  },

  // Récupérer les statistiques des produits
  async getProductStats(): Promise<ProductStats> {
    try {
      const token = getAuthToken();
      if (!token) {
        throw new Error('Utilisateur non authentifié');
      }

      const url = `${API_BASE_URL}/listings/admin/stats/`;
      console.log('🔄 Fetching product stats from:', url);
      
      const response = await fetch(url, {
        headers: getHeaders(),
      });
      
      if (!response.ok) {
        throw new Error(`Erreur HTTP ${response.status}`);
      }
      
      const data = await response.json();
      console.log('✅ Product stats received:', data);
      
      return data;
    } catch (error) {
      console.error('❌ Error in getProductStats:', error);
      return getDefaultProductStats();
    }
  },

  // Récupérer un produit spécifique
  async getProduct(id: number): Promise<Product> {
    try {
      const token = getAuthToken();
      if (!token) {
        throw new Error('Utilisateur non authentifié');
      }

      const url = `${API_BASE_URL}/listings/listings/${id}/`;
      console.log('🔄 Fetching product from:', url);
      
      const response = await fetch(url, {
        headers: getHeaders(),
      });
      
      if (!response.ok) {
        throw new Error(`Erreur HTTP ${response.status}`);
      }
      
      const data = await response.json();
      console.log('✅ Product data received:', data);
      
      return data;
    } catch (error) {
      console.error('❌ Error in getProduct:', error);
      throw error;
    }
  },

  // Mettre à jour un produit
  async updateProduct(id: number, data: UpdateProductData): Promise<Product> {
    try {
      const token = getAuthToken();
      if (!token) {
        throw new Error('Utilisateur non authentifié');
      }

      const url = `${API_BASE_URL}/listings/listings/${id}/`;
      console.log('🔄 Updating product at:', url, data);
      
      const response = await fetch(url, {
        method: 'PATCH',
        headers: getHeaders(),
        body: JSON.stringify(data),
      });
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(`Erreur HTTP ${response.status}: ${errorData.detail || errorData.message || 'Erreur inconnue'}`);
      }
      
      const updatedProduct = await response.json();
      console.log('✅ Product updated:', updatedProduct);
      
      return updatedProduct;
    } catch (error) {
      console.error('❌ Error in updateProduct:', error);
      throw error;
    }
  },

  // Supprimer un produit
  async deleteProduct(id: number): Promise<void> {
    try {
      const token = getAuthToken();
      if (!token) {
        throw new Error('Utilisateur non authentifié');
      }

      const url = `${API_BASE_URL}/listings/listings/${id}/`;
      console.log('🔄 Deleting product at:', url);
      
      const response = await fetch(url, {
        method: 'DELETE',
        headers: getHeaders(),
      });
      
      if (!response.ok) {
        throw new Error(`Erreur HTTP ${response.status}`);
      }
      
      console.log('✅ Product deleted:', id);
    } catch (error) {
      console.error('❌ Error in deleteProduct:', error);
      throw error;
    }
  },

  // Mettre en vedette/retirer de la vedette un produit
  async toggleFeatured(id: number, isFeatured: boolean): Promise<Product> {
    return this.updateProduct(id, { is_featured: isFeatured });
  },

  // Changer le statut d'un produit
  async updateStatus(id: number, status: Product['status']): Promise<Product> {
    return this.updateProduct(id, { status });
  },

  // Marquer comme vendu
  async markAsSold(id: number): Promise<void> {
    try {
      const token = getAuthToken();
      if (!token) {
        throw new Error('Utilisateur non authentifié');
      }

      const url = `${API_BASE_URL}/listings/listings/${id}/mark_as_sold/`;
      console.log('🔄 Marking product as sold:', url);
      
      const response = await fetch(url, {
        method: 'POST',
        headers: getHeaders(),
      });
      
      if (!response.ok) {
        throw new Error(`Erreur HTTP ${response.status}`);
      }
      
      console.log('✅ Product marked as sold:', id);
    } catch (error) {
      console.error('❌ Error in markAsSold:', error);
      throw error;
    }
  },

  // Désactiver un produit
  async deactivate(id: number): Promise<void> {
    try {
      const token = getAuthToken();
      if (!token) {
        throw new Error('Utilisateur non authentifié');
      }

      const url = `${API_BASE_URL}/listings/listings/${id}/deactivate/`;
      console.log('🔄 Deactivating product:', url);
      
      const response = await fetch(url, {
        method: 'POST',
        headers: getHeaders(),
      });
      
      if (!response.ok) {
        throw new Error(`Erreur HTTP ${response.status}`);
      }
      
      console.log('✅ Product deactivated:', id);
    } catch (error) {
      console.error('❌ Error in deactivate:', error);
      throw error;
    }
  },

  // Réapprovisionner un produit
  async restock(id: number, quantity: number): Promise<Product> {
    try {
      const token = getAuthToken();
      if (!token) {
        throw new Error('Utilisateur non authentifié');
      }

      const url = `${API_BASE_URL}/listings/listings/${id}/restock/`;
      console.log('🔄 Restocking product:', url, quantity);
      
      const response = await fetch(url, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify({ quantity }),
      });
      
      if (!response.ok) {
        throw new Error(`Erreur HTTP ${response.status}`);
      }
      
      const updatedProduct = await response.json();
      console.log('✅ Product restocked:', updatedProduct);
      
      return updatedProduct;
    } catch (error) {
      console.error('❌ Error in restock:', error);
      throw error;
    }
  },

  // Récupérer les catégories
 // src/services/productsApi.ts - CORRIGEZ LA MÉTHODE getCategories

async getCategories(): Promise<Category[]> {
  try {
    const token = getAuthToken();
    if (!token) {
      throw new Error('Utilisateur non authentifié');
    }

    const url = `${API_BASE_URL}/categories/`;
    console.log('🔄 Fetching categories from:', url);
    
    const response = await fetch(url, {
      headers: getHeaders(),
    });
    
    if (!response.ok) {
      throw new Error(`Erreur HTTP ${response.status}`);
    }
    
    const data = await response.json();
    console.log('✅ Categories API response:', data);
    
    // 🔥 CORRECTION: Extraire le tableau results
    if (data.results && Array.isArray(data.results)) {
      return data.results;
    }
    
    // Si l'API retourne directement un tableau
    if (Array.isArray(data)) {
      return data;
    }
    
    // Fallback: retourner un tableau vide
    console.warn('⚠️ Structure de réponse inattendue pour les catégories:', data);
    return [];
    
  } catch (error) {
    console.error('❌ Error in getCategories:', error);
    return [];
  }
},

  // Actions en masse
  async bulkUpdateProducts(productIds: number[], data: UpdateProductData): Promise<void> {
    try {
      const token = getAuthToken();
      if (!token) {
        throw new Error('Utilisateur non authentifié');
      }

      const url = `${API_BASE_URL}/listings/admin/bulk-update/`;
      console.log('🔄 Bulk updating products:', url, productIds);
      
      const response = await fetch(url, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify({
          product_ids: productIds,
          ...data
        }),
      });
      
      if (!response.ok) {
        throw new Error(`Erreur HTTP ${response.status}`);
      }
      
      console.log('✅ Products bulk updated');
    } catch (error) {
      console.error('❌ Error in bulkUpdateProducts:', error);
      throw error;
    }
  },

  async bulkDeleteProducts(productIds: number[]): Promise<void> {
    try {
      const token = getAuthToken();
      if (!token) {
        throw new Error('Utilisateur non authentifié');
      }

      const url = `${API_BASE_URL}/listings/admin/bulk-delete/`;
      console.log('🔄 Bulk deleting products:', url, productIds);
      
      const response = await fetch(url, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify({ product_ids: productIds }),
      });
      
      if (!response.ok) {
        throw new Error(`Erreur HTTP ${response.status}`);
      }
      
      console.log('✅ Products bulk deleted');
    } catch (error) {
      console.error('❌ Error in bulkDeleteProducts:', error);
      throw error;
    }
  },
};

function getDefaultProductStats(): ProductStats {
  return {
    total_products: 0,
    active_products: 0,
    out_of_stock: 0,
    sold_out: 0,
    total_revenue: 0,
    total_sales: 0,
    featured_products: 0,
    average_price: 0,
    most_viewed_category: {
      category: 'Aucune',
      views: 0,
    },
  };
}