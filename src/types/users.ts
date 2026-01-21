// src/types/users.ts - AJOUTEZ CE FICHIER
export interface VendorProfile {
  id: number;
  shop_name: string;
  contact_name: string;
  contact_email: string;
  contact_phone: string;
  description?: string;
  address?: string;
  business_license?: string;
  tax_id?: string;
  account_type: 'individual' | 'business';
  is_completed: boolean;
  status: 'pending' | 'approved' | 'rejected';
  verification_status: 'pending' | 'verified' | 'rejected';
  verification_notes?: string;
  verified_at?: string;
  created_at: string;
  updated_at: string;
  // Stats additionnelles pour l'admin
  stats?: {
    total_products: number;
    total_sales: number;
    total_revenue: number;
    avg_rating: number;
    total_reviews: number;
  };
}

export interface User {
  id: number;
  email: string;
  first_name: string;
  last_name: string;
  username: string;
  phone: string;
  country_code: string;
  location: string;
  role: 'buyer' | 'seller' | 'admin';
  is_staff: boolean;
  is_superuser: boolean;
  is_active: boolean;
  is_verified: boolean;
  is_seller: boolean;
  is_seller_pending: boolean;
  auth_provider: string;
  created_at: string;
  last_login: string;
  vendor_profile?: VendorProfile | null;
  avatar?: string;
  bio?: string;
  stripe_account_id?: string;
  kyc_status?: 'pending' | 'approved' | 'rejected';
}

export interface Stats {
  total_users: number;
  active_users: number;
  sellers_count: number;
  new_users_today: number;
  role_distribution: {
    buyer: number;
    seller: number;
    admin: number;
  };
}

export interface UsersResponse {
  count: number;
  results: User[];
  data?: User[];
  next?: string | null;
  previous?: string | null;
}
export interface AdminVendor extends User {
  vendor_profile: VendorProfile; // 🔥 Garanti d'exister pour les vendeurs
}