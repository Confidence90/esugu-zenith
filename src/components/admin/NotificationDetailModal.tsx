import { Eye, Users, Clock, Send, Edit, Trash2, BarChart3 } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { Notification, NotificationType } from '@/types/notification';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

interface NotificationDetailModalProps {
  notification: Notification | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onEdit: (notification: Notification) => void;
  onDelete: (notification: Notification) => void;
  onSend: (notification: Notification) => void;
}

const typeLabels: Record<NotificationType, { label: string; emoji: string }> = {
  info: { label: 'Information', emoji: 'ℹ️' },
  warning: { label: 'Avertissement', emoji: '⚠️' },
  success: { label: 'Succès', emoji: '✅' },
  error: { label: 'Erreur', emoji: '❌' },
  promotion: { label: 'Promotion', emoji: '🎉' },
  system: { label: 'Système', emoji: '⚙️' },
  order: { label: 'Commande', emoji: '📦' },
  payment: { label: 'Paiement', emoji: '💰' },
  user: { label: 'Utilisateur', emoji: '👤' },
  support: { label: 'Support', emoji: '🎫' },
  message: { label: 'Message', emoji: '💬' },
  event: { label: 'Événement', emoji: '📅' },
  listing: { label: 'Annonce', emoji: '🏷️' }
};

const priorityLabels: Record<string, string> = {
  low: 'Basse',
  medium: 'Moyenne',
  high: 'Haute',
  urgent: 'Urgente'
};

const statusLabels: Record<string, { label: string; color: string }> = {
  draft: { label: 'Brouillon', color: 'bg-muted' },
  scheduled: { label: 'Programmée', color: 'bg-warning/20 text-warning' },
  sent: { label: 'Envoyée', color: 'bg-success/20 text-success' },
  failed: { label: 'Échouée', color: 'bg-destructive/20 text-destructive' }
};

const targetLabels: Record<string, string> = {
  all: 'Tous les utilisateurs',
  sellers: 'Vendeurs',
  buyers: 'Acheteurs',
  admins: 'Administrateurs',
  specific: 'Utilisateurs spécifiques'
};

export function NotificationDetailModal({
  notification,
  open,
  onOpenChange,
  onEdit,
  onDelete,
  onSend
}: NotificationDetailModalProps) {
  if (!notification) return null;

  const typeInfo = typeLabels[notification.type] || { label: notification.type, emoji: '📄' };
  const data = notification.data || {};
  const title = data.title || notification.content?.slice(0, 50) || 'Notification';
  const target = data.target || 'all';
  const targetUserIds = data.targetUserIds || [];
  const scheduledAt = data.scheduledAt;
  const sentAt = notification.handled_at;
  
  // Déterminer le statut
  let status = 'sent';
  if (scheduledAt && !sentAt) {
    status = 'scheduled';
  } else if (!sentAt && !notification.is_handled) {
    status = 'draft';
  } else if (sentAt && notification.is_handled) {
    status = 'sent';
  }
  
  const statusInfo = statusLabels[status] || statusLabels.draft;
  
  // Statistiques simulées (à remplacer par de vraies données si disponibles)
  const stats = {
    totalRecipients: target === 'all' ? 100 : targetUserIds?.length || 1,
    delivered: Math.floor((target === 'all' ? 100 : targetUserIds?.length || 1) * 0.95),
    read: Math.floor((target === 'all' ? 100 : targetUserIds?.length || 1) * 0.75),
    clicked: Math.floor((target === 'all' ? 100 : targetUserIds?.length || 1) * 0.25)
  };

  const readRate = stats.totalRecipients > 0 
    ? Math.round((stats.read / stats.totalRecipients) * 100) 
    : 0;
  const clickRate = stats.totalRecipients > 0 
    ? Math.round((stats.clicked / stats.totalRecipients) * 100) 
    : 0;
  const deliveryRate = stats.totalRecipients > 0 
    ? Math.round((stats.delivered / stats.totalRecipients) * 100) 
    : 0;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-start justify-between">
            <div>
              <DialogTitle className="flex items-center gap-2">
                {typeInfo.emoji} {title}
              </DialogTitle>
              <DialogDescription className="mt-1">
                Créée le {format(new Date(notification.created_at), 'dd MMMM yyyy à HH:mm', { locale: fr })}
              </DialogDescription>
            </div>
            <Badge className={statusInfo.color}>{statusInfo.label}</Badge>
          </div>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Message */}
          <div className="p-4 rounded-lg bg-muted/50 border border-border">
            <p className="text-sm leading-relaxed whitespace-pre-wrap">{notification.content}</p>
          </div>
          {/* Infos */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <p className="text-sm text-muted-foreground">Type</p>
              <p className="font-medium">{typeInfo.emoji} {typeInfo.label}</p>
            </div>
            <div className="space-y-1">
              <p className="text-sm text-muted-foreground">Priorité</p>
              <p className="font-medium">{priorityLabels[notification.priority]}</p>
            </div>
            <div className="space-y-1">
              <p className="text-sm text-muted-foreground">Destinataires</p>
              <div className="flex items-center gap-1.5">
                <Users className="h-4 w-4 text-muted-foreground" />
                <p className="font-medium">{targetLabels[notification.target]}</p>
              </div>
            </div>
            <div className="space-y-1">
              <p className="text-sm text-muted-foreground">Créé par</p>
              <p className="font-medium">{notification.created_by?.full_name || notification.created_by?.email || 'Système'}</p>
            </div>
          </div>

          {/* Dates */}
          {(notification.scheduledAt || notification.sentAt || notification.expires_at) && (
            <>
              <Separator />
              <div className="grid grid-cols-2 gap-4">
                {notification.scheduledAt && (
                  <div className="space-y-1">
                    <p className="text-sm text-muted-foreground flex items-center gap-1.5">
                      <Clock className="h-4 w-4" /> Programmée pour
                    </p>
                    <p className="font-medium">
                      {format(new Date(notification.scheduledAt), 'dd MMM yyyy à HH:mm', { locale: fr })}
                    </p>
                  </div>
                )}
                {notification.sentAt && (
                  <div className="space-y-1">
                    <p className="text-sm text-muted-foreground flex items-center gap-1.5">
                      <Send className="h-4 w-4" /> Envoyée le
                    </p>
                    <p className="font-medium">
                      {format(new Date(notification.sentAt), 'dd MMM yyyy à HH:mm', { locale: fr })}
                    </p>
                  </div>
                )}
                {notification.expires_at && (
                  <div className="space-y-1">
                    <p className="text-sm text-muted-foreground">Expire le</p>
                    <p className="font-medium">
                      {format(new Date(notification.expires_at), 'dd MMM yyyy à HH:mm', { locale: fr })}
                    </p>
                  </div>
                )}
              </div>
            </>
          )}

          {/* Statistiques */}
          {notification.status === 'sent' && (
            <>
              <Separator />
              <div className="space-y-4">
                <h4 className="font-semibold flex items-center gap-2">
                  <BarChart3 className="h-4 w-4" />
                  Statistiques de performance
                </h4>

                <div className="grid grid-cols-2 gap-4">
                  <div className="p-3 rounded-lg bg-muted/50 border border-border">
                    <p className="text-sm text-muted-foreground">Total destinataires</p>
                    <p className="text-2xl font-bold">{notification.stats.totalRecipients}</p>
                  </div>
                  <div className="p-3 rounded-lg bg-muted/50 border border-border">
                    <p className="text-sm text-muted-foreground">Livrées</p>
                    <p className="text-2xl font-bold text-success">{notification.stats.delivered}</p>
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-sm">
                      <span>Taux de livraison</span>
                      <span className="font-medium">{deliveryRate}%</span>
                    </div>
                    <Progress value={deliveryRate} className="h-2" />
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex justify-between text-sm">
                      <span>Taux de lecture</span>
                      <span className="font-medium text-info">{readRate}%</span>
                    </div>
                    <Progress value={readRate} className="h-2" />
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex justify-between text-sm">
                      <span>Taux de clic</span>
                      <span className="font-medium text-primary">{clickRate}%</span>
                    </div>
                    <Progress value={clickRate} className="h-2" />
                  </div>
                </div>
              </div>
            </>
          )}

          {/* Utilisateurs spécifiques */}
          {target === 'specific' && targetUserIds && targetUserIds.length > 0 && (
            <>
              <Separator />
              <div className="space-y-2">
                <p className="text-sm text-muted-foreground">Utilisateurs ciblés</p>
                <div className="flex flex-wrap gap-2">
                  {targetUserIds.slice(0, 10).map((id: string) => (
                    <Badge key={id} variant="outline">User #{id}</Badge>
                  ))}
                  {targetUserIds.length > 10 && (
                    <Badge variant="outline">+{targetUserIds.length - 10} autres</Badge>
                  )}
                </div>
              </div>
            </>
          )}
        </div>

        {/* Actions */}
        <div className="flex justify-end gap-2 pt-4 border-t border-border">
          {notification.status === 'draft' && (
            <>
              <Button variant="outline" onClick={() => onEdit(notification)}>
                <Edit className="h-4 w-4 mr-2" />
                Modifier
              </Button>
              <Button onClick={() => onSend(notification)}>
                <Send className="h-4 w-4 mr-2" />
                Envoyer
              </Button>
            </>
          )}
          <Button 
            variant="destructive" 
            onClick={() => {
              onDelete(notification);
              onOpenChange(false);
            }}
          >
            <Trash2 className="h-4 w-4 mr-2" />
            Supprimer
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}