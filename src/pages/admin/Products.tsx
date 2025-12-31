// src/app/admin/products/page.tsx
"use client";

import { useState, useEffect } from "react";
import { 
  Package, 
  Search, 
  Filter,
  Eye,
  Trash2,
  MoreHorizontal,
  TrendingUp,
  AlertCircle,
  CheckCircle,
  Edit,
  EyeOff,
  Star,
  StarOff,
  RefreshCw,
  ShoppingCart,
  DollarSign,
  BarChart3,
  Upload,
  Download,
  X,
  ChevronLeft,
  ChevronRight,
  Calendar,
  MapPin,
  Tag,
  Users,
  Clock,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import StatCard from "@/components/admin/StatCard";
import { Skeleton } from "@/components/ui/skeleton";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { Product } from "@/types/listings";
import { productsApi } from "@/services/productsApi";
import { normalizeProduct, getUserDisplayName, getUserEmail } from '@/utils/productUtils';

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
      <Card className="shadow-md">
        <CardContent className="p-6">
          {/* Toolbar */}
          <div className="flex flex-col lg:flex-row gap-4 mb-6">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Rechercher par titre, description, vendeur..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            
            <div className="flex gap-2">
              <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                <SelectTrigger className="w-[180px]">
                  <Filter className="h-4 w-4 mr-2" />
                  <SelectValue placeholder="Toutes catégories" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Toutes catégories</SelectItem>
                  {categories.map(category => (
                    <SelectItem key={category.id} value={category.name}>
                      {category.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-[150px]">
                  <SelectValue placeholder="Tous les statuts" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tous les statuts</SelectItem>
                  <SelectItem value="active">En ligne</SelectItem>
                  <SelectItem value="out_of_stock">Rupture</SelectItem>
                  <SelectItem value="sold">Vendu</SelectItem>
                  <SelectItem value="expired">Expiré</SelectItem>
                </SelectContent>
              </Select>

              <Select value={ordering} onValueChange={setOrdering}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Trier par" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="-created_at">Plus récent</SelectItem>
                  <SelectItem value="created_at">Plus ancien</SelectItem>
                  <SelectItem value="price">Prix croissant</SelectItem>
                  <SelectItem value="-price">Prix décroissant</SelectItem>
                  <SelectItem value="-views_count">Plus vus</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Actions en masse */}
          {selectedProducts.length > 0 && (
            <div className="mb-4 p-3 bg-muted rounded-lg flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium">
                  {selectedProducts.length} produit(s) sélectionné(s)
                </span>
              </div>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setIsBulkActionDialogOpen(true)}
                >
                  Actions en masse
                </Button>
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={() => setIsDeleteDialogOpen(true)}
                >
                  <Trash2 className="h-4 w-4 mr-2" />
                  Supprimer
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setSelectedProducts([])}
                >
                  <X className="h-4 w-4 mr-2" />
                  Annuler
                </Button>
              </div>
            </div>
          )}

          {/* Table */}
          <div className="rounded-lg border">
            {isLoading ? (
              <div className="p-8 space-y-4">
                {[...Array(5)].map((_, i) => (
                  <Skeleton key={i} className="h-12 w-full" />
                ))}
              </div>
            ) : products.length === 0 ? (
              <div className="p-8 text-center">
                <Package className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <h3 className="text-lg font-medium">Aucun produit trouvé</h3>
                <p className="text-muted-foreground mt-2">
                  {searchQuery || statusFilter !== "all" || categoryFilter !== "all"
                    ? "Essayez de modifier vos filtres de recherche"
                    : "Aucun produit n'a été créé pour le moment"}
                </p>
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[50px]">
                      <Checkbox
                        checked={selectedProducts.length === products.length && products.length > 0}
                        onCheckedChange={handleSelectAll}
                      />
                    </TableHead>
                    <TableHead>Produit</TableHead>
                    <TableHead>Vendeur</TableHead>
                    <TableHead>Catégorie</TableHead>
                    <TableHead>Prix</TableHead>
                    <TableHead>Stock</TableHead>
                    <TableHead>Statut</TableHead>
                    <TableHead>Vues</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {products.map((product) => (
                    <TableRow key={product.id} className="hover:bg-muted/50">
                      <TableCell>
                        <Checkbox
                          checked={selectedProducts.includes(product.id)}
                          onCheckedChange={() => handleSelectProduct(product.id)}
                        />
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          {product.images && product.images.length > 0 ? (
                            <img
                              src={product.images[0].image}
                              alt={product.title}
                              className="w-10 h-10 rounded-lg object-cover border"
                            />
                          ) : (
                            <div className="w-10 h-10 rounded-lg bg-gradient-card border flex items-center justify-center text-muted-foreground">
                              <Package className="w-5 h-5" />
                            </div>
                          )}
                          <div>
                            <p className="font-medium line-clamp-1">{product.title}</p>
                            <div className="flex items-center gap-2 mt-1">
                              <Badge variant="outline" className="text-xs">
                                {getTypeLabel(product.type)}
                              </Badge>
                              <Badge variant="outline" className="text-xs">
                                {getConditionLabel(product.condition)}
                              </Badge>
                              {product.is_featured && (
                                <Star className="h-3 w-3 text-yellow-500" />
                              )}
                            </div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div>
                          <p className="font-medium">
                            {getUserDisplayName(product)}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {getUserEmail(product)}
                          </p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className="bg-muted">
                          {product.category_name}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <p className="font-semibold">
                          {product.price.toLocaleString('fr-FR')} XOF
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {product.type === 'rental' ? '/jour' : 'unité'}
                        </p>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          {product.is_out_of_stock ? (
                            <>
                              <AlertCircle className="w-4 h-4 text-destructive" />
                              <span className="text-destructive">0</span>
                            </>
                          ) : (
                            <>
                              <CheckCircle className="w-4 h-4 text-success" />
                              <span>{product.available_quantity}</span>
                            </>
                          )}
                        </div>
                        <p className="text-xs text-muted-foreground">
                          {product.quantity_sold} vendu(s)
                        </p>
                      </TableCell>
                      <TableCell>
                        <Badge 
                          variant="outline"
                          className={getStatusColor(product.status)}
                        >
                          {getStatusLabel(product.status)}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Eye className="w-4 h-4 text-muted-foreground" />
                          <span>{product.views_count}</span>
                          <span className="text-xs text-muted-foreground">
                            ({product.unique_visitors} uniques)
                          </span>
                        </div>
                      </TableCell>
                      <TableCell className="text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuLabel>Actions</DropdownMenuLabel>
                            <DropdownMenuSeparator />
                            
                            <DropdownMenuItem 
                              onClick={() => handleViewDetails(product)}
                            >
                              <Eye className="h-4 w-4 mr-2" />
                              Voir en détail
                            </DropdownMenuItem>
                            
                            <DropdownMenuItem 
                              onClick={() => handleToggleFeatured(product)}
                            >
                              {product.is_featured ? (
                                <>
                                  <StarOff className="h-4 w-4 mr-2" />
                                  Retirer de la vedette
                                </>
                              ) : (
                                <>
                                  <Star className="h-4 w-4 mr-2" />
                                  Mettre en vedette
                                </>
                              )}
                            </DropdownMenuItem>
                            
                            <DropdownMenuSeparator />
                            
                            <DropdownMenuItem 
                              onClick={() => handleUpdateStatus(product, 'active')}
                              disabled={product.status === 'active'}
                            >
                              <CheckCircle className="h-4 w-4 mr-2" />
                              Activer
                            </DropdownMenuItem>
                            
                            <DropdownMenuItem 
                              onClick={() => handleUpdateStatus(product, 'expired')}
                              disabled={product.status === 'expired'}
                            >
                              <EyeOff className="h-4 w-4 mr-2" />
                              Désactiver
                            </DropdownMenuItem>
                            
                            {!product.is_out_of_stock && (
                              <DropdownMenuItem 
                                onClick={() => handleUpdateStatus(product, 'out_of_stock')}
                                disabled={product.status === 'out_of_stock'}
                              >
                                <AlertCircle className="h-4 w-4 mr-2" />
                                Marquer rupture
                              </DropdownMenuItem>
                            )}
                            
                            <DropdownMenuSeparator />
                            
                            <DropdownMenuItem 
                              onClick={() => handleDeleteProduct(product)}
                              className="text-destructive"
                            >
                              <Trash2 className="h-4 w-4 mr-2" />
                              Supprimer
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </div>

          {/* Pagination */}
          {products.length > 0 && (
            <div className="flex items-center justify-between mt-6">
              <div className="text-sm text-muted-foreground">
                Affichage de {(page - 1) * pageSize + 1} à {Math.min(page * pageSize, totalCount)} sur {totalCount} produits
              </div>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handlePreviousPage}
                  disabled={!canGoBack}
                >
                  <ChevronLeft className="h-4 w-4 mr-2" />
                  Précédent
                </Button>
                <div className="flex items-center gap-1">
                  <span className="text-sm font-medium">Page {page} sur {totalPages}</span>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleNextPage}
                  disabled={!canGoForward}
                >
                  Suivant
                  <ChevronRight className="h-4 w-4 ml-2" />
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* 🔥 DIALOG: Voir les détails du produit */}
      <Dialog open={viewDialogOpen} onOpenChange={setViewDialogOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Détails du produit</DialogTitle>
            <DialogDescription>
              Informations complètes sur le produit et l'annonce
            </DialogDescription>
          </DialogHeader>
          
          {selectedProduct && (
            <div className="space-y-6">
              {/* En-tête avec image et infos basiques */}
              <div className="flex gap-6">
                <div className="flex-shrink-0">
                  {selectedProduct.images && selectedProduct.images.length > 0 ? (
                    <img
                      src={selectedProduct.images[0].image}
                      alt={selectedProduct.title}
                      className="h-32 w-32 rounded-lg object-cover border"
                    />
                  ) : (
                    <div className="h-32 w-32 rounded-lg bg-gradient-card border flex items-center justify-center">
                      <Package className="h-12 w-12 text-muted-foreground" />
                    </div>
                  )}
                </div>
                <div className="flex-1">
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="text-2xl font-bold">{selectedProduct.title}</h3>
                      <p className="text-muted-foreground mt-2">{selectedProduct.description}</p>
                    </div>
                    <div className="flex gap-2">
                      <Badge 
                        variant="outline"
                        className={getStatusColor(selectedProduct.status)}
                      >
                        {getStatusLabel(selectedProduct.status)}
                      </Badge>
                      {selectedProduct.is_featured && (
                        <Badge variant="outline" className="bg-yellow-50 text-yellow-700 border-yellow-200">
                          <Star className="h-3 w-3 mr-1" />
                          En vedette
                        </Badge>
                      )}
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-3 gap-4 mt-4">
                    <div>
                      <p className="text-sm text-muted-foreground">Type</p>
                      <p className="font-medium">{getTypeLabel(selectedProduct.type)}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Condition</p>
                      <p className="font-medium">{getConditionLabel(selectedProduct.condition)}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Catégorie</p>
                      <p className="font-medium">{selectedProduct.category_name}</p>
                    </div>
                  </div>
                </div>
              </div>

              <Separator />

              {/* Tabs pour informations détaillées */}
              <Tabs defaultValue="general">
                <TabsList className="grid grid-cols-3 w-full">
                  <TabsTrigger value="general">Informations générales</TabsTrigger>
                  <TabsTrigger value="pricing">Prix & Stock</TabsTrigger>
                  <TabsTrigger value="stats">Statistiques</TabsTrigger>
                </TabsList>
                
                <TabsContent value="general" className="space-y-4 pt-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <Users className="h-4 w-4 text-muted-foreground" />
                        <span className="text-sm font-medium">Vendeur</span>
                      </div>
                      <p className="font-medium">{getUserDisplayName(selectedProduct)}</p>
                      <p className="text-sm text-muted-foreground">{getUserEmail(selectedProduct)}</p>
                    </div>
                    
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <Calendar className="h-4 w-4 text-muted-foreground" />
                        <span className="text-sm font-medium">Date de création</span>
                      </div>
                      <p className="font-medium">{formatDate(selectedProduct.created_at)}</p>
                      {selectedProduct.updated_at && (
                        <p className="text-xs text-muted-foreground">
                          Modifié le: {formatDate(selectedProduct.updated_at)}
                        </p>
                      )}
                    </div>
                    
                    {/* Commenté car pas dans le type Product
                    {selectedProduct.location && (
                      <div className="space-y-2">
                        <div className="flex items-center gap-2">
                          <MapPin className="h-4 w-4 text-muted-foreground" />
                          <span className="text-sm font-medium">Localisation</span>
                        </div>
                        <p className="font-medium">{selectedProduct.location}</p>
                      </div>
                    )}
                    
                    {selectedProduct.brand && (
                      <div className="space-y-2">
                        <div className="flex items-center gap-2">
                          <Tag className="h-4 w-4 text-muted-foreground" />
                          <span className="text-sm font-medium">Marque</span>
                        </div>
                        <p className="font-medium">{selectedProduct.brand}</p>
                      </div>
                    )}
                    */}
                  </div>
                </TabsContent>
                
                <TabsContent value="pricing" className="space-y-4 pt-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <DollarSign className="h-4 w-4 text-muted-foreground" />
                        <span className="text-sm font-medium">Prix</span>
                      </div>
                      <p className="text-2xl font-bold">
                        {selectedProduct.price.toLocaleString('fr-FR')} XOF
                      </p>
                      {selectedProduct.type === 'rental' && (
                        <p className="text-sm text-muted-foreground">Par jour</p>
                      )}
                    </div>
                    
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <Package className="h-4 w-4 text-muted-foreground" />
                        <span className="text-sm font-medium">Stock</span>
                      </div>
                      <div className="flex items-center gap-2">
                        {selectedProduct.is_out_of_stock ? (
                          <>
                            <AlertCircle className="w-5 h-5 text-destructive" />
                            <span className="text-destructive text-xl font-bold">0</span>
                          </>
                        ) : (
                          <>
                            <CheckCircle className="w-5 h-5 text-success" />
                            <span className="text-success text-xl font-bold">{selectedProduct.available_quantity}</span>
                          </>
                        )}
                        <span className="text-muted-foreground">disponibles</span>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        {selectedProduct.quantity} au total • {selectedProduct.quantity_sold} vendu(s)
                      </p>
                    </div>
                    
                    {/* Commenté car pas dans le type Product
                    {selectedProduct.original_price && (
                      <div className="space-y-2">
                        <div className="flex items-center gap-2">
                          <Tag className="h-4 w-4 text-muted-foreground" />
                          <span className="text-sm font-medium">Prix original</span>
                        </div>
                        <p className="font-medium line-through text-muted-foreground">
                          {selectedProduct.original_price.toLocaleString('fr-FR')} XOF
                        </p>
                      </div>
                    )}
                    
                    {selectedProduct.discount_percentage && (
                      <div className="space-y-2">
                        <div className="flex items-center gap-2">
                          <Tag className="h-4 w-4 text-muted-foreground" />
                          <span className="text-sm font-medium">Réduction</span>
                        </div>
                        <Badge variant="outline" className="bg-red-50 text-red-700 border-red-200">
                          {selectedProduct.discount_percentage}% OFF
                        </Badge>
                      </div>
                    )}
                    */}
                  </div>
                </TabsContent>
                
                <TabsContent value="stats" className="space-y-4 pt-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <Eye className="h-4 w-4 text-muted-foreground" />
                        <span className="text-sm font-medium">Vues totales</span>
                      </div>
                      <p className="text-2xl font-bold">{selectedProduct.views_count}</p>
                      <p className="text-sm text-muted-foreground">
                        {selectedProduct.unique_visitors} visiteurs uniques
                      </p>
                    </div>
                    
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <ShoppingCart className="h-4 w-4 text-muted-foreground" />
                        <span className="text-sm font-medium">Ventes</span>
                      </div>
                      <p className="text-2xl font-bold">{selectedProduct.quantity_sold}</p>
                      <p className="text-sm text-muted-foreground">
                        Taux de conversion: {selectedProduct.views_count > 0 
                          ? `${((selectedProduct.quantity_sold / selectedProduct.views_count) * 100).toFixed(1)}%`
                          : '0%'}
                      </p>
                    </div>
                    
                    {/* Commenté car pas dans le type Product
                    {selectedProduct.rating && (
                      <div className="space-y-2">
                        <div className="flex items-center gap-2">
                          <Star className="h-4 w-4 text-yellow-500" />
                          <span className="text-sm font-medium">Note moyenne</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-2xl font-bold">{selectedProduct.rating.toFixed(1)}</span>
                          <span className="text-muted-foreground">/5</span>
                        </div>
                        <p className="text-sm text-muted-foreground">
                          {selectedProduct.review_count || 0} avis
                        </p>
                      </div>
                    )}
                    */}
                    
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <Clock className="h-4 w-4 text-muted-foreground" />
                        <span className="text-sm font-medium">Dernière mise à jour</span>
                      </div>
                      <p className="font-medium">{formatDate(selectedProduct.updated_at || selectedProduct.created_at)}</p>
                    </div>
                  </div>
                </TabsContent>
              </Tabs>

              {/* Images supplémentaires */}
              {selectedProduct.images && selectedProduct.images.length > 1 && (
                <div className="space-y-2">
                  <h4 className="font-medium">Images supplémentaires</h4>
                  <div className="flex gap-2 overflow-x-auto pb-2">
                    {selectedProduct.images.slice(1).map((image, index) => (
                      <img
                        key={index}
                        src={image.image}
                        alt={`${selectedProduct.title} - Image ${index + 2}`}
                        className="h-20 w-20 rounded-lg object-cover border"
                      />
                    ))}
                  </div>
                </div>
              )}

              <DialogFooter>
                <Button variant="outline" onClick={() => setViewDialogOpen(false)}>
                  Fermer
                </Button>
                <Button
                  onClick={() => {
                    window.open(`/product/${selectedProduct.id}`, '_blank');
                    setViewDialogOpen(false);
                  }}
                >
                  Voir l'annonce publique
                </Button>
              </DialogFooter>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Dialog de suppression */}
      <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirmer la suppression</DialogTitle>
            <DialogDescription>
              Êtes-vous sûr de vouloir supprimer {selectedProducts.length} produit(s) ?
              Cette action est irréversible.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setIsDeleteDialogOpen(false)}
            >
              Annuler
            </Button>
            <Button
              variant="destructive"
              onClick={handleBulkDelete}
            >
              Supprimer
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Dialog d'actions en masse */}
      <Dialog open={isBulkActionDialogOpen} onOpenChange={setIsBulkActionDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Actions en masse</DialogTitle>
            <DialogDescription>
              Appliquer une action à {selectedProducts.length} produit(s) sélectionné(s)
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4 py-4">
            <div className="grid grid-cols-2 gap-2">
              <Button
                variant="outline"
                className="justify-start"
                onClick={() => setBulkAction('featured')}
              >
                <Star className="h-4 w-4 mr-2" />
                Mettre en vedette
              </Button>
              
              <Button
                variant="outline"
                className="justify-start"
                onClick={() => setBulkAction('unfeatured')}
              >
                <StarOff className="h-4 w-4 mr-2" />
                Retirer de la vedette
              </Button>
              
              <Button
                variant="outline"
                className="justify-start"
                onClick={() => setBulkAction('activate')}
              >
                <CheckCircle className="h-4 w-4 mr-2" />
                Activer
              </Button>
              
              <Button
                variant="outline"
                className="justify-start"
                onClick={() => setBulkAction('deactivate')}
              >
                <EyeOff className="h-4 w-4 mr-2" />
                Désactiver
              </Button>
            </div>
          </div>
          
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setIsBulkActionDialogOpen(false)}
            >
              Annuler
            </Button>
            <Button
              onClick={handleBulkAction}
              disabled={!bulkAction}
            >
              Appliquer
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}