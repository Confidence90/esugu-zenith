// src/components/admin/NotificationsTable.tsx
import { useState } from 'react';
import { Eye, Send, Edit, Trash2, MoreHorizontal, Clock, Users, CheckCircle, XCircle, AlertTriangle } from 'lucide-react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Notification, NotificationType, NotificationPriority, NotificationTarget } from '@/types/notification';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

interface NotificationsTableProps {
  notifications: Notification[];
  selectedIds: string[];
  onSelectionChange: (ids: string[]) => void;
  onView: (notification: Notification) => void;
  onEdit: (notification: Notification) => void;
  onDelete: (notification: Notification) => void;
  onSend: (notification: Notification) => void;
}

const typeStyles: Record<string, { label: string; className: string }> = {
  info: { label: 'Info', className: 'bg-info/20 text-info border-info/30' },
  warning: { label: 'Avertissement', className: 'bg-warning/20 text-warning border-warning/30' },
  success: { label: 'Succès', className: 'bg-success/20 text-success border-success/30' },
  error: { label: 'Erreur', className: 'bg-destructive/20 text-destructive border-destructive/30' },
  promotion: { label: 'Promotion', className: 'bg-primary/20 text-primary border-primary/30' },
  system: { label: 'Système', className: 'bg-muted text-muted-foreground border-border' },
  order: { label: 'Commande', className: 'bg-blue-100 text-blue-800 border-blue-300' },
  payment: { label: 'Paiement', className: 'bg-green-100 text-green-800 border-green-300' },
  user: { label: 'Utilisateur', className: 'bg-purple-100 text-purple-800 border-purple-300' },
  support: { label: 'Support', className: 'bg-orange-100 text-orange-800 border-orange-300' },
  message: { label: 'Message', className: 'bg-cyan-100 text-cyan-800 border-cyan-300' },
  event: { label: 'Événement', className: 'bg-pink-100 text-pink-800 border-pink-300' },
  listing: { label: 'Annonce', className: 'bg-yellow-100 text-yellow-800 border-yellow-300' }
};

const priorityStyles: Record<NotificationPriority, { label: string; className: string }> = {
  low: { label: 'Basse', className: 'bg-muted text-muted-foreground' },
  medium: { label: 'Moyenne', className: 'bg-info/20 text-info' },
  high: { label: 'Haute', className: 'bg-warning/20 text-warning' },
  urgent: { label: 'Urgente', className: 'bg-destructive/20 text-destructive' }
};

const statusStyles: Record<string, { label: string; icon: React.ComponentType<any>; className: string }> = {
  draft: { label: 'Brouillon', icon: Edit, className: 'text-muted-foreground' },
  scheduled: { label: 'Programmée', icon: Clock, className: 'text-warning' },
  sent: { label: 'Envoyée', icon: CheckCircle, className: 'text-success' },
  failed: { label: 'Échouée', icon: XCircle, className: 'text-destructive' }
};

const targetLabels: Record<NotificationTarget, string> = {
  all: 'Tous',
  sellers: 'Vendeurs',
  buyers: 'Acheteurs',
  admins: 'Admins',
  specific: 'Spécifiques'
};

export function NotificationsTable({
  notifications,
  selectedIds,
  onSelectionChange,
  onView,
  onEdit,
  onDelete,
  onSend
}: NotificationsTableProps) {
  const allSelected = notifications.length > 0 && selectedIds.length === notifications.length;
  const someSelected = selectedIds.length > 0 && selectedIds.length < notifications.length;

  const toggleAll = () => {
    if (allSelected) {
      onSelectionChange([]);
    } else {
      onSelectionChange(notifications.map(n => n.id.toString()));
    }
  };

  const toggleOne = (id: string) => {
    if (selectedIds.includes(id)) {
      onSelectionChange(selectedIds.filter(i => i !== id));
    } else {
      onSelectionChange([...selectedIds, id]);
    }
  };

  const getNotificationStatus = (notification: Notification): string => {
    const data = notification.data || {};
    const scheduledAt = data.scheduledAt;
    const sentAt = notification.handled_at;
    
    if (scheduledAt && !sentAt) {
      return 'scheduled';
    } else if (!sentAt && !notification.is_handled) {
      return 'draft';
    } else if (sentAt && notification.is_handled) {
      return 'sent';
    }
    return 'sent';
  };

  const getNotificationTarget = (notification: Notification): NotificationTarget => {
    return (notification.data?.target as NotificationTarget) || 'all';
  };

  const getNotificationStats = (notification: Notification) => {
    const target = getNotificationTarget(notification);
    const data = notification.data || {};
    const targetUserIds = data.targetUserIds || [];
    
    // Statistiques simulées pour l'affichage
    return {
      totalRecipients: target === 'all' ? 100 : targetUserIds.length || 1,
      delivered: Math.floor((target === 'all' ? 100 : targetUserIds.length || 1) * 0.95),
      read: Math.floor((target === 'all' ? 100 : targetUserIds.length || 1) * 0.75),
    };
  };

  return (
    <div className="rounded-lg border border-border bg-card">
      <Table>
        <TableHeader>
          <TableRow className="hover:bg-transparent">
            <TableHead className="w-12">
              <Checkbox
                checked={allSelected}
                onCheckedChange={toggleAll}
                ref={(el) => {
                  if (el) (el as any).indeterminate = someSelected;
                }}
              />
            </TableHead>
            <TableHead>Notification</TableHead>
            <TableHead>Type</TableHead>
            <TableHead>Priorité</TableHead>
            <TableHead>Statut</TableHead>
            <TableHead>Cible</TableHead>
            <TableHead>Date</TableHead>
            <TableHead className="w-12"></TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {notifications.map((notification) => {
            const typeStyle = typeStyles[notification.type] || typeStyles.system;
            const priorityStyle = priorityStyles[notification.priority];
            const status = getNotificationStatus(notification);
            const statusStyle = statusStyles[status] || statusStyles.sent;
            const StatusIcon = statusStyle.icon;
            const target = getNotificationTarget(notification);
            const stats = getNotificationStats(notification);
            const data = notification.data || {};
            const title = data.title || notification.content?.slice(0, 50) || 'Notification';

            return (
              <TableRow key={notification.id} className="group">
                <TableCell>
                  <Checkbox
                    checked={selectedIds.includes(notification.id.toString())}
                    onCheckedChange={() => toggleOne(notification.id.toString())}
                  />
                </TableCell>
                <TableCell>
                  <div className="max-w-xs">
                    <p className="font-medium truncate">{title}</p>
                    <p className="text-sm text-muted-foreground truncate">
                      {notification.content?.slice(0, 80)}{notification.content?.length > 80 ? '...' : ''}
                    </p>
                  </div>
                </TableCell>
                <TableCell>
                  <Badge variant="outline" className={typeStyle.className}>
                    {typeStyle.label}
                  </Badge>
                </TableCell>
                <TableCell>
                  <Badge className={priorityStyle.className}>
                    {priorityStyle.label}
                  </Badge>
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-1.5">
                    <StatusIcon className={`h-4 w-4 ${statusStyle.className}`} />
                    <span className={`text-sm ${statusStyle.className}`}>{statusStyle.label}</span>
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-1.5">
                    <Users className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm">{targetLabels[target]}</span>
                  </div>
                </TableCell>
                <TableCell>
                  <div className="text-xs">
                    <p>{format(new Date(notification.created_at), 'dd MMM yyyy', { locale: fr })}</p>
                    <p className="text-muted-foreground">{format(new Date(notification.created_at), 'HH:mm')}</p>
                  </div>
                </TableCell>
                <TableCell>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="opacity-0 group-hover:opacity-100">
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => onView(notification)}>
                        <Eye className="h-4 w-4 mr-2" />
                        Voir détails
                      </DropdownMenuItem>
                      {status === 'draft' && (
                        <>
                          <DropdownMenuItem onClick={() => onEdit(notification)}>
                            <Edit className="h-4 w-4 mr-2" />
                            Modifier
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => onSend(notification)}>
                            <Send className="h-4 w-4 mr-2" />
                            Envoyer
                          </DropdownMenuItem>
                        </>
                      )}
                      <DropdownMenuSeparator />
                      <DropdownMenuItem 
                        onClick={() => onDelete(notification)}
                        className="text-destructive focus:text-destructive"
                      >
                        <Trash2 className="h-4 w-4 mr-2" />
                        Supprimer
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>

      {notifications.length === 0 && (
        <div className="p-8 text-center text-muted-foreground">
          <AlertTriangle className="h-12 w-12 mx-auto mb-3 opacity-50" />
          <p>Aucune notification trouvée</p>
        </div>
      )}
    </div>
  );
}