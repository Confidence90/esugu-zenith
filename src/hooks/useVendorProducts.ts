// src/hooks/useVendorProducts.ts - CRÉEZ CE FICHIER
import { useState, useEffect } from 'react';
import { vendorApi } from '@/services/vendorApi';
import type { VendorProduct } from '@/types/vendor';

export function useVendorProducts() {
  const [products, setProducts] = useState<VendorProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const productsData = await vendorApi.getVendorProducts();
      setProducts(productsData);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erreur lors du chargement des produits';
      setError(errorMessage);
      console.error('❌ Error fetching vendor products:', err);
    } finally {
      setLoading(false);
    }
  };

  const deleteProduct = async (productId: number) => {
    try {
      await vendorApi.deleteProduct(productId);
      setProducts(prev => prev.filter(product => product.id !== productId));
    } catch (err) {
      console.error('❌ Error deleting product:', err);
      throw err;
    }
  };

  const updateProduct = async (productId: number, data: Partial<VendorProduct>) => {
    try {
      const updatedProduct = await vendorApi.updateProduct(productId, data);
      setProducts(prev => prev.map(product => 
        product.id === productId ? { ...product, ...updatedProduct } : product
      ));
      return updatedProduct;
    } catch (err) {
      console.error('❌ Error updating product:', err);
      throw err;
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  return {
    products,
    loading,
    error,
    refetch: fetchProducts,
    deleteProduct,
    updateProduct,
  };
}