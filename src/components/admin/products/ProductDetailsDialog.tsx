import { AlertCircle, Calendar, CheckCircle, Clock, DollarSign, Eye, Package, ShoppingCart, Star, Users } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { getUserDisplayName, getUserEmail } from '@/utils/productUtils';
import type { Product } from '@/types/listings';

interface ProductDetailsDialogProps {
  formatDate: (dateString?: string) => string;
  getConditionLabel: (condition: string) => "Neuf" | "Occasion";
  getStatusColor: (status: Product["status"]) => "bg-green-100 text-green-800 border-green-300" | "bg-yellow-100 text-yellow-800 border-yellow-300" | "bg-blue-100 text-blue-800 border-blue-300" | "bg-gray-100 text-gray-800 border-gray-300";
  getStatusLabel: (status: Product["status"]) => "En ligne" | "Rupture" | "Vendu" | "Expiré" | "Inconnu";
  getTypeLabel: (type: string) => "Vente" | "Location";
  selectedProduct: Product;
  setViewDialogOpen: React.Dispatch<React.SetStateAction<boolean>>;
  viewDialogOpen: boolean;
}

export default function ProductDetailsDialog({ formatDate, getConditionLabel, getStatusColor, getStatusLabel, getTypeLabel, selectedProduct, setViewDialogOpen, viewDialogOpen }: ProductDetailsDialogProps) {
  return (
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
  );
}
