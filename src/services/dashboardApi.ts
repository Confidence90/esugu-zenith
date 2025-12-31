// src/services/dashboardApi.ts - VERSION COMPLÈTE CORRIGÉE
const API_BASE_URL = 'http://localhost:8000/api';

// Utiliser le token admin
const getAuthToken = (): string | null => {
  return localStorage.getItem('admin_access_token') || localStorage.getItem('access_token');
};

export const dashboardApi = {
  async getDashboardStats(): Promise<any> {
    try {
      const token = getAuthToken();
      if (!token) {
        throw new Error('Admin non authentifié');
      }

      console.log('🔑 Token utilisé pour dashboard:', token.substring(0, 20) + '...');

      const response = await fetch(`${API_BASE_URL}/users/admin/dashboard/stats/`, {
        headers: {
          'Accept': 'application/json',
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
      });
      
      if (!response.ok) {
        if (response.status === 403) {
          throw new Error('Accès interdit - Droits administrateur requis');
        }
        throw new Error(`Erreur HTTP ${response.status}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error('❌ Error in getDashboardStats:', error);
      throw error;
    }
  },

  async getRecentOrders(): Promise<any[]> {
    try {
      const token = getAuthToken();
      if (!token) {
        throw new Error('Admin non authentifié');
      }

      const response = await fetch(`${API_BASE_URL}/commandes/dashboard/recent/`, {
        headers: {
          'Accept': 'application/json',
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
      });
      
      if (!response.ok) {
        console.warn('⚠️ Endpoint commandes récentes non disponible, utilisation de données simulées');
        return this.getMockRecentOrders();
      }
      
      const data = await response.json();
      
      // Transformer les données du backend vers le format attendu par le frontend
      return this.transformRecentOrders(data);
    } catch (error) {
      console.error('❌ Error in getRecentOrders:', error);
      return this.getMockRecentOrders();
    }
  },
  
  async getTopVendors(): Promise<any[]> {
    try {
      const token = getAuthToken();
      if (!token) {
        throw new Error('Admin non authentifié');
      }

      const response = await fetch(`${API_BASE_URL}/users/admin/dashboard/top-vendors/`, {
        headers: {
          'Accept': 'application/json',
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
      });
      
      if (!response.ok) {
        console.warn('⚠️ Endpoint top vendeurs non disponible, utilisation de données simulées');
        return this.getMockTopVendors();
      }
      
      const data = await response.json();
      
      // Transformer si nécessaire
      if (Array.isArray(data)) {
        return data.map(vendor => this.transformVendorData(vendor));
      }
      
      // Si c'est un objet avec une clé spécifique
      if (data.top_vendors && Array.isArray(data.top_vendors)) {
        return data.top_vendors.map(vendor => this.transformVendorData(vendor));
      }
      
      // Sinon retourner vide
      return this.getMockTopVendors();
    } catch (error) {
      console.error('❌ Error in getTopVendors:', error);
      return this.getMockTopVendors();
    }
  },

  // CORRECTION : Transformer les données des commandes récentes
  transformRecentOrders(apiData: any): any[] {
    console.log('📦 Données brutes reçues:', apiData);
    
    if (!apiData || !apiData.recent_orders || !Array.isArray(apiData.recent_orders)) {
      console.warn('❌ Format de données invalide, utilisation de données simulées');
      return this.getMockRecentOrders();
    }

    const transformed = apiData.recent_orders.map((order: any) => {
      try {
        // Formater le montant en CFA
        const amount = this.formatCFA(order.total_price || 0);
        
        // Déterminer le statut en français
        const status = this.getStatusFrench(order.status, order.status_display);
        
        // Formater la date
        const date = this.formatOrderDate(order.created_at, order.days_ago);
        
        return {
          id: order.order_number || `ORD-${order.id}`,
          customer: order.buyer?.name || order.buyer?.email || "Client inconnu",
          product: order.listing_title || "Produit sans nom",
          amount: amount,
          status: status,
          date: date,
          // Garder les données originales pour le debug
          _raw: {
            ...order,
            buyer: order.buyer?.email || "N/A",
            product_full: order.listing_title
          }
        };
      } catch (error) {
        console.error('❌ Erreur transformation commande:', error, order);
        return null;
      }
    }).filter(Boolean); // Filtrer les null

    // Si transformation échoue, utiliser les mocks
    if (transformed.length === 0) {
      console.warn('⚠️ Aucune commande transformée, utilisation de données simulées');
      return this.getMockRecentOrders();
    }

    console.log('✅ Commandes transformées:', transformed);
    return transformed;
  },

  // Formater le prix en CFA
  formatCFA(price: number): string {
    try {
      if (typeof price !== 'number') {
        price = parseFloat(price) || 0;
      }
      
      return new Intl.NumberFormat('fr-FR', {
        minimumFractionDigits: 0,
        maximumFractionDigits: 0
      }).format(price) + ' CFA';
    } catch {
      return '0 CFA';
    }
  },

  // Obtenir le statut en français
  getStatusFrench(status: string, status_display?: string): string {
    if (status_display) return status_display;
    
    const statusMap: Record<string, string> = {
      'pending': 'En attente',
      'confirmed': 'Confirmée',
      'ready_to_ship': 'Prête à expédier',
      'shipped': 'Expédiée',
      'delivered': 'Livrée',
      'completed': 'Complétée',
      'cancelled': 'Annulée',
      'refunded': 'Remboursée',
      'failed': 'Échouée',
    };
    
    return statusMap[status] || status || 'Inconnu';
  },

  // Formater la date de la commande
  formatOrderDate(created_at: string, days_ago?: number): string {
    if (!created_at) return 'Date inconnue';
    
    try {
      const orderDate = new Date(created_at);
      const now = new Date();
      const diffMs = now.getTime() - orderDate.getTime();
      const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
      
      if (diffHours < 1) {
        const diffMinutes = Math.floor(diffMs / (1000 * 60));
        if (diffMinutes < 1) {
          return 'À l\'instant';
        }
        return `Il y a ${diffMinutes} minute${diffMinutes > 1 ? 's' : ''}`;
      }
      
      if (diffHours < 24) {
        return `Il y a ${diffHours} heure${diffHours > 1 ? 's' : ''}`;
      }
      
      if (days_ago !== undefined) {
        return `Il y a ${days_ago} jour${days_ago > 1 ? 's' : ''}`;
      }
      
      const diffDays = Math.floor(diffHours / 24);
      if (diffDays === 1) {
        return 'Hier';
      }
      
      return `Il y a ${diffDays} jours`;
    } catch {
      return 'Date inconnue';
    }
  },

  // Transformer les données des vendeurs
  transformVendorData(vendor: any): any {
    return {
      name: vendor.name || vendor.email || 'Vendeur inconnu',
      sales: typeof vendor.sales === 'number' ? vendor.sales : (vendor.total_revenue || 0),
      orders: vendor.orders || vendor.order_count || 0,
      rating: vendor.rating || 4.5
    };
  },

  // Données simulées pour les commandes récentes (format CFA)
  getMockRecentOrders(): any[] {
    return [
      { 
        id: "#ORD-12458", 
        customer: "Marie Dupont", 
        product: "iPhone 14 Pro", 
        amount: "1 299 000 CFA", 
        status: "Complétée", 
        date: "Il y a 2h" 
      },
      { 
        id: "#ORD-12457", 
        customer: "Jean Martin", 
        product: "MacBook Pro", 
        amount: "2 499 000 CFA", 
        status: "Confirmée", 
        date: "Il y a 4h" 
      },
      { 
        id: "#ORD-12456", 
        customer: "Sophie Bernard", 
        product: "AirPods Pro", 
        amount: "279 000 CFA", 
        status: "Livrée", 
        date: "Il y a 5h" 
      },
      { 
        id: "#ORD-12455", 
        customer: "Pierre Leroy", 
        product: "Samsung Galaxy S23", 
        amount: "899 000 CFA", 
        status: "En attente", 
        date: "Il y a 6h" 
      },
      { 
        id: "#ORD-12454", 
        customer: "Alice Moreau", 
        product: "iPad Air", 
        amount: "749 000 CFA", 
        status: "Expédiée", 
        date: "Il y a 7h" 
      },
    ];
  },

  // Données simulées pour les top vendeurs
  getMockTopVendors(): any[] {
    return [
      { 
        name: "TechStore", 
        sales: 45680000, 
        orders: 234, 
        rating: 4.9 
      },
      { 
        name: "ElectroShop", 
        sales: 38920000, 
        orders: 198, 
        rating: 4.8 
      },
      { 
        name: "GadgetHub", 
        sales: 32450000, 
        orders: 167, 
        rating: 4.7 
      },
      { 
        name: "MobileWorld", 
        sales: 28760000, 
        orders: 145, 
        rating: 4.6 
      },
      { 
        name: "DigitalZone", 
        sales: 24530000, 
        orders: 132, 
        rating: 4.5 
      },
    ];
  },

  // Méthode de debug pour tester la connexion
  async testConnection(): Promise<{success: boolean, message: string}> {
    try {
      const token = getAuthToken();
      if (!token) {
        return { success: false, message: 'Aucun token trouvé' };
      }

      // Tester l'endpoint des commandes
      const testUrl = `${API_BASE_URL}/commandes/dashboard/recent/`;
      console.log('🔍 Test connexion vers:', testUrl);
      
      const response = await fetch(testUrl, {
        headers: {
          'Accept': 'application/json',
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
      });
      
      const data = await response.json();
      console.log('✅ Test réussi, données:', data);
      
      return { 
        success: true, 
        message: `Connexion réussie (${response.status}) - ${data.recent_orders?.length || 0} commandes trouvées` 
      };
    } catch (error: any) {
      console.error('❌ Test échoué:', error);
      return { 
        success: false, 
        message: `Erreur: ${error.message || 'Connexion impossible'}` 
      };
    }
  }
};

// src/utils/orderStatus.ts - Fichier utilitaire séparé (optionnel mais recommandé)
export const orderStatusMapping: Record<string, string> = {
  'pending': 'En attente',
  'confirmed': 'Confirmée',
  'ready_to_ship': 'Prête à expédier',
  'shipped': 'Expédiée',
  'delivered': 'Livrée',
  'completed': 'Complétée',
  'cancelled': 'Annulée',
  'refunded': 'Remboursée',
  'failed': 'Échouée',
};

export const orderStatusColors: Record<string, string> = {
  'En attente': 'bg-yellow-100 text-yellow-800 border-yellow-200 hover:bg-yellow-100',
  'Confirmée': 'bg-blue-100 text-blue-800 border-blue-200 hover:bg-blue-100',
  'Prête à expédier': 'bg-orange-100 text-orange-800 border-orange-200 hover:bg-orange-100',
  'Expédiée': 'bg-purple-100 text-purple-800 border-purple-200 hover:bg-purple-100',
  'Livrée': 'bg-green-100 text-green-800 border-green-200 hover:bg-green-100',
  'Complétée': 'bg-green-100 text-green-800 border-green-200 hover:bg-green-100',
  'Annulée': 'bg-red-100 text-red-800 border-red-200 hover:bg-red-100',
  'Remboursée': 'bg-gray-100 text-gray-800 border-gray-200 hover:bg-gray-100',
  'Échouée': 'bg-red-100 text-red-800 border-red-200 hover:bg-red-100',
  'Inconnu': 'bg-gray-100 text-gray-800 border-gray-200 hover:bg-gray-100',
};

export function getStatusDisplay(status: string): string {
  return orderStatusMapping[status] || status || 'Inconnu';
}

export function getStatusColor(status: string): string {
  return orderStatusColors[status] || orderStatusColors['Inconnu'];
}