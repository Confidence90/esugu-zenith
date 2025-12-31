// src/types/listings.ts
export interface Product {
  id: number;
  title: string;
  description: string;
  price: number;
  price_formatted: string;
  status: 'active' | 'sold' | 'expired' | 'out_of_stock';
  type: 'sale' | 'rental';
  condition: 'new' | 'used';
  location: string;
  quantity: number;
  quantity_sold: number;
  available_quantity: number;
  is_out_of_stock: boolean;
  is_featured: boolean;
  views_count: number;
  unique_visitors: number;
  category: number;
  category_name: string;
  user:  {
    id: number;
    email: string;
    first_name: string;
    last_name: string;
    vendor_profile?: {
      shop_name: string;
    };
  };
  images: Array<{
    id: number;
    image: string;
    created_at: string;
  }>;
  created_at: string;
  updated_at: string;
}

export interface ProductsResponse {
  count: number;
  next: string | null;
  previous: string | null;
  results: Product[];
}

export interface ProductStats {
  total_products: number;
  active_products: number;
  out_of_stock: number;
  sold_out: number;
  total_revenue: number;
  total_sales: number;
  featured_products: number;
  average_price: number;
  most_viewed_category: {
    category: string;
    views: number;
  };
}

export interface Category {
  id: number;
  name: string;
  slug: string;
  description?: string;
  parent?: number;
  subcategories?: Category[];
}

export interface CreateProductData {
  title: string;
  description: string;
  price: number;
  type: 'sale' | 'rental';
  condition: 'new' | 'used';
  location: string;
  category: number;
  quantity: number;
  is_featured?: boolean;
  images?: File[];
}

export interface UpdateProductData {
  title?: string;
  description?: string;
  price?: number;
  status?: Product['status'];
  quantity?: number;
  is_featured?: boolean;
}