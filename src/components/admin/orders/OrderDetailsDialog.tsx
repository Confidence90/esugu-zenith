import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Calendar, DollarSign, MapPin, Package, Truck, Users } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { formatDate, formatPrice, getCustomerDisplayName, getSellerDisplayName, getStatusColor, getStatusLabel } from '@/utils/orderUtils';
import type { Order } from '@/types/orders';

interface OrderDetailsDialogProps {
  handleUpdateStatus: (orderId: number, newStatus: Order["status"]) => Promise<void>;
  selectedOrder: Order;
  setViewDialogOpen: React.Dispatch<React.SetStateAction<boolean>>;
  viewDialogOpen: boolean;
}

export default function OrderDetailsDialog({ handleUpdateStatus, selectedOrder, setViewDialogOpen, viewDialogOpen }: OrderDetailsDialogProps) {
  return (
    <Dialog open={viewDialogOpen} onOpenChange={setViewDialogOpen}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Détails de la commande</DialogTitle>
          <DialogDescription>
            Informations complètes sur la commande
          </DialogDescription>
        </DialogHeader>
        
        {selectedOrder && (
          <div className="space-y-6">
            {/* En-tête */}
            <div className="flex justify-between items-start">
              <div>
                <h3 className="text-2xl font-bold">Commande #{selectedOrder.order_number || selectedOrder.id}</h3>
                <p className="text-muted-foreground">
                  Passée le {formatDate(selectedOrder.created_at)}
                </p>
              </div>
              <Badge variant="outline" className={getStatusColor(selectedOrder.status)}>
                {getStatusLabel(selectedOrder.status)}
              </Badge>
            </div>
    
            <Separator />
    
            <Tabs defaultValue="infos">
              <TabsList className="grid grid-cols-3 w-full">
                <TabsTrigger value="infos">Informations</TabsTrigger>
                <TabsTrigger value="client">Client</TabsTrigger>
                <TabsTrigger value="livraison">Livraison</TabsTrigger>
              </TabsList>
              
              <TabsContent value="infos" className="space-y-4 pt-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <DollarSign className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm font-medium">Montant total</span>
                    </div>
                    <p className="text-2xl font-bold">
                      {formatPrice(selectedOrder.total_price)}
                    </p>
                  </div>
                  
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <Package className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm font-medium">Quantité totale</span>
                    </div>
                    <p className="text-2xl font-bold">
                      {selectedOrder.items?.reduce((sum, item) => sum + (item.quantity || 0), 0) || 0}
                    </p>
                  </div>
                  
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <Users className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm font-medium">Vendeur(s)</span>
                    </div>
                    <p className="font-medium">{getSellerDisplayName(selectedOrder)}</p>
                    {selectedOrder.items?.[0]?.listing?.user?.email && (
                      <p className="text-sm text-muted-foreground">
                        {selectedOrder.items[0].listing.user.email}
                      </p>
                    )}
                  </div>
                  
                  {selectedOrder.transaction && (
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <DollarSign className="h-4 w-4 text-muted-foreground" />
                        <span className="text-sm font-medium">Paiement</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant="outline">
                          {selectedOrder.transaction.payment_method}
                        </Badge>
                        <Badge variant="outline" className={
                          selectedOrder.transaction.status === 'completed'
                            ? 'bg-green-100 text-green-800 border-green-300'
                            : 'bg-yellow-100 text-yellow-800 border-yellow-300'
                        }>
                          {selectedOrder.transaction.status}
                        </Badge>
                      </div>
                    </div>
                  )}
                </div>
                
                <div className="space-y-2">
                  <h4 className="font-medium">Produits commandés</h4>
                  <div className="space-y-2">
                    {selectedOrder.items?.map((item, index) => (
                      <div key={item.id || index} className="p-3 border rounded-lg">
                        <p className="font-bold">{item.listing?.title || 'Produit sans titre'}</p>
                        <div className="flex justify-between text-sm text-muted-foreground">
                          <span>Quantité: {item.quantity}</span>
                          <span>Prix unitaire: {formatPrice(item.price)}</span>
                          <span>Sous-total: {formatPrice(item.price * item.quantity)}</span>
                        </div>
                        <p className="text-sm mt-1">
                          Vendeur: {item.listing?.user?.email || 'Inconnu'}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </TabsContent>
              
              <TabsContent value="client" className="space-y-4 pt-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <Users className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm font-medium">Client</span>
                    </div>
                    <p className="font-medium">{getCustomerDisplayName(selectedOrder)}</p>
                    <p className="text-sm text-muted-foreground">
                      {selectedOrder.user?.email}
                    </p>
                    {selectedOrder.user?.phone && (
                      <p className="text-sm">Téléphone: {selectedOrder.user.phone}</p>
                    )}
                  </div>
                  
                  {selectedOrder.shipping_address && (
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <MapPin className="h-4 w-4 text-muted-foreground" />
                        <span className="text-sm font-medium">Adresse de livraison</span>
                      </div>
                      <p className="text-sm whitespace-pre-wrap">{selectedOrder.shipping_address}</p>
                    </div>
                  )}
                </div>
                
                {selectedOrder.customer_notes && (
                  <div className="space-y-2">
                    <h4 className="font-medium">Notes du client</h4>
                    <div className="p-3 border rounded-lg bg-muted/30">
                      <p className="text-sm whitespace-pre-wrap">{selectedOrder.customer_notes}</p>
                    </div>
                  </div>
                )}
              </TabsContent>
              
              <TabsContent value="livraison" className="space-y-4 pt-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <Truck className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm font-medium">Méthode de livraison</span>
                    </div>
                    <p className="font-medium">
                      {selectedOrder.shipping_method || 'Non spécifiée'}
                    </p>
                  </div>
                  
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <MapPin className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm font-medium">Pays de livraison</span>
                    </div>
                    <p className="font-medium">
                      {selectedOrder.shipping_country || 'Non spécifié'}
                    </p>
                  </div>
                  
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <Package className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm font-medium">Emballage</span>
                    </div>
                    <Badge variant="outline" className={
                      selectedOrder.is_packaged
                        ? 'bg-green-100 text-green-800 border-green-300'
                        : 'bg-yellow-100 text-yellow-800 border-yellow-300'
                    }>
                      {selectedOrder.is_packaged ? 'Emballé' : 'Non emballé'}
                    </Badge>
                  </div>
                  
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <Calendar className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm font-medium">Dernière mise à jour</span>
                    </div>
                    <p className="font-medium">
                      {formatDate(selectedOrder.updated_at)}
                    </p>
                  </div>
                </div>
              </TabsContent>
            </Tabs>
    
            <DialogFooter>
              <Button variant="outline" onClick={() => setViewDialogOpen(false)}>
                Fermer
              </Button>
              <Button onClick={() => {
                setViewDialogOpen(false);
                handleUpdateStatus(selectedOrder.id, 'delivered');
              }}>
                Marquer comme livrée
              </Button>
            </DialogFooter>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
