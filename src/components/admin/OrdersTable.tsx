import { useState } from 'react';
import { 
  ChevronDown, 
  ChevronUp, 
  Package, 
  Eye, 
  MoreHorizontal,
  Download,
  CheckCircle2,
  XCircle,
  Truck,
  Clock
} from 'lucide-react';
import { Order, OrderStatus } from '@/types/orders';
import { statusColors, statusLabels } from '@/lib/mock-data';
import { cn } from '@/lib/utils';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';

interface OrdersTableProps {
  orders: Order[];
  onStatusChange?: (orderId: number, status: OrderStatus) => void;
  onViewDetails?: (order: Order) => void;
}

export function OrdersTable({ orders, onStatusChange, onViewDetails }: OrdersTableProps) {
  const [expandedRows, setExpandedRows] = useState<Set<number>>(new Set());
  const [selectedOrders, setSelectedOrders] = useState<Set<number>>(new Set());

  const toggleExpand = (orderId: number) => {
    const newExpanded = new Set(expandedRows);
    if (newExpanded.has(orderId)) {
      newExpanded.delete(orderId);
    } else {
      newExpanded.add(orderId);
    }
    setExpandedRows(newExpanded);
  };

  const toggleSelect = (orderId: number) => {
    const newSelected = new Set(selectedOrders);
    if (newSelected.has(orderId)) {
      newSelected.delete(orderId);
    } else {
      newSelected.add(orderId);
    }
    setSelectedOrders(newSelected);
  };

  const toggleSelectAll = () => {
    if (selectedOrders.size === orders.length) {
      setSelectedOrders(new Set());
    } else {
      setSelectedOrders(new Set(orders.map(o => o.id)));
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'EUR'
    }).format(price);
  };

  return (
    <div className="rounded-xl border border-border bg-card overflow-hidden">
      {/* Bulk actions bar */}
      {selectedOrders.size > 0 && (
        <div className="flex items-center gap-4 bg-primary/10 px-6 py-3 border-b border-border">
          <span className="text-sm font-medium">
            {selectedOrders.size} commande(s) sélectionnée(s)
          </span>
          <div className="flex gap-2">
            <Button size="sm" variant="secondary">
              <Package className="h-4 w-4 mr-2" />
              Marquer emballé
            </Button>
            <Button size="sm" variant="secondary">
              <Download className="h-4 w-4 mr-2" />
              Exporter
            </Button>
          </div>
        </div>
      )}

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-border bg-muted/30">
              <th className="p-4 text-left">
                <Checkbox 
                  checked={selectedOrders.size === orders.length && orders.length > 0}
                  onCheckedChange={toggleSelectAll}
                />
              </th>
              <th className="p-4 text-left text-sm font-semibold text-muted-foreground">Commande</th>
              <th className="p-4 text-left text-sm font-semibold text-muted-foreground">Client</th>
              <th className="p-4 text-left text-sm font-semibold text-muted-foreground">Statut</th>
              <th className="p-4 text-left text-sm font-semibold text-muted-foreground">Total</th>
              <th className="p-4 text-left text-sm font-semibold text-muted-foreground">Régions</th>
              <th className="p-4 text-left text-sm font-semibold text-muted-foreground">Date</th>
              <th className="p-4 text-left text-sm font-semibold text-muted-foreground">Actions</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((order) => (
              <>
                <tr 
                  key={order.id} 
                  className={cn(
                    'border-b border-border/50 transition-colors hover:bg-muted/20',
                    expandedRows.has(order.id) && 'bg-muted/10'
                  )}
                >
                  <td className="p-4">
                    <Checkbox 
                      checked={selectedOrders.has(order.id)}
                      onCheckedChange={() => toggleSelect(order.id)}
                    />
                  </td>
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      <button 
                        onClick={() => toggleExpand(order.id)}
                        className="text-muted-foreground hover:text-foreground transition-colors"
                      >
                        {expandedRows.has(order.id) ? (
                          <ChevronUp className="h-4 w-4" />
                        ) : (
                          <ChevronDown className="h-4 w-4" />
                        )}
                      </button>
                      <div>
                        <p className="font-mono font-semibold text-sm">{order.order_number}</p>
                        <p className="text-xs text-muted-foreground">
                          {order.items.length} article(s)
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="p-4">
                    <div>
                      <p className="font-medium">
                        {order.user.first_name} {order.user.last_name}
                      </p>
                      <p className="text-xs text-muted-foreground">{order.user.email}</p>
                    </div>
                  </td>
                  <td className="p-4">
                    <Badge 
                      variant="outline" 
                      className={cn('font-medium', statusColors[order.status])}
                    >
                      {statusLabels[order.status]}
                    </Badge>
                  </td>
                  <td className="p-4">
                    <span className="font-semibold">{formatPrice(order.total_price)}</span>
                  </td>
                  <td className="p-4">
                    <div className="flex items-center gap-2">
                      <span className="text-lg">
                        {order.shipping_country === 'Mali' ? '🇫🇷' : 
                         order.shipping_country === 'Sénégal' ? '🇧🇪' :
                         order.shipping_country === 'Côte d\'ivoire' ? '🇨🇭' :
                         order.shipping_country === 'Nigeria' ? '🇨🇦' : '🌍'}
                      </span>
                      <span className="text-sm">{order.shipping_country}</span>
                    </div>
                  </td>
                  <td className="p-4">
                    <span className="text-sm text-muted-foreground">
                      {formatDate(order.created_at)}
                    </span>
                  </td>
                  <td className="p-4">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-8 w-8">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="w-48">
                        <DropdownMenuLabel>Actions</DropdownMenuLabel>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem onClick={() => onViewDetails?.(order)}>
                          <Eye className="h-4 w-4 mr-2" />
                          Voir détails
                        </DropdownMenuItem>
                        <DropdownMenuItem>
                          <Package className="h-4 w-4 mr-2" />
                          Marquer emballé
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuLabel className="text-xs text-muted-foreground">
                          Changer le statut
                        </DropdownMenuLabel>
                        <DropdownMenuItem onClick={() => onStatusChange?.(order.id, 'confirmed')}>
                          <CheckCircle2 className="h-4 w-4 mr-2 text-info" />
                          Confirmer
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => onStatusChange?.(order.id, 'shipped')}>
                          <Truck className="h-4 w-4 mr-2 text-chart-5" />
                          Marquer expédié
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => onStatusChange?.(order.id, 'delivered')}>
                          <CheckCircle2 className="h-4 w-4 mr-2 text-success" />
                          Marquer livré
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => onStatusChange?.(order.id, 'cancelled')}>
                          <XCircle className="h-4 w-4 mr-2 text-destructive" />
                          Annuler
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </td>
                </tr>
                
                {/* Expanded row */}
                {expandedRows.has(order.id) && (
                  <tr className="bg-muted/5">
                    <td colSpan={8} className="p-0">
                      <div className="px-16 py-4 space-y-4 animate-fade-in">
                        <div className="grid grid-cols-3 gap-6">
                          {/* Order items */}
                          <div className="col-span-2 space-y-3">
                            <h4 className="font-semibold text-sm flex items-center gap-2">
                              <Package className="h-4 w-4" />
                              Articles commandés
                            </h4>
                            <div className="space-y-2">
                              {order.items.map((item) => (
                                <div 
                                  key={item.id}
                                  className="flex items-center justify-between rounded-lg bg-card p-3 border border-border/50"
                                >
                                  <div>
                                    <p className="font-medium text-sm">{item.listing_title}</p>
                                    <p className="text-xs text-muted-foreground">
                                      Quantité: {item.quantity} × {formatPrice(item.price)}
                                    </p>
                                  </div>
                                  <p className="font-semibold">{formatPrice(item.subtotal)}</p>
                                </div>
                              ))}
                            </div>
                          </div>
                          
                          {/* Shipping info */}
                          <div className="space-y-3">
                            <h4 className="font-semibold text-sm flex items-center gap-2">
                              <Truck className="h-4 w-4" />
                              Livraison
                            </h4>
                            <div className="rounded-lg bg-card p-4 border border-border/50 space-y-2">
                              <div className="flex justify-between text-sm">
                                <span className="text-muted-foreground">Méthode</span>
                                <span className="font-medium">{order.shipping_method}</span>
                              </div>
                              <div className="flex justify-between text-sm">
                                <span className="text-muted-foreground">Régions</span>
                                <span className="font-medium">{order.shipping_country}</span>
                              </div>
                              <div className="flex justify-between text-sm">
                                <span className="text-muted-foreground">Emballé</span>
                                <span className={cn(
                                  'font-medium',
                                  order.is_packaged ? 'text-success' : 'text-warning'
                                )}>
                                  {order.is_packaged ? 'Oui' : 'Non'}
                                </span>
                              </div>
                              {order.user.phone && (
                                <div className="flex justify-between text-sm">
                                  <span className="text-muted-foreground">Téléphone</span>
                                  <span className="font-mono text-xs">{order.user.phone}</span>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    </td>
                  </tr>
                )}
              </>
            ))}
          </tbody>
        </table>
      </div>

      {orders.length === 0 && (
        <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
          <Package className="h-12 w-12 mb-4 opacity-50" />
          <p className="text-lg font-medium">Aucune commande trouvée</p>
          <p className="text-sm">Essayez de modifier vos filtres</p>
        </div>
      )}
    </div>
  );
}
