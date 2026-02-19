// src/types/vendor.ts - CRÉEZ CE FICHIER
export interface VendorProduct {
  id: number;
  title: string;
  description: string;
  price: number;
  category_name: string;
  available_quantity: number;
  quantity: number;
  quantity_sold: number;
  status: 'active' | 'out_of_stock' | 'expired' | 'sold';
  condition: 'new' | 'used';
  is_out_of_stock: boolean;
  images?: Array<{
    id: number;
    image: string;
    is_primary: boolean;
  }>;
}
// src/types/vendor.ts - AJOUTEZ CES TYPES

export interface VendorKYC {
  id: number;
  user_info: {
    id: number;
    email: string;
    full_name: string;
    phone: string;
    is_active: boolean;
    is_seller_pending: boolean;
  };
  shop_info: {
    shop_name: string;
    contact_name: string;
    contact_email: string;
    contact_phone: string;
    account_type: string;
  };
  id_type?: string;
  documents: {
    id_front?: string;
    id_back?: string;
    proof_of_address?: string;
    business_registration?: string;
  };
  status: string;
  verification_status: string;
  kyc_confidence_score: number;
  kyc_submitted_at: string;
  submitted_at_formatted: string;
  kyc_reviewed_at?: string;
  kyc_reviewed_by?: any;
  kyc_rejection_reason?: string;
}

export interface KYCResponse {
  count: number;
  results: VendorKYC[];
  page: number;
  page_size: number;
  total_pages: number;
}

export interface KYCStats {
  total_submitted: number;
  pending_review: number;
  approved: number;
  rejected: number;
  today_submissions: number;
  avg_kyc_score: number;
  account_type_distribution: {
    individual: number;
    company: number;
  };
  total_vendors: number;
}
// src/types/vendor.ts
export interface Vendor {
  id: number;
  
  user_id: number;
  email: string;
  first_name: string;
  last_name: string;
  username: string;
  phone?: string;
  country_code?: string;
  location?: string;
  role: 'buyer' | 'seller' | 'admin';
  is_active: boolean;
  is_staff: boolean;
  is_superuser: boolean;
  is_seller: boolean;
  is_seller_pending: boolean;
  is_verified: boolean;
  auth_provider: string;
  created_at: string;
  last_login?: string;
  
  // Informations du profil vendeur
  vendor_profile?: {
    id: number;
    shop_name: string;
    contact_name: string;
    contact_email: string;
    contact_phone?: string;
    business_license?: string;
    tax_id?: string;
    account_type: 'individual' | 'business';
    is_completed: boolean;
    verified_at?: string;
    status: 'pending' | 'approved' | 'rejected';
    verification_status: string;
    kyc_rejection_reason?: string;
    created_at: string;
    updated_at: string;
  };
  
  // Statistiques
  stats?: {
    total_products: number;
    active_products: number;
    total_sales: number;
    total_revenue: number;
    avg_rating: number;
    total_reviews: number;
  };
}

export interface VendorsResponse {
  count: number;
  results: Vendor[];
  page: number;
  page_size: number;
  total_pages: number;
}

export interface VendorStats {
  total_vendors: number;
  active_vendors: number;
  pending_vendors: number;
  total_revenue: number;
  avg_rating: number;
  new_vendors_today: number;
  kyc_distribution: {
    pending: number;
    approved: number;
    rejected: number;
  };
}