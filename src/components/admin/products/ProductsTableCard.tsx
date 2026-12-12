import { AlertCircle, CheckCircle, ChevronLeft, ChevronRight, Eye, EyeOff, Filter, MoreHorizontal, Package, Search, Star, StarOff, Trash2, X } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { getUserDisplayName, getUserEmail } from '@/utils/productUtils';
import type { Product } from '@/types/listings';

interface ProductsTableCardProps {
  canGoBack: boolean;
  canGoForward: boolean;
  categories: { id: number; name: string; }[];
  categoryFilter: string;
  getConditionLabel: (condition: string) => "Neuf" | "Occasion";
  getStatusColor: (status: Product["status"]) => "bg-green-100 text-green-800 border-green-300" | "bg-yellow-100 text-yellow-800 border-yellow-300" | "bg-blue-100 text-blue-800 border-blue-300" | "bg-gray-100 text-gray-800 border-gray-300";
  getStatusLabel: (status: Product["status"]) => "En ligne" | "Rupture" | "Vendu" | "Expiré" | "Inconnu";
  getTypeLabel: (type: string) => "Vente" | "Location";
  handleDeleteProduct: (product: Product) => Promise<void>;
  handleNextPage: () => void;
  handlePreviousPage: () => void;
  handleSelectAll: () => void;
  handleSelectProduct: (productId: number) => void;
  handleToggleFeatured: (product: Product) => Promise<void>;
  handleUpdateStatus: (product: Product, newStatus: Product["status"]) => Promise<void>;
  handleViewDetails: (product: Product) => void;
  isLoading: boolean;
  ordering: string;
  page: number;
  pageSize: number;
  products: Product[];
  searchQuery: string;
  selectedProducts: number[];
  setCategoryFilter: React.Dispatch<React.SetStateAction<string>>;
  setIsBulkActionDialogOpen: React.Dispatch<React.SetStateAction<boolean>>;
  setIsDeleteDialogOpen: React.Dispatch<React.SetStateAction<boolean>>;
  setOrdering: React.Dispatch<React.SetStateAction<string>>;
  setSearchQuery: React.Dispatch<React.SetStateAction<string>>;
  setSelectedProducts: React.Dispatch<React.SetStateAction<number[]>>;
  setStatusFilter: React.Dispatch<React.SetStateAction<string>>;
  statusFilter: string;
  totalCount: number;
  totalPages: number;
}

export default function ProductsTableCard({ canGoBack, canGoForward, categories, categoryFilter, getConditionLabel, getStatusColor, getStatusLabel, getTypeLabel, handleDeleteProduct, handleNextPage, handlePreviousPage, handleSelectAll, handleSelectProduct, handleToggleFeatured, handleUpdateStatus, handleViewDetails, isLoading, ordering, page, pageSize, products, searchQuery, selectedProducts, setCategoryFilter, setIsBulkActionDialogOpen, setIsDeleteDialogOpen, setOrdering, setSearchQuery, setSelectedProducts, setStatusFilter, statusFilter, totalCount, totalPages }: ProductsTableCardProps) {
  return (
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
  );
}
