"use client";

import { useState, useEffect, useMemo } from "react";
import { ShoppingCart, Package, CheckCircle, Download, RefreshCw, Clock, DollarSign, Trash2 } from "lucide-react";
import { OrderFilters } from "@/components/admin/OrderFilters";
import { OrderDetailModal } from "@/components/admin/OrderDetailModal";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import StatCard from "@/components/admin/StatCard";
import { Skeleton } from "@/components/ui/skeleton";

import type { Order, FilterParams, OrderStatus } from "@/types/orders";
import { ordersApi } from "@/services/ordersApi";
import { formatPrice, normalizeOrder } from "@/utils/orderUtils";

import OrdersTableCard from '@/components/admin/orders/OrdersTableCard';
import OrderDetailsDialog from '@/components/admin/orders/OrderDetailsDialog';
import DeleteOrdersDialog from '@/components/admin/orders/DeleteOrdersDialog';
import BulkOrderActionDialog from '@/components/admin/orders/BulkOrderActionDialog';
interface FilterState {
  search: string;
  status: string;
  location: string;
  dateFrom: string;
  dateTo: string;
}

export default function Orders() {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [dateFilter, setDateFilter] = useState<string>("");
  const [ordering, setOrdering] = useState("-created_at");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [orders, setOrders] = useState<Order[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [stats, setStats] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingStats, setIsLoadingStats] = useState(true);
  const [selectedOrders, setSelectedOrders] = useState<number[]>([]);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [viewDialogOpen, setViewDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [bulkActionDialogOpen, setBulkActionDialogOpen] = useState(false);
  const [bulkAction, setBulkAction] = useState<string>("");
  const [filters, setFilters] = useState<FilterState>({
    search: '',
    status: '',
    location: '',
    dateFrom: '',
    dateTo: ''
  });
  const { toast } = useToast();

  // Charger les commandes
  const loadOrders = async () => {
    try {
      setIsLoading(true);
      
      const params: FilterParams = {
        page,
        page_size: pageSize,
        ordering,
      };
      
      if (searchQuery) params.search = searchQuery;
      if (statusFilter !== "all") params.status = statusFilter;
      if (dateFilter) {
        const endDate = new Date();
        const startDate = new Date();
        startDate.setDate(startDate.getDate() - parseInt(dateFilter));
        params.start_date = startDate.toISOString().split('T')[0];
        params.end_date = endDate.toISOString().split('T')[0];
      }
      
      const response = await ordersApi.getOrders(params);
      const normalizedOrders = response.results.map(order => normalizeOrder(order));
      setOrders(normalizedOrders);
      setTotalCount(response.count);
      
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Erreur",
        description: error.message || "Erreur lors du chargement des commandes",
      });
    } finally {
      setIsLoading(false);
    }
  };

  // Charger les statistiques
  const loadStats = async () => {
    try {
      setIsLoadingStats(true);
      const statsData = await ordersApi.getOrderStats();
      setStats(statsData);
    } catch (error: any) {
      console.error("Erreur stats:", error);
      toast({
        variant: "destructive",
        title: "Erreur",
        description: "Impossible de charger les statistiques",
      });
    } finally {
      setIsLoadingStats(false);
    }
  };

  // Chargement initial
  useEffect(() => {
    loadOrders();
    loadStats();
  }, [page, ordering]);

  // Rafraîchir quand les filtres changent
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      setPage(1);
      loadOrders();
    }, 500);
    
    return () => clearTimeout(timeoutId);
  }, [searchQuery, statusFilter, dateFilter]);

  const filteredOrders = useMemo(() => {
    return orders.filter(order => {
      // Search filter
      if (filters.search) {
        const searchLower = filters.search.toLowerCase();
        const matchesSearch = 
          order.order_number?.toLowerCase().includes(searchLower) ||
          order.user?.email?.toLowerCase().includes(searchLower) ||
          `${order.user?.first_name || ''} ${order.user?.last_name || ''}`.toLowerCase().includes(searchLower);
        if (!matchesSearch) return false;
      }

      // Status filter
      if (filters.status && filters.status !== 'all' && order.status !== filters.status) {
        return false;
      }

      // Country filter
      if (filters.location && filters.location !== 'all' && order.shipping_country !== filters.location) {
        return false;
      }

      // Date filters
      if (filters.dateFrom) {
        const orderDate = new Date(order.created_at);
        const fromDate = new Date(filters.dateFrom);
        if (orderDate < fromDate) return false;
      }

      if (filters.dateTo) {
        const orderDate = new Date(order.created_at);
        const toDate = new Date(filters.dateTo);
        toDate.setHours(23, 59, 59, 999);
        if (orderDate > toDate) return false;
      }

      return true;
    });
  }, [orders, filters]);

  const handleStatusChange = async (orderId: number, status: OrderStatus) => {
    try {
      await ordersApi.updateOrderStatus(orderId, status);
      setOrders(prev => prev.map(order => 
        order.id === orderId ? { ...order, status } : order
      ));
      
      toast({
        title: "Statut mis à jour",
        description: `La commande a été mise à jour avec succès.`,
      });
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Erreur",
        description: error.message || "Impossible de modifier le statut",
      });
    }
  };

  const handleExport = async () => {
    try {
      await ordersApi.exportOrders({
        status: statusFilter !== "all" ? statusFilter : undefined,
      });
      
      toast({
        title: "Export réussi",
        description: `${filteredOrders.length} commandes exportées.`,
      });
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Erreur",
        description: error.message || "Impossible d'exporter les commandes",
      });
    }
  };

  // Gestion des sélections
  const handleSelectOrder = (orderId: number) => {
    setSelectedOrders(prev =>
      prev.includes(orderId)
        ? prev.filter(id => id !== orderId)
        : [...prev, orderId]
    );
  };

  const handleSelectAll = () => {
    if (selectedOrders.length === orders.length) {
      setSelectedOrders([]);
    } else {
      setSelectedOrders(orders.map(order => order.id));
    }
  };

  // Actions sur les commandes
  const handleViewOrder = (order: Order) => {
    setSelectedOrder(order);
    setViewDialogOpen(true);
  };

  const handleUpdateStatus = async (orderId: number, newStatus: Order['status']) => {
    try {
      await ordersApi.updateOrderStatus(orderId, newStatus);
      toast({
        title: "✅ Statut mis à jour",
        description: "Le statut de la commande a été modifié.",
      });
      loadOrders();
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "❌ Erreur",
        description: error.message || "Impossible de modifier le statut",
      });
    }
  };

  const handleMarkAsPackaged = async (orderId: number) => {
    try {
      await ordersApi.markAsPackaged(orderId);
      toast({
        title: "✅ Commande emballée",
        description: "La commande a été marquée comme emballée.",
      });
      loadOrders();
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "❌ Erreur",
        description: error.message || "Impossible de marquer comme emballé",
      });
    }
  };

  const handleBulkDelete = async () => {
    try {
      await ordersApi.bulkDeleteOrders(selectedOrders);
      toast({
        title: "✅ Commandes supprimées",
        description: `${selectedOrders.length} commande(s) supprimée(s) avec succès`,
      });
      setSelectedOrders([]);
      setDeleteDialogOpen(false);
      loadOrders();
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "❌ Erreur",
        description: error.message || "Impossible de supprimer les commandes",
      });
    }
  };

  const handleBulkAction = async () => {
    try {
      const updateData: any = {};
      
      switch (bulkAction) {
        case 'confirm':
          updateData.status = 'confirmed';
          break;
        case 'ship':
          updateData.status = 'shipped';
          break;
        case 'deliver':
          updateData.status = 'delivered';
          break;
        case 'package':
          updateData.is_packaged = true;
          break;
        case 'cancel':
          updateData.status = 'cancelled';
          break;
        default:
          return;
      }
      
      await ordersApi.bulkUpdateOrders(selectedOrders, updateData);
      toast({
        title: "✅ Action effectuée",
        description: "L'action en masse a été appliquée avec succès",
      });
      setSelectedOrders([]);
      setBulkActionDialogOpen(false);
      loadOrders();
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "❌ Erreur",
        description: error.message || "Impossible d'appliquer l'action",
      });
    }
  };

  const handleExportOrders = async () => {
    try {
      await ordersApi.exportOrders({
        status: statusFilter !== "all" ? statusFilter : undefined,
      });
      toast({
        title: "📤 Export réussi",
        description: "Les commandes ont été exportées en CSV.",
      });
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "❌ Erreur",
        description: error.message || "Impossible d'exporter les commandes",
      });
    }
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
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground mb-2">Gestion des Commandes</h1>
          <p className="text-muted-foreground">Suivez et gérez toutes les commandes de la plateforme</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={loadOrders}>
            <RefreshCw className="h-4 w-4 mr-2" />
            Actualiser
          </Button>
          <Button className="gap-2" onClick={handleExportOrders}>
            <Download className="h-4 w-4" />
            Exporter
          </Button>
        </div>
      </div>

      {/* Statistiques */}
      {isLoadingStats ? (
        <div className="grid gap-4 md:grid-cols-5">
          {[...Array(5)].map((_, i) => (
            <Skeleton key={i} className="h-32 rounded-xl" />
          ))}
        </div>
      ) : stats ? (
        <div className="grid gap-4 md:grid-cols-5">
          <StatCard
            title="Total commandes"
            value={stats.total_orders?.toString() || "0"}
            icon={ShoppingCart}
            variant="default"
          />
          <StatCard
            title="En attente"
            value={stats.status_stats?.['En attente']?.toString() || "0"}
            icon={Clock}
            variant="warning"
          />
          <StatCard
            title="Confirmées"
            value={stats.status_stats?.['Confirmé']?.toString() || "0"}
            icon={Package}
            variant="default"
          />
          <StatCard
            title="Livrées"
            value={stats.status_stats?.['Livré']?.toString() || "0"}
            icon={CheckCircle}
            variant="success"
          />
          <StatCard
            title="Chiffre d'affaires"
            value={formatPrice(stats.total_revenue || 0)}
            icon={DollarSign}
            variant="primary"
            subtitle={`Mois: ${stats.monthly_orders || 0} commandes`}
          />
        </div>
      ) : null}

      {/* Filtres et recherche */}
      <div className="p-6 space-y-6">
        <OrderFilters 
          onFilterChange={setFilters}
          onExport={handleExport}
        />

        {/* Table des commandes */}
        <OrdersTableCard
          canGoBack={canGoBack}
          canGoForward={canGoForward}
          filteredOrders={filteredOrders}
          handleMarkAsPackaged={handleMarkAsPackaged}
          handleNextPage={handleNextPage}
          handlePreviousPage={handlePreviousPage}
          handleSelectAll={handleSelectAll}
          handleSelectOrder={handleSelectOrder}
          handleUpdateStatus={handleUpdateStatus}
          handleViewOrder={handleViewOrder}
          isLoading={isLoading}
          orders={orders}
          page={page}
          pageSize={pageSize}
          selectedOrders={selectedOrders}
          setDeleteDialogOpen={setDeleteDialogOpen}
          setSelectedOrders={setSelectedOrders}
          totalCount={totalCount}
          totalPages={totalPages}
        />

        {/* Actions en masse */}
        {selectedOrders.length > 0 && (
          <div className="flex items-center justify-between p-4 bg-muted/30 rounded-lg">
            <div className="text-sm text-muted-foreground">
              {selectedOrders.length} commande(s) sélectionnée(s)
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setBulkActionDialogOpen(true)}
              >
                Actions en masse
              </Button>
              <Button
                variant="destructive"
                size="sm"
                onClick={() => setDeleteDialogOpen(true)}
              >
                <Trash2 className="h-4 w-4 mr-2" />
                Supprimer
              </Button>
            </div>
          </div>
        )}

        <OrderDetailModal
          order={selectedOrder}
          open={!!selectedOrder}
          onClose={() => setSelectedOrder(null)}
          onStatusChange={handleUpdateStatus}
        />
      </div>

      {/* Dialog: Détails de la commande */}
      <OrderDetailsDialog
        handleUpdateStatus={handleUpdateStatus}
        selectedOrder={selectedOrder}
        setViewDialogOpen={setViewDialogOpen}
        viewDialogOpen={viewDialogOpen}
      />

      {/* Dialog de suppression */}
      <DeleteOrdersDialog
        deleteDialogOpen={deleteDialogOpen}
        handleBulkDelete={handleBulkDelete}
        selectedOrders={selectedOrders}
        setDeleteDialogOpen={setDeleteDialogOpen}
      />

      {/* Dialog d'actions en masse */}
      <BulkOrderActionDialog
        bulkAction={bulkAction}
        bulkActionDialogOpen={bulkActionDialogOpen}
        handleBulkAction={handleBulkAction}
        selectedOrders={selectedOrders}
        setBulkAction={setBulkAction}
        setBulkActionDialogOpen={setBulkActionDialogOpen}
      />
    </div>
  );
}