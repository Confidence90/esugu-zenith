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