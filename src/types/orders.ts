export interface Order {
  id: number;
  order_number: string;
  user: {  // Note: Votre backend utilise "user" au lieu de "buyer"
    id: number;
    email: string;
    first_name: string;
    last_name: string;
    phone?: string;
  };
  items: OrderItem[];  // Votre backend semble avoir des items séparés
  listing?: {  // Pour compatibilité avec votre code existant
    id: number;
    title: string;
    price: number;
    user: {
      id: number;
      email: string;
      first_name: string;
      last_name: string;
    };
  };
  status: OrderStatus;
  total_price: number;
  quantity?: number;  // Calculé à partir des items
  shipping_country: string;
  shipping_method: string;
  is_packaged: boolean;
  created_at: string;
  updated_at: string;
  customer_notes?: string;
  shipping_address?: string;
  transaction?: {
    id: number;
    status: string;
    payment_method: string;
  };
}

export interface OrderItem {
  id: number;
  listing: {
    id: number;
    title: string;
    price: number;
    user: {
      id: number;
      email: string;
      first_name: string;
      last_name: string;
    };
  };
  quantity: number;
  price: number;
  subtotal?: number;
  listing_title?: string; 
}

export type OrderStatus = 
  | 'pending'
  | 'confirmed'
  | 'ready_to_ship'
  | 'shipped'
  | 'delivered'
  | 'cancelled'
  | 'refunded'
  | 'failed';

export interface OrdersResponse {
  count: number;
  next: string | null;
  previous: string | null;
  results: Order[];
}

export interface OrderStats {
  total_orders: number;
  total_revenue: number;
  monthly_orders: number;
  status_stats: {
    [key: string]: number;
  };
  admin_stats?: {
    orders_last_7_days: number;
    revenue_last_7_days: number;
    average_order_value: number;
    pending_orders: number;
    completed_orders: number;
    cancelled_orders: number;
  };
}

export interface FilterParams {
  page?: number;
  page_size?: number;
  status?: string;
  search?: string;
  start_date?: string;
  end_date?: string;
  ordering?: string;
}
// src/types/orders.ts - Ajoutez cette interface
export interface BulkUpdateData {
  status?: string;
  is_packaged?: boolean;
  action?: string;
}
/** Alerte affichée dans l'en-tête de l'administration. */
export interface Alert {
  type: 'danger' | 'warning' | 'info' | 'success';
  title: string;
  message: string;
  priority: 'high' | 'medium' | 'low';
  action_url?: string;
}

/** Répartition géographique des ventes (page Géographie). */
export interface GeographicData {
  by_country: { country: string; orders: number; revenue: number; avg_order_value: number }[];
  by_location: { location: string; customers: number; orders: number; total_spent: number }[];
}
