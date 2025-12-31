import { 
  X, 
  Package, 
  User, 
  MapPin, 
  Phone, 
  Mail, 
  Calendar,
  Truck,
  CreditCard,
  CheckCircle2,
  Clock
} from 'lucide-react';
import { Order } from '@/types/orders';
import { statusColors, statusLabels } from '@/lib/mock-data';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { cn } from '@/lib/utils';

interface OrderDetailModalProps {
  order: Order | null;
  open: boolean;
  onClose: () => void;
  onStatusChange?: (orderId: number, status: string) => void;
}

export function OrderDetailModal({ order, open, onClose, onStatusChange }: OrderDetailModalProps) {
  if (!order) return null;

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'EUR'
    }).format(value);
  };

  const statusSteps = ['pending', 'confirmed', 'processing', 'ready_to_ship', 'shipped', 'delivered'];
  const currentStepIndex = statusSteps.indexOf(order.status);

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader className="pb-4 border-b border-border">
          <div className="flex items-center justify-between">
            <div>
              <DialogTitle className="text-xl flex items-center gap-3">
                <span className="font-mono">{order.order_number}</span>
                <Badge variant="outline" className={cn('font-medium', statusColors[order.status])}>
                  {statusLabels[order.status]}
                </Badge>
              </DialogTitle>
              <p className="text-sm text-muted-foreground mt-1">
                Créée le {formatDate(order.created_at)}
              </p>
            </div>
          </div>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Progress tracker */}
          {order.status !== 'cancelled' && order.status !== 'refunded' && (
            <div className="relative">
              <div className="flex justify-between">
                {statusSteps.map((step, index) => {
                  const isCompleted = index <= currentStepIndex;
                  const isCurrent = index === currentStepIndex;
                  
                  return (
                    <div key={step} className="flex flex-col items-center relative z-10">
                      <div className={cn(
                        'w-8 h-8 rounded-full flex items-center justify-center border-2 transition-colors',
                        isCompleted ? 'bg-success border-success text-success-foreground' : 'bg-muted border-border',
                        isCurrent && 'ring-4 ring-success/20'
                      )}>
                        {isCompleted ? (
                          <CheckCircle2 className="h-4 w-4" />
                        ) : (
                          <Clock className="h-4 w-4 text-muted-foreground" />
                        )}
                      </div>
                      <span className={cn(
                        'text-xs mt-2 text-center',
                        isCompleted ? 'text-foreground font-medium' : 'text-muted-foreground'
                      )}>
                        {statusLabels[step]}
                      </span>
                    </div>
                  );
                })}
              </div>
              {/* Progress line */}
              <div className="absolute top-4 left-0 right-0 h-0.5 bg-border -z-0">
                <div 
                  className="h-full bg-success transition-all"
                  style={{ width: `${(currentStepIndex / (statusSteps.length - 1)) * 100}%` }}
                />
              </div>
            </div>
          )}

          <div className="grid md:grid-cols-2 gap-6">
            {/* Customer info */}
            <div className="space-y-4">
              <h3 className="font-semibold flex items-center gap-2">
                <User className="h-4 w-4 text-primary" />
                Informations client
              </h3>
              <div className="rounded-lg border border-border bg-muted/20 p-4 space-y-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center">
                    <span className="font-semibold text-primary">
                      {order.user.first_name[0]}{order.user.last_name[0]}
                    </span>
                  </div>
                  <div>
                    <p className="font-medium">{order.user.first_name} {order.user.last_name}</p>
                    <p className="text-sm text-muted-foreground">Client</p>
                  </div>
                </div>
                <div className="space-y-2 pt-2 border-t border-border/50">
                  <div className="flex items-center gap-2 text-sm">
                    <Mail className="h-4 w-4 text-muted-foreground" />
                    <span>{order.user.email}</span>
                  </div>
                  {order.user.phone && (
                    <div className="flex items-center gap-2 text-sm">
                      <Phone className="h-4 w-4 text-muted-foreground" />
                      <span>{order.user.phone}</span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Shipping info */}
            <div className="space-y-4">
              <h3 className="font-semibold flex items-center gap-2">
                <Truck className="h-4 w-4 text-info" />
                Livraison
              </h3>
              <div className="rounded-lg border border-border bg-muted/20 p-4 space-y-3">
                <div className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-muted-foreground" />
                  <span>{order.shipping_country}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Méthode</span>
                  <Badge variant="secondary">{order.shipping_method}</Badge>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Emballé</span>
                  <Badge variant={order.is_packaged ? 'default' : 'outline'} 
                    className={order.is_packaged ? 'bg-success' : ''}>
                    {order.is_packaged ? 'Oui' : 'Non'}
                  </Badge>
                </div>
              </div>
            </div>
          </div>

          {/* Order items */}
          // Dans OrderDetailModal.tsx
// Remplacer la section des articles par :

{/* Order items */}
<div className="space-y-4">
  <h3 className="font-semibold flex items-center gap-2">
    <Package className="h-4 w-4 text-success" />
    Articles ({order.items?.length || 0})
  </h3>
  <div className="rounded-lg border border-border overflow-hidden">
    <table className="w-full">
      <thead className="bg-muted/30">
        <tr>
          <th className="text-left p-3 text-sm font-medium text-muted-foreground">Produit</th>
          <th className="text-left p-3 text-sm font-medium text-muted-foreground">Vendeur</th>
          <th className="text-center p-3 text-sm font-medium text-muted-foreground">Qté</th>
          <th className="text-right p-3 text-sm font-medium text-muted-foreground">Prix unit.</th>
          <th className="text-right p-3 text-sm font-medium text-muted-foreground">Total</th>
        </tr>
      </thead>
      <tbody>
        {order.items?.map((item) => (
          <tr key={item.id} className="border-t border-border/50">
            <td className="p-3">
              <span className="font-medium">{item.listing?.title || 'Produit sans titre'}</span>
            </td>
            <td className="p-3">
              <span className="text-sm text-muted-foreground">
                {item.listing?.user?.email || 'Vendeur inconnu'}
              </span>
            </td>
            <td className="p-3 text-center">{item.quantity}</td>
            <td className="p-3 text-right text-muted-foreground">
              {formatCurrency(item.price)}
            </td>
            <td className="p-3 text-right font-semibold">
              {formatCurrency(item.price * item.quantity)}
            </td>
          </tr>
        ))}
      </tbody>
      <tfoot className="bg-muted/20 border-t border-border">
        <tr>
          <td colSpan={4} className="p-3 text-right font-semibold">Total</td>
          <td className="p-3 text-right text-lg font-bold text-primary">
            {formatCurrency(order.total_price)}
          </td>
        </tr>
      </tfoot>
    </table>
  </div>
</div>

          {/* Actions */}
          <div className="flex items-center justify-between pt-4 border-t border-border">
            <div className="flex items-center gap-3">
              <span className="text-sm text-muted-foreground">Changer le statut:</span>
              <Select 
                value={order.status} 
                onValueChange={(value) => onStatusChange?.(order.id, value)}
              >
                <SelectTrigger className="w-[180px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(statusLabels).map(([value, label]) => (
                    <SelectItem key={value} value={value}>{label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" onClick={onClose}>Fermer</Button>
              <Button>
                <CreditCard className="h-4 w-4 mr-2" />
                Voir paiement
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
