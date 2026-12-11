"use client";

import { useState, useEffect, useMemo } from "react";
import { 
  ShoppingCart, 
  Package, 
  Truck, 
  CheckCircle, 
  XCircle, 
  Filter, 
  Download,
  Search,
  Eye,
  MoreHorizontal,
  RefreshCw,
  AlertCircle,
  Clock,
  DollarSign,
  Users,
  MapPin,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Trash2,
  X,
} from "lucide-react";
import { OrderFilters } from "@/components/admin/OrderFilters";
import { OrdersTable } from "@/components/admin/OrdersTable";
import { OrderDetailModal } from "@/components/admin/OrderDetailModal";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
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
import { Checkbox } from "@/components/ui/checkbox";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import StatCard from "@/components/admin/StatCard";
import { Skeleton } from "@/components/ui/skeleton";

import type { Order, FilterParams, OrderStatus } from "@/types/orders";
import { ordersApi } from "@/services/ordersApi";
import { 
  formatDate, 
  formatPrice, 
  normalizeOrder, 
  getCustomerDisplayName, 
  getSellerDisplayName,
  getStatusLabel,
  getStatusColor 
} from "@/utils/orderUtils";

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
        <Card>
          <CardContent className="p-0">
            {isLoading ? (
              <div className="p-8 text-center">
                <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-primary mb-4"></div>
                <p className="text-muted-foreground">Chargement des commandes...</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-[50px]">
                        <Checkbox 
                          checked={selectedOrders.length === orders.length && orders.length > 0}
                          onCheckedChange={handleSelectAll}
                        />
                      </TableHead>
                      <TableHead>Numéro</TableHead>
                      <TableHead>Client</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead>Total</TableHead>
                      <TableHead>Statut</TableHead>
                      <TableHead>Régions</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredOrders.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={8} className="text-center py-8">
                          <Package className="h-12 w-12 mx-auto text-muted-foreground mb-2" />
                          <p className="text-muted-foreground">Aucune commande trouvée</p>
                        </TableCell>
                      </TableRow>
                    ) : (
                      filteredOrders.map((order) => (
                        <TableRow key={order.id}>
                          <TableCell>
                            <Checkbox 
                              checked={selectedOrders.includes(order.id)}
                              onCheckedChange={() => handleSelectOrder(order.id)}
                            />
                          </TableCell>
                          <TableCell className="font-medium">
                            {order.order_number}
                          </TableCell>
                          <TableCell>
                            <div>
                              <p className="font-medium">{getCustomerDisplayName(order)}</p>
                              <p className="text-sm text-muted-foreground">{order.user.email}</p>
                            </div>
                          </TableCell>
                          <TableCell>
                            {formatDate(order.created_at)}
                          </TableCell>
                          <TableCell className="font-semibold">
                            {formatPrice(order.total_price)}
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline" className={getStatusColor(order.status)}>
                              {getStatusLabel(order.status)}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            {order.shipping_country || 'Non spécifié'}
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <Button 
                                variant="ghost" 
                                size="sm"
                                onClick={() => handleViewOrder(order)}
                              >
                                <Eye className="h-4 w-4" />
                              </Button>
                              <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                  <Button variant="ghost" size="sm">
                                    <MoreHorizontal className="h-4 w-4" />
                                  </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end">
                                  <DropdownMenuLabel>Actions</DropdownMenuLabel>
                                  <DropdownMenuItem onClick={() => handleUpdateStatus(order.id, 'confirmed')}>
                                    Marquer comme confirmée
                                  </DropdownMenuItem>
                                  <DropdownMenuItem onClick={() => handleUpdateStatus(order.id, 'shipped')}>
                                    Marquer comme expédiée
                                  </DropdownMenuItem>
                                  <DropdownMenuItem onClick={() => handleUpdateStatus(order.id, 'delivered')}>
                                    Marquer comme livrée
                                  </DropdownMenuItem>
                                  <DropdownMenuItem onClick={() => handleMarkAsPackaged(order.id)}>
                                    Marquer comme emballée
                                  </DropdownMenuItem>
                                  <DropdownMenuSeparator />
                                  <DropdownMenuItem 
                                    className="text-red-600"
                                    onClick={() => {
                                      setSelectedOrders([order.id]);
                                      setDeleteDialogOpen(true);
                                    }}
                                  >
                                    <Trash2 className="h-4 w-4 mr-2" />
                                    Supprimer
                                  </DropdownMenuItem>
                                </DropdownMenuContent>
                              </DropdownMenu>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>
            )}

            {/* Pagination */}
            {filteredOrders.length > 0 && (
              <div className="flex items-center justify-between px-6 py-4 border-t">
                <div className="text-sm text-muted-foreground">
                  {`${(page - 1) * pageSize + 1}-${Math.min(page * pageSize, totalCount)} sur ${totalCount} commandes`}
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handlePreviousPage}
                    disabled={!canGoBack}
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </Button>
                  <span className="text-sm">
                    Page {page} sur {totalPages}
                  </span>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleNextPage}
                    disabled={!canGoForward}
                  >
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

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

      {/* Dialog de suppression */}
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirmer la suppression</DialogTitle>
            <DialogDescription>
              Êtes-vous sûr de vouloir supprimer {selectedOrders.length} commande(s) ?
              Cette action est irréversible.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDeleteDialogOpen(false)}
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
      <Dialog open={bulkActionDialogOpen} onOpenChange={setBulkActionDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Actions en masse</DialogTitle>
            <DialogDescription>
              Appliquer une action à {selectedOrders.length} commande(s) sélectionnée(s)
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4 py-4">
            <div className="grid grid-cols-2 gap-2">
              <Button
                variant="outline"
                className="justify-start"
                onClick={() => setBulkAction('confirm')}
              >
                <CheckCircle className="h-4 w-4 mr-2" />
                Confirmer
              </Button>
              
              <Button
                variant="outline"
                className="justify-start"
                onClick={() => setBulkAction('ship')}
              >
                <Truck className="h-4 w-4 mr-2" />
                Marquer comme expédié
              </Button>
              
              <Button
                variant="outline"
                className="justify-start"
                onClick={() => setBulkAction('deliver')}
              >
                <CheckCircle className="h-4 w-4 mr-2" />
                Marquer comme livré
              </Button>
              
              <Button
                variant="outline"
                className="justify-start"
                onClick={() => setBulkAction('package')}
              >
                <Package className="h-4 w-4 mr-2" />
                Marquer comme emballé
              </Button>
              
              <Button
                variant="outline"
                className="justify-start"
                onClick={() => setBulkAction('cancel')}
              >
                <XCircle className="h-4 w-4 mr-2" />
                Annuler
              </Button>
            </div>
          </div>
          
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setBulkActionDialogOpen(false)}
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