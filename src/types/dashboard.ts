// src/types/dashboard.ts
export interface DashboardStats {
  total_users: number;
  active_users: number;
  sellers_count: number;
  new_users_today: number;
  role_distribution: {
    buyer: number;
    seller: number;
    admin: number;
  };
  products_count?: number;
  total_revenue?: number;
  recent_orders_count?: number;
}

export interface RecentOrder {
  id: string;
  customer: string;
  product: string;
  amount: string;
  status: 'Complétée' | 'En cours' | 'En attente';
  date: string;
}

export interface TopVendor {
  name: string;
  sales: string;
  orders: number;
  rating: number;
}