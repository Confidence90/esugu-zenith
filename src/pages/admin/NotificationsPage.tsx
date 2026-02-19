// src/pages/admin/NotificationsPage.tsx
import { useState, useMemo, useEffect } from 'react';
import { Bell, Send, Trash2, Eye, Search, Filter, X, Plus } from 'lucide-react';
import { AdminHeader } from '@/components/admin/AdminHeader';
import { NotificationStatsCards } from '@/components/admin/NotificationStatsCards';
import { NotificationFilters } from '@/components/admin/NotificationFilters';
import { NotificationsTable } from '@/components/admin/NotificationsTable';
import { CreateNotificationModal } from '@/components/admin/CreateNotificationModal';
import { NotificationDetailModal } from '@/components/admin/NotificationDetailModal';
import { AuditTrailTable } from '@/components/admin/AuditTrailTable';
import { NotificationTrendChart } from '@/components/admin/NotificationTrendChart';
import { NotificationTypeChart } from '@/components/admin/NotificationTypeChart';
import { CleanupModal } from '@/components/admin/CleanupModal';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';
import {
  useNotifications,
  useNotificationStats,
  useCreateNotification,
  useSendNotification,
  useUpdateNotification,
  useDeleteNotification,
  useBulkAction,
} from '@/hooks/useNotifications';
import type {
  Notification,
  NotificationFiltersState,
  CreateNotificationPayload,
  TrendData,
  TransformedNotificationStats,
  NotificationFilterStatus,
} from '@/types/notification';

// Helper pour transformer les données du backend
const transformNotification = (notification: any): Notification => ({
  id: notification.id,
  user: notification.user,
  admin_only: notification.admin_only,
  type: notification.type,
  content: notification.content,
  data: notification.data || {},
  is_read: notification.is_read,
  is_handled: notification.is_handled,
  handled_by: notification.handled_by,
  handled_at: notification.handled_at,
  priority: notification.priority,
  created_at: notification.created_at,
  expires_at: notification.expires_at,
  created_by: notification.created_by,
});

export function NotificationsPage() {
  const { toast } = useToast();
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [filters, setFilters] = useState<NotificationFiltersState>({
    search: '',
    type: 'all',
    priority: 'all',
    status: 'all',
    target: 'all',
    dateFrom: '',
    dateTo: '',
  });
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [cleanupModalOpen, setCleanupModalOpen] = useState(false);
  const [detailModalOpen, setDetailModalOpen] = useState(false);
  const [selectedNotification, setSelectedNotification] =
    useState<Notification | null>(null);

  // Query params pour le backend
  const queryParams = useMemo(() => {
    const params: any = {};
    
    if (filters.search) params.search = filters.search;
    if (filters.type !== 'all') params.type = filters.type;
    if (filters.priority !== 'all') params.priority = filters.priority;
    
    // Utiliser NotificationFilterStatus pour les filtres
    if (filters.status !== 'all') {
      if (filters.status === 'read') params.is_read = true;
      else if (filters.status === 'unread') params.is_read = false;
      else if (filters.status === 'handled') params.is_handled = true;
      else if (filters.status === 'pending') params.is_handled = false;
    }
    
    // Ajouter les filtres de date
    if (filters.dateFrom) {
      params.date_from = filters.dateFrom;
    }
    if (filters.dateTo) {
      params.date_to = filters.dateTo;
    }
    
    return params;
  }, [filters]);

  // Récupérer les données
  const { 
    data: notificationsData, 
    isLoading, 
    refetch,
    error: notificationsError 
  } = useNotifications(queryParams);
  
  const { 
    data: statsData, 
    error: statsError 
  } = useNotificationStats();

  // Mutations
  const createMutation = useCreateNotification();
  const sendMutation = useSendNotification();
  const updateMutation = useUpdateNotification();
  const deleteMutation = useDeleteNotification();
  const bulkActionMutation = useBulkAction();

  // Afficher les erreurs
  useEffect(() => {
    if (notificationsError) {
      toast({
        title: 'Erreur',
        description: 'Impossible de charger les notifications',
        variant: 'destructive' as const,
      });
    }
    if (statsError) {
      toast({
        title: 'Attention',
        description: 'Impossible de charger les statistiques',
        variant: 'default' as const,
      });
    }
  }, [notificationsError, statsError, toast]);

  // Transformer les données
  const notifications = useMemo(() => {
    if (!notificationsData?.results) return [];
    return notificationsData.results.map(transformNotification);
  }, [notificationsData]);

  // Statistiques transformées pour le frontend
  const transformedStats = useMemo<TransformedNotificationStats | null>(() => {
    if (!statsData) return null;

    // Transformer les données de tendance
    const recentTrend: TrendData[] = [
      { date: 'Lun', sent: 120, read: 90 },
      { date: 'Mar', sent: 180, read: 140 },
      { date: 'Mer', sent: 150, read: 110 },
      { date: 'Jeu', sent: 200, read: 160 },
      { date: 'Ven', sent: 170, read: 130 },
      { date: 'Sam', sent: 140, read: 100 },
      { date: 'Dim', sent: 160, read: 120 },
    ];

    // Transformer les données par type
    const byType: Record<string, number> = {
      info: statsData.by_type?.find((t: any) => t.type === 'info')?.count || 0,
      warning: statsData.by_type?.find((t: any) => t.type === 'warning')?.count || 0,
      success: statsData.by_type?.find((t: any) => t.type === 'success')?.count || 0,
      error: statsData.by_type?.find((t: any) => t.type === 'error')?.count || 0,
      system: statsData.by_type?.find((t: any) => t.type === 'system')?.count || 0,
      order: statsData.by_type?.find((t: any) => t.type === 'order')?.count || 0,
      payment: statsData.by_type?.find((t: any) => t.type === 'payment')?.count || 0,
      user: statsData.by_type?.find((t: any) => t.type === 'user')?.count || 0,
      support: statsData.by_type?.find((t: any) => t.type === 'support')?.count || 0,
      promotion: 0,
    };

    return {
      totalNotifications: statsData.time_periods?.last_30d || 0,
      sentToday: statsData.time_periods?.last_24h || 0,
      scheduledCount: 0,
      draftCount: 0,
      averageReadRate: 75,
      averageClickRate: 25,
      recentTrend,
      byType,
    };
  }, [statsData]);

  const handleCreate = async (
    payload: CreateNotificationPayload,
    action: 'draft' | 'send' | 'schedule'
  ) => {
    try {
      if (action === 'send' && payload.target !== 'specific') {
        // Envoyer à un groupe d'utilisateurs
        const userGroups = [];
        if (payload.target === 'all') userGroups.push('all');
        else if (payload.target === 'sellers') userGroups.push('sellers');
        else if (payload.target === 'buyers') userGroups.push('buyers');
        else if (payload.target === 'admins') userGroups.push('admins');

        await sendMutation.mutateAsync({
          users: payload.targetUserIds?.map(id => parseInt(id)) || [],
          user_groups: userGroups,
          notification: {
            type: payload.type,
            content: payload.message,
            priority: payload.priority,
          },
        });
      } else {
        // Créer une notification admin
        await createMutation.mutateAsync(payload);
      }

      setCreateModalOpen(false);
      refetch();
    } catch (error) {
      console.error('Error creating notification:', error);
      toast({
        title: 'Erreur',
        description: 'Impossible de créer la notification',
        variant: 'destructive',
      });
    }
  };

  const handleView = (notification: Notification) => {
    setSelectedNotification(notification);
    setDetailModalOpen(true);
  };

  const handleEdit = (notification: Notification) => {
    setSelectedNotification(notification);
    setCreateModalOpen(true);
  };

  const handleDelete = async (notification: Notification) => {
    if (confirm(`Supprimer la notification "${notification.content?.slice(0, 50)}..." ?`)) {
      try {
        await deleteMutation.mutateAsync(notification.id);
        toast({
          title: 'Succès',
          description: 'Notification supprimée',
        });
      } catch (error) {
        toast({
          title: 'Erreur',
          description: 'Impossible de supprimer la notification',
          variant: 'destructive',
        });
      }
    }
  };

  const handleSend = async (notification: Notification) => {
    try {
      // Marquer comme traitée
      await updateMutation.mutateAsync({
        id: notification.id,
        data: { is_handled: true },
      });
      
      toast({
        title: 'Succès',
        description: 'Notification marquée comme traitée',
      });
      refetch();
    } catch (error) {
      console.error('Error sending notification:', error);
      toast({
        title: 'Erreur',
        description: 'Impossible de mettre à jour la notification',
        variant: 'destructive',
      });
    }
  };

  const handleBulkDelete = async () => {
    if (selectedIds.length === 0) return;
    
    if (confirm(`Supprimer ${selectedIds.length} notification(s) ?`)) {
      try {
        await bulkActionMutation.mutateAsync({
          action: 'delete',
          notification_ids: selectedIds,
        });
        setSelectedIds([]);
        refetch();
      } catch (error) {
        toast({
          title: 'Erreur',
          description: 'Impossible de supprimer les notifications',
          variant: 'destructive',
        });
      }
    }
  };

  const handleBulkMarkRead = async () => {
    if (selectedIds.length === 0) return;
    
    try {
      await bulkActionMutation.mutateAsync({
        action: 'mark_read',
        notification_ids: selectedIds,
      });
      setSelectedIds([]);
      refetch();
    } catch (error) {
      toast({
        title: 'Erreur',
        description: 'Impossible de marquer les notifications comme lues',
        variant: 'destructive',
      });
    }
  };

  const handleBulkMarkHandled = async () => {
    if (selectedIds.length === 0) return;
    
    try {
      await bulkActionMutation.mutateAsync({
        action: 'mark_handled',
        notification_ids: selectedIds,
      });
      setSelectedIds([]);
      refetch();
    } catch (error) {
      toast({
        title: 'Erreur',
        description: 'Impossible de marquer les notifications comme traitées',
        variant: 'destructive',
      });
    }
  };

  const handleCleanup = async (options: any) => {
    toast({
      title: 'Info',
      description: 'Le nettoyage automatique est géré par une tâche cron côté serveur',
    });
    setCleanupModalOpen(false);
  };

  return (
    <div className="min-h-screen">
      <AdminHeader
        title="Gestion des Notifications"
        subtitle="Créez, gérez et analysez les notifications de la plateforme"
      />

      <div className="p-6 space-y-6">
        {/* Statistiques */}
        {transformedStats && (
          <NotificationStatsCards stats={transformedStats} />
        )}

        <Tabs defaultValue="notifications" className="space-y-6">
          <TabsList>
            <TabsTrigger value="notifications" className="gap-2">
              <Bell className="h-4 w-4" />
              Notifications
            </TabsTrigger>
            <TabsTrigger value="analytics" className="gap-2">
              Analytiques
            </TabsTrigger>
          </TabsList>

          <TabsContent value="notifications" className="space-y-4">
            {/* Utilisez le composant NotificationFilters importé */}
            <NotificationFilters
              filters={filters}
              onFiltersChange={setFilters}
              onCreateClick={() => {
                setSelectedNotification(null);
                setCreateModalOpen(true);
              }}
              onCleanupClick={() => setCleanupModalOpen(true)}
            />

            {/* Actions en masse */}
            {selectedIds.length > 0 && (
              <div className="flex items-center gap-3 p-3 rounded-lg bg-muted border border-border">
                <span className="text-sm font-medium">
                  {selectedIds.length} notification(s) sélectionnée(s)
                </span>
                <div className="flex-1" />
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleBulkMarkRead}
                  disabled={bulkActionMutation.isPending}
                >
                  <Eye className="h-4 w-4 mr-2" />
                  Marquer comme lues
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleBulkMarkHandled}
                  disabled={bulkActionMutation.isPending}
                >
                  <Send className="h-4 w-4 mr-2" />
                  Marquer comme traitées
                </Button>
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={handleBulkDelete}
                  disabled={deleteMutation.isPending}
                >
                  <Trash2 className="h-4 w-4 mr-2" />
                  Supprimer
                </Button>
              </div>
            )}

            {/* Table */}
            {isLoading ? (
              <div className="p-8 text-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
                <p className="mt-4 text-muted-foreground">
                  Chargement des notifications...
                </p>
              </div>
            ) : (
              <NotificationsTable
                notifications={notifications}
                selectedIds={selectedIds.map(String)}
                onSelectionChange={(ids) =>
                  setSelectedIds(ids.map((id) => parseInt(id)))
                }
                onView={handleView}
                onEdit={handleEdit}
                onDelete={handleDelete}
                onSend={handleSend}
              />
            )}
          </TabsContent>

          <TabsContent value="analytics" className="space-y-6">
            {transformedStats && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <NotificationTrendChart data={transformedStats.recentTrend} />
                <NotificationTypeChart data={transformedStats.byType} />
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>

      {/* Modals */}
      <CreateNotificationModal
        open={createModalOpen}
        onOpenChange={setCreateModalOpen}
        editingNotification={selectedNotification}
        onSubmit={handleCreate}
      />

      {selectedNotification && (
        <NotificationDetailModal
          notification={selectedNotification}
          open={detailModalOpen}
          onOpenChange={setDetailModalOpen}
          onEdit={handleEdit}
          onDelete={handleDelete}
          onSend={handleSend}
        />
      )}

      <CleanupModal
        open={cleanupModalOpen}
        onOpenChange={setCleanupModalOpen}
        onCleanup={handleCleanup}
      />
    </div>
  );
}

export default NotificationsPage;