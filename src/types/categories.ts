export interface Category {
  id: number;
  name: string;
  description?: string | null;
  image?: string | null;
  parent: number | null;
  subcategories: SubCategory[];
  created_at: string;
  updated_at: string;
  is_active?: boolean;
}

export interface SubCategory {
  id: number;
  name: string;
  description?: string | null;
  parent?: number;
  created_at: string;
  updated_at: string;
}

export interface CategoryWithCount extends Category {
  product_count: number;
  subcategories_count: number;
}

export interface SubCategoryWithCount extends SubCategory {
  product_count: number;
}

export interface CategoryStats {
  total_categories: number;
  total_subcategories: number;
  total_products: number;
  active_categories: number;
  average_per_category: number;
}

export interface FilterParams {
  search?: string;
  type?: 'all' | 'parent' | 'subcategory';
  status?: 'all' | 'active' | 'inactive';
  ordering?: string;
  page?: number;
  page_size?: number;
}