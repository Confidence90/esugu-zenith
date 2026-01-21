import type { 
  Category, 
  CategoryWithCount 
} from '@/types/categories';

const API_BASE_URL = 'http://localhost:8000/api';

const getAuthToken = (): string | null => {
  return localStorage.getItem('access_token') || 
         localStorage.getItem('admin_access_token') ||
         sessionStorage.getItem('access_token');
};

const getHeaders = () => {
  const token = getAuthToken();
  const headers: HeadersInit = {
    'Accept': 'application/json',
    'Content-Type': 'application/json',
  };
  
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  
  return headers;
};

export const categoriesApi = {
  async getCategories(page: number = 1, pageSize: number = 100): Promise<{
    categories: CategoryWithCount[];
    total: number;
    next: string | null;
    previous: string | null;
  }> {
    try {
      const response = await fetch(
        `${API_BASE_URL}/categories/?page=${page}&page_size=${pageSize}`,
        { headers: getHeaders() }
      );

      if (!response.ok) {
        if (response.status === 401) {
          localStorage.removeItem('access_token');
          localStorage.removeItem('admin_access_token');
          throw new Error('Non authentifié - Token invalide ou expiré');
        }
        throw new Error('Erreur lors de la récupération des catégories');
      }
      
      const data = await response.json();
      console.log('Données API catégories:', data);
      
      // Votre API retourne { count, next, previous, results }
      // On doit traiter data.results, pas data directement
      if (!data.results || !Array.isArray(data.results)) {
        console.error('Format de réponse invalide:', data);
        return {
          categories: [],
          total: 0,
          next: null,
          previous: null
        };
      }
      
      // Récupérer le nombre de produits pour chaque catégorie
      const categoriesWithCount = await Promise.all(
        data.results.map(async (category: Category) => {
          // Compter les produits de la catégorie principale
          const mainCategoryCount = await this.getCategoryProductCountByName(category.name);
          
          // Compter les produits de chaque sous-catégorie
          let subcategoriesProductCount = 0;
          const subcategoriesWithCount = await Promise.all(
            (category.subcategories || []).map(async (subcat: any) => {
              const subcatCount = await this.getCategoryProductCountByName(subcat.name);
              subcategoriesProductCount += subcatCount;
              
              return {
                ...subcat,
                product_count: subcatCount,
              };
            })
          );
          
          const totalProductCount = mainCategoryCount + subcategoriesProductCount;
          
          return {
            ...category,
            description: category.description || null,
            image: category.image || null,
            product_count: totalProductCount,
            subcategories_count: category.subcategories?.length || 0,
            subcategories: subcategoriesWithCount, // Ajouter le count aux sous-catégories
          };
        })
      );
      
      return {
        categories: categoriesWithCount,
        total: data.count || 0,
        next: data.next,
        previous: data.previous
      };
    } catch (error) {
      console.error('Error fetching categories:', error);
      throw error;
    }
  },
  async getCategoryProductCountByName(categoryName: string): Promise<number> {
    try {
      const response = await fetch(
        `${API_BASE_URL}/listings/listings/?category=${encodeURIComponent(categoryName)}`,
        { headers: getHeaders() }
      );
      
      if (!response.ok) return 0;
      const data = await response.json();
      return data.count || 0;
    } catch {
      return 0;
    }
  },


async getCategoryProductCount(categoryId: number): Promise<number> {
    try {
      // D'abord récupérer la catégorie pour avoir son nom
      const response = await fetch(
        `${API_BASE_URL}/categories/${categoryId}/`,
        { headers: getHeaders() }
      );
      
      if (!response.ok) return 0;
      const category = await response.json();
      
      // Ensuite chercher les annonces avec le nom
      return this.getCategoryProductCountByName(category.name);
    } catch {
      return 0;
    }
  },

  async createCategory(data: {
    name: string;
    description?: string;
    parent?: number | null;
  }): Promise<Category> {
    const token = getAuthToken();
    if (!token) throw new Error('Non authentifié');

    const response = await fetch(`${API_BASE_URL}/categories/`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.detail || errorData.message || 'Erreur lors de la création');
    }
    
    return response.json();
  },

  async updateCategory(id: number, data: Partial<Category>): Promise<Category> {
    const token = getAuthToken();
    if (!token) throw new Error('Non authentifié');

    const response = await fetch(`${API_BASE_URL}/categories/${id}/`, {
      method: 'PATCH',
      headers: getHeaders(),
    body: JSON.stringify({
        ...data,
        // Assurez-vous que votre backend accepte is_active
        is_active: data.is_active !== undefined ? data.is_active : undefined,
      }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.detail || errorData.message || 'Erreur lors de la mise à jour');
    }
    
    return response.json();
  },

  async deleteCategory(id: number): Promise<void> {
    const token = getAuthToken();
    if (!token) throw new Error('Non authentifié');

    const response = await fetch(`${API_BASE_URL}/categories/${id}/`, {
      method: 'DELETE',
      headers: getHeaders(),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.detail || errorData.message || 'Erreur lors de la suppression');
    }
  },

  async bulkUpdateCategories(categoryIds: number[], data: Partial<Category>): Promise<void> {
    const token = getAuthToken();
    if (!token) throw new Error('Non authentifié');

    const response = await fetch(`${API_BASE_URL}/categories/bulk-action/`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({
        category_ids: categoryIds,
        ...data
      }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.detail || errorData.message || 'Erreur lors de l\'action en masse');
    }
  },

  async bulkDeleteCategories(categoryIds: number[]): Promise<void> {
    await this.bulkUpdateCategories(categoryIds, { action: 'delete' });
  },

  async exportCategories(params?: {
    type?: string;
    status?: string;
  }): Promise<void> {
    try {
      const queryParams = new URLSearchParams();
      
      if (params?.type) queryParams.append('type', params.type);
      if (params?.status) queryParams.append('status', params.status);
      
      const queryString = queryParams.toString();
      const url = `${API_BASE_URL}/categories/export/${queryString ? `?${queryString}` : ''}`;
      
      const response = await fetch(url, {
        headers: getHeaders(),
      });
      
      if (!response.ok) {
        throw new Error(`Erreur HTTP ${response.status}`);
      }
      
      // Télécharger le fichier
      const blob = await response.blob();
      const downloadUrl = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = downloadUrl;
      link.download = `categories_${new Date().toISOString().split('T')[0]}.csv`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(downloadUrl);
      
    } catch (error) {
      console.error('❌ Error in exportCategories:', error);
      throw error;
    }
  },
};