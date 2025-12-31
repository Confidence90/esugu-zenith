import type { Order, OrderItem } from '@/types/orders';

// Formatage de date
export function formatDate(dateString: string): string {
  try {
    const date = new Date(dateString);
    return date.toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  } catch (error) {
    return 'Date invalide';
  }
}

// Formatage de prix
export function formatPrice(price: number): string {
  return new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency: 'XOF',
    minimumFractionDigits: 0,
  }).format(price);
}

// Normalisation des données de commande
export function normalizeOrder(order: any): Order {
  // Votre API retourne 'buyer', pas 'user'
  const buyer = order.buyer || order.user;
  
  // Créer un tableau d'items à partir du listing
  const items: OrderItem[] = [{
    id: order.id || 0,
    listing: order.listing ? {
      id: order.listing.id,
      title: order.listing.title,
      price: order.listing.price,
      user: order.listing.user || {
        id: 0,
        email: '',
        first_name: '',
        last_name: ''
      }
    } : undefined,
    listing_title: order.listing?.title || 'Produit sans titre',
    quantity: order.quantity || 1,
    price: order.listing?.price || order.total_price || 0,
    subtotal: order.total_price || 0
  }];
  
  return {
    id: order.id || 0,
    order_number: order.order_number || `CMD${order.id || '0000'}`,
    user: buyer || {  // Utiliser buyer si disponible
      id: 0,
      email: '',
      first_name: '',
      last_name: '',
      phone: ''
    },
    items: items,
    listing: order.listing ? {
      id: order.listing.id,
      title: order.listing.title,
      price: order.listing.price,
      user: order.listing.user || {
        id: 0,
        email: '',
        first_name: '',
        last_name: ''
      }
    } : undefined,
    status: order.status || 'pending',
    total_price: order.total_price || 0,
    quantity: order.quantity || 1,
    shipping_country: order.shipping_country || '',
    shipping_method: order.shipping_method || '',
    is_packaged: order.is_packaged || false,
    created_at: order.created_at || new Date().toISOString(),
    updated_at: order.updated_at || new Date().toISOString(),
    customer_notes: order.customer_notes,
    shipping_address: order.shipping_address,
    transaction: order.transaction,
  };
}

// Obtenir le nom complet du client
export function getCustomerDisplayName(order: Order): string {
  const user = order.user;
  
  if (!user) {
    // Fallback: vérifier si l'objet a un buyer
    const buyer = (order as any).buyer;
    if (buyer) {
      if (buyer.first_name || buyer.last_name) {
        return `${buyer.first_name || ''} ${buyer.last_name || ''}`.trim();
      }
      return buyer.email || 'Client anonyme';
    }
    return 'Client anonyme';
  }
  
  if (user.first_name || user.last_name) {
    return `${user.first_name || ''} ${user.last_name || ''}`.trim();
  }
  
  return user.email || 'Client anonyme';
}

// Obtenir le nom du vendeur (depuis le premier item)
export function getSellerDisplayName(order: Order): string {
  const firstItem = order.items?.[0];
  if (!firstItem?.listing?.user) {
    return 'Vendeur inconnu';
  }
  
  const seller = firstItem.listing.user;
  
  if (seller.first_name || seller.last_name) {
    return `${seller.first_name || ''} ${seller.last_name || ''}`.trim();
  }
  
  return seller.email || 'Vendeur inconnu';
}

// Configuration des statuts basée sur votre backend
export const statusConfig = {
  pending: { 
    label: "En attente", 
    color: "bg-yellow-100 text-yellow-800 border-yellow-300", 
  },
  confirmed: { 
    label: "Confirmée", 
    color: "bg-blue-100 text-blue-800 border-blue-300", 
  },
  ready_to_ship: { 
    label: "Prêt à expédier", 
    color: "bg-orange-100 text-orange-800 border-orange-300", 
  },
  shipped: { 
    label: "Expédiée", 
    color: "bg-purple-100 text-purple-800 border-purple-300", 
  },
  delivered: { 
    label: "Livrée", 
    color: "bg-green-100 text-green-800 border-green-300", 
  },
  cancelled: { 
    label: "Annulée", 
    color: "bg-red-100 text-red-800 border-red-300", 
  },
  refunded: { 
    label: "Remboursée", 
    color: "bg-gray-100 text-gray-800 border-gray-300", 
  },
  failed: { 
    label: "Échouée", 
    color: "bg-red-50 text-red-700 border-red-200", 
  },
};

// Obtenir le label d'un statut
export function getStatusLabel(status: string): string {
  return statusConfig[status as keyof typeof statusConfig]?.label || status;
}

// Obtenir la couleur d'un statut
export function getStatusColor(status: string): string {
  return statusConfig[status as keyof typeof statusConfig]?.color || 'bg-gray-100 text-gray-800 border-gray-300';
}

// Calculer le nombre de jours depuis la création
export function getDaysSinceCreation(order: Order): number {
  const created = new Date(order.created_at);
  const now = new Date();
  const diffTime = Math.abs(now.getTime() - created.getTime());
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
}