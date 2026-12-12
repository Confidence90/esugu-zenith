// src/app/admin/products/page.tsx
"use client";

import { useState, useEffect } from "react";
import { Package, AlertCircle, RefreshCw, ShoppingCart, DollarSign } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import StatCard from "@/components/admin/StatCard";
import { Skeleton } from "@/components/ui/skeleton";
import type { Product } from "@/types/listings";
import { productsApi } from "@/services/productsApi";
import { normalizeProduct } from '@/utils/productUtils';

import ProductsTableCard from '@/components/admin/products/ProductsTableCard';
import ProductDetailsDialog from '@/components/admin/products/ProductDetailsDialog';
import DeleteProductDialog from '@/components/admin/products/DeleteProductDialog';
import BulkProductActionDialog from '@/components/admin/products/BulkProductActionDialog';
// Types pour les filtres
interface FilterParams {
  search: string;
  status: string;
  category: string;
  user: string;
  min_price: string;
  max_price: string;
  ordering: string;
  page: number;
  page_size: number;
}

// Formatage de date simple
const formatDate = (dateString?: string) => {
  if (!dateString) return "Non spécifiée";
  const date = new Date(dateString);
  return date.toLocaleDateString('fr-FR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
};

export default function Products() {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [ordering, setOrdering] = useState<string>("-created_at");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  
  const [products, setProducts] = useState<Product[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingStats, setIsLoadingStats] = useState(true);
  const [stats, setStats] = useState<any>(null);
  const [categories, setCategories] = useState<Array<{id: number, name: string}>>([]);
  const [selectedProducts, setSelectedProducts] = useState<number[]>([]);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isBulkActionDialogOpen, setIsBulkActionDialogOpen] = useState(false);
  const [bulkAction, setBulkAction] = useState<string>("");
  const [viewDialogOpen, setViewDialogOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  
  const { toast } = useToast();

  // Charger les produits
  const loadProducts = async () => {
    try {
      setIsLoading(true);
      
      const params: any = {
        page,
        page_size: pageSize,
        ordering,
      };
      
      if (searchQuery) params.search = searchQuery;
      if (statusFilter !== "all") params.status = statusFilter;
      if (categoryFilter !== "all") params.category = categoryFilter;
      
      const response = await productsApi.getProducts(params);
      const normalizedProducts = response.results.map(product => normalizeProduct(product));
      setProducts(normalizedProducts);
      setTotalCount(response.count);
      
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Erreur",
        description: error.message || "Erreur lors du chargement des produits",
      });
    } finally {
      setIsLoading(false);
    }
  };

  // Charger les statistiques
  const loadStats = async () => {
    try {
      setIsLoadingStats(true);
      const statsData = await productsApi.getProductStats();
      setStats(statsData);
    } catch (error: any) {
      console.error("Erreur stats:", error);
      // On ne montre pas d'erreur pour les stats
    } finally {
      setIsLoadingStats(false);
    }
  };

  // Charger les catégories
  const loadCategories = async () => {
    try {
      const categoriesData = await productsApi.getCategories();
      setCategories(categoriesData);
    } catch (error) {
      console.error("Erreur catégories:", error);
    }
  };

  // Chargement initial
  useEffect(() => {
    loadProducts();
    loadStats();
    loadCategories();
  }, [page, ordering]);

  // Rafraîchir quand les filtres changent
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      setPage(1);
      loadProducts();
    }, 500);
    
    return () => clearTimeout(timeoutId);
  }, [searchQuery, statusFilter, categoryFilter]);

  // Gestion des sélections
  const handleSelectProduct = (productId: number) => {
    setSelectedProducts(prev =>
      prev.includes(productId)
        ? prev.filter(id => id !== productId)
        : [...prev, productId]
    );
  };

  const handleSelectAll = () => {
    if (selectedProducts.length === products.length) {
      setSelectedProducts([]);
    } else {
      setSelectedProducts(products.map(p => p.id));
    }
  };

  // Actions sur les produits
  const handleToggleFeatured = async (product: Product) => {
    try {
      await productsApi.toggleFeatured(product.id, !product.is_featured);
      toast({
        title: "Succès",
        description: `Produit ${product.is_featured ? 'retiré de la vedette' : 'mis en vedette'}`,
      });
      loadProducts();
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Erreur",
        description: error.message || "Erreur lors de la mise à jour",
      });
    }
  };

  const handleUpdateStatus = async (product: Product, newStatus: Product['status']) => {
    try {
      await productsApi.updateStatus(product.id, newStatus);
      toast({
        title: "Succès",
        description: `Statut mis à jour: ${getStatusLabel(newStatus)}`,
      });
      loadProducts();
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Erreur",
        description: error.message || "Erreur lors de la mise à jour",
      });
    }
  };

  const handleDeleteProduct = async (product: Product) => {
    try {
      await productsApi.deleteProduct(product.id);
      toast({
        title: "Succès",
        description: "Produit supprimé avec succès",
      });
      loadProducts();
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Erreur",
        description: error.message || "Erreur lors de la suppression",
      });
    }
  };

  const handleBulkDelete = async () => {
    try {
      await productsApi.bulkDeleteProducts(selectedProducts);
      toast({
        title: "Succès",
        description: `${selectedProducts.length} produits supprimés avec succès`,
      });
      setSelectedProducts([]);
      setIsDeleteDialogOpen(false);
      loadProducts();
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Erreur",
        description: error.message || "Erreur lors de la suppression",
      });
    }
  };

  const handleBulkAction = async () => {
    try {
      switch (bulkAction) {
        case 'featured':
          await productsApi.bulkUpdateProducts(selectedProducts, { is_featured: true });
          break;
        case 'unfeatured':
          await productsApi.bulkUpdateProducts(selectedProducts, { is_featured: false });
          break;
        case 'activate':
          await productsApi.bulkUpdateProducts(selectedProducts, { status: 'active' });
          break;
        case 'deactivate':
          await productsApi.bulkUpdateProducts(selectedProducts, { status: 'expired' });
          break;
        default:
          return;
      }
      
      toast({
        title: "Succès",
        description: "Action effectuée avec succès",
      });
      setSelectedProducts([]);
      setIsBulkActionDialogOpen(false);
      loadProducts();
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Erreur",
        description: error.message || "Erreur lors de l'action",
      });
    }
  };

  // 🔥 FONCTION: Voir les détails d'un produit
  const handleViewDetails = (product: Product) => {
    setSelectedProduct(product);
    setViewDialogOpen(true);
  };

  // Fonctions utilitaires
  const getStatusColor = (status: Product['status']) => {
    switch (status) {
      case 'active': return 'bg-green-100 text-green-800 border-green-300';
      case 'out_of_stock': return 'bg-yellow-100 text-yellow-800 border-yellow-300';
      case 'sold': return 'bg-blue-100 text-blue-800 border-blue-300';
      case 'expired': return 'bg-gray-100 text-gray-800 border-gray-300';
      default: return 'bg-gray-100 text-gray-800 border-gray-300';
    }
  };

  const getStatusLabel = (status: Product['status']) => {
    switch (status) {
      case 'active': return 'En ligne';
      case 'out_of_stock': return 'Rupture';
      case 'sold': return 'Vendu';
      case 'expired': return 'Expiré';
      default: return 'Inconnu';
    }
  };

  const getConditionLabel = (condition: string) => {
    return condition === 'new' ? 'Neuf' : 'Occasion';
  };

  const getTypeLabel = (type: string) => {
    return type === 'sale' ? 'Vente' : 'Location';
  };

  // Pagination
  const totalPages = Math.ceil(totalCount / pageSize);
  const canGoBack = page > 1;
  const canGoForward = page < totalPages;

  const handlePreviousPage = () => {
    if (canGoBack) setPage(page - 1);
  };

  const handleNextPage = () => {
    if (canGoForward) setPage(page + 1);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-foreground mb-2">
            Gestion des produits
          </h1>
          <p className="text-muted-foreground">
            Administrez les annonces et les produits de la plateforme
          </p>
        </div>
        
        <div className="flex gap-2">
          <Button variant="outline" onClick={loadProducts}>
            <RefreshCw className="h-4 w-4 mr-2" />
            Actualiser
          </Button>
        </div>
      </div>

      {/* Stats */}
      {isLoadingStats ? (
        <div className="grid gap-6 md:grid-cols-4">
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} className="h-32 rounded-xl" />
          ))}
        </div>
      ) : stats ? (
        <div className="grid gap-6 md:grid-cols-4">
          <StatCard
            title="Produits en ligne"
            value={stats.active_products?.toString() || "0"}
            icon={Package}
            variant="primary"
            subtitle={`Sur ${stats.total_products || 0} au total`}
          />
          <StatCard
            title="En rupture"
            value={stats.out_of_stock?.toString() || "0"}
            icon={AlertCircle}
            variant="destructive"
            subtitle="À réapprovisionner"
          />
          <StatCard
            title="Produits vendus"
            value={stats.sold_out?.toString() || "0"}
            icon={ShoppingCart}
            variant="success"
            subtitle="Ce mois"
          />
          <StatCard
            title="Revenus"
            value={stats.total_revenue ? `${stats.total_revenue.toLocaleString('fr-FR')} XOF` : "0 XOF"}
            icon={DollarSign}
            variant="warning"
            subtitle="Total"
          />
        </div>
      ) : null}

      {/* Products Table */}
      <ProductsTableCard
        canGoBack={canGoBack}
        canGoForward={canGoForward}
        categories={categories}
        categoryFilter={categoryFilter}
        getConditionLabel={getConditionLabel}
        getStatusColor={getStatusColor}
        getStatusLabel={getStatusLabel}
        getTypeLabel={getTypeLabel}
        handleDeleteProduct={handleDeleteProduct}
        handleNextPage={handleNextPage}
        handlePreviousPage={handlePreviousPage}
        handleSelectAll={handleSelectAll}
        handleSelectProduct={handleSelectProduct}
        handleToggleFeatured={handleToggleFeatured}
        handleUpdateStatus={handleUpdateStatus}
        handleViewDetails={handleViewDetails}
        isLoading={isLoading}
        ordering={ordering}
        page={page}
        pageSize={pageSize}
        products={products}
        searchQuery={searchQuery}
        selectedProducts={selectedProducts}
        setCategoryFilter={setCategoryFilter}
        setIsBulkActionDialogOpen={setIsBulkActionDialogOpen}
        setIsDeleteDialogOpen={setIsDeleteDialogOpen}
        setOrdering={setOrdering}
        setSearchQuery={setSearchQuery}
        setSelectedProducts={setSelectedProducts}
        setStatusFilter={setStatusFilter}
        statusFilter={statusFilter}
        totalCount={totalCount}
        totalPages={totalPages}
      />

      {/* 🔥 DIALOG: Voir les détails du produit */}
      <ProductDetailsDialog
        formatDate={formatDate}
        getConditionLabel={getConditionLabel}
        getStatusColor={getStatusColor}
        getStatusLabel={getStatusLabel}
        getTypeLabel={getTypeLabel}
        selectedProduct={selectedProduct}
        setViewDialogOpen={setViewDialogOpen}
        viewDialogOpen={viewDialogOpen}
      />

      {/* Dialog de suppression */}
      <DeleteProductDialog
        handleBulkDelete={handleBulkDelete}
        isDeleteDialogOpen={isDeleteDialogOpen}
        selectedProducts={selectedProducts}
        setIsDeleteDialogOpen={setIsDeleteDialogOpen}
      />

      {/* Dialog d'actions en masse */}
      <BulkProductActionDialog
        bulkAction={bulkAction}
        handleBulkAction={handleBulkAction}
        isBulkActionDialogOpen={isBulkActionDialogOpen}
        selectedProducts={selectedProducts}
        setBulkAction={setBulkAction}
        setIsBulkActionDialogOpen={setIsBulkActionDialogOpen}
      />
    </div>
  );
}