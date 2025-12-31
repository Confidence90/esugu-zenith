// src/utils/productUtils.ts
import type { Product } from '@/types/listings';

export function normalizeProduct(product: any): Product {
  return {
    ...product,
    // S'assurer que le user est toujours un objet
    user: typeof product.user === 'string' 
      ? { 
          email: product.user,
          first_name: '',
          last_name: '',
          vendor_profile: undefined
        }
      : product.user,
  };
}

export function getUserDisplayName(product: Product): string {
  if (typeof product.user === 'string') {
    return product.user;
  }
  
  // Si c'est un objet avec des informations
  const user = product.user;
  
  // Essayer d'abord le shop_name du vendeur
  if (user.vendor_profile?.shop_name) {
    return user.vendor_profile.shop_name;
  }
  
  // Sinon, le nom complet
  if (user.first_name || user.last_name) {
    return `${user.first_name || ''} ${user.last_name || ''}`.trim();
  }
  
  // En dernier recours, l'email
  return user.email;
}

export function getUserEmail(product: Product): string {
  if (typeof product.user === 'string') {
    return product.user;
  }
  return product.user.email;
}