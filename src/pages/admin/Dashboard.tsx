// src/pages/admin/Dashboard.tsx - VERSION CORRIGÉE
import { 
  Users, 
  Store, 
  Package, 
  DollarSign,
  ShoppingCart,
  TrendingUp,
  UserCheck,
  Star,
  Eye,
  MessageSquare,
  RefreshCw,
} from "lucide-react";
import {StatCard} from "@/components/admin/StatCardv1";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useDashboardStats } from "@/hooks/useDashboardStats";
import { Skeleton } from "@/components/ui/skeleton";

const statusColors = {
  "Complétée": "bg-green-100 text-green-800 border-green-200",
  "En cours": "bg-blue-100 text-blue-800 border-blue-200",
  "En attente": "bg-yellow-100 text-yellow-800 border-yellow-200",
};

export default function Dashboard() {
  const { data, loading, error, refetch } = useDashboardStats();

  // Calcul des statistiques dérivées
  const derivedStats = data?.stats ? [
    {
      title: "Utilisateurs totaux",
      value: data.stats.total_users?.toLocaleString() || "0",
      icon: Users,
      variant: "primary" as const,
      trend: { value: 12.5, isPositive: true },
      subtitle: `+${data.stats.new_users_today} nouveaux aujourd'hui`,
    },
    {
      title: "Vendeurs actifs",
      value: data.stats.sellers_count?.toLocaleString() || "0",
      icon: Store,
      variant: "success" as const,
      trend: { value: 8.2, isPositive: true },
      subtitle: `${data.stats.role_distribution?.seller || 0} vendeurs vérifiés`,
    },
    {
      title: "Produits en ligne",
      value: data.stats.products_count?.toLocaleString() || "8,742",
      icon: Package,
      variant: "default" as const,
      trend: { value: 15.3, isPositive: true },
      subtitle: "342 ajoutés cette semaine",
    },
    {
      title: "Revenus du mois",
      value: data.stats.total_revenue ? `€${data.stats.total_revenue.toLocaleString()}` : "€24,580",
      icon: DollarSign,
      variant: "warning" as const,
      trend: { value: 23.1, isPositive: true },
      subtitle: "+€4,320 vs mois dernier",
    },
  ] : [];

  if (loading) {
    return <DashboardSkeleton />;
  }

  if (error) {
    return (
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold text-foreground mb-2">Tableau de bord</h1>
          <p className="text-muted-foreground">Vue d'ensemble de votre plateforme E-Sugu</p>
        </div>
        <Card className="p-6 text-center">
          <p className="text-destructive mb-4">{error}</p>
          <Button onClick={refetch}>
            <RefreshCw className="w-4 h-4 mr-2" />
            Réessayer
          </Button>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {/* Header */}
      
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground mb-2">
            Tableau de bord
          </h1>
          <p className="text-muted-foreground">
            Vue d'ensemble de votre plateforme E-Sugu
          </p>
        </div>
        <Button variant="outline" onClick={refetch}>
          <RefreshCw className="w-4 h-4 mr-2" />
          Actualiser
        </Button>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {derivedStats.map((stat) => (
          <StatCard key={stat.title} {...stat} />
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Quick Stats */}
        <Card className="shadow-md">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-primary" />
              Statistiques rapides
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between p-4 rounded-lg bg-muted/50">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-green-100">
                  <UserCheck className="w-5 h-5 text-green-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-foreground">Nouveaux utilisateurs</p>
                  <p className="text-xs text-muted-foreground">Aujourd'hui</p>
                </div>
              </div>
              <p className="text-2xl font-bold text-foreground">
                {data?.stats?.new_users_today || 0}
              </p>
            </div>

            <div className="flex items-center justify-between p-4 rounded-lg bg-muted/50">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-blue-100">
                  <ShoppingCart className="w-5 h-5 text-blue-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-foreground">Commandes</p>
                  <p className="text-xs text-muted-foreground">Dernières 24h</p>
                </div>
              </div>
              <p className="text-2xl font-bold text-foreground">
                {data?.stats?.recent_orders_count || 128}
              </p>
            </div>

            <div className="flex items-center justify-between p-4 rounded-lg bg-muted/50">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-yellow-100">
                  <Eye className="w-5 h-5 text-yellow-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-foreground">Vues produits</p>
                  <p className="text-xs text-muted-foreground">Aujourd'hui</p>
                </div>
              </div>
              <p className="text-2xl font-bold text-foreground">2,847</p>
            </div>

            <div className="flex items-center justify-between p-4 rounded-lg bg-muted/50">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-red-100">
                  <MessageSquare className="w-5 h-5 text-red-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-foreground">Messages en attente</p>
                  <p className="text-xs text-muted-foreground">Support</p>
                </div>
              </div>
              <p className="text-2xl font-bold text-foreground">12</p>
            </div>
          </CardContent>
        </Card>

        {/* Top Vendors */}
        <Card className="shadow-md">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Star className="w-5 h-5 text-yellow-500" />
              Top vendeurs du mois
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {data?.topVendors?.map((vendor, index) => (
                <div key={vendor.name} className="flex items-center gap-4 p-3 rounded-lg hover:bg-muted/50 transition-colors">
                  <div className="flex-shrink-0 w-8 h-8 rounded-full bg-gradient-to-r from-blue-500 to-purple-600 flex items-center justify-center text-white font-bold">
                    {index + 1}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-foreground truncate">
                      {vendor.name}
                    </p>
                    <div className="flex items-center gap-2 mt-1">
                      <Star className="w-3 h-3 fill-yellow-500 text-yellow-500" />
                      <span className="text-xs text-muted-foreground">{vendor.rating}</span>
                      <span className="text-xs text-muted-foreground">• {vendor.orders} commandes</span>
                    </div>
                  </div>
                  <div className="text-right">
                     <p className="text-sm font-bold text-green-600">
                       €{typeof vendor.sales === 'number' ? vendor.sales.toLocaleString() : vendor.sales}
                       </p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Orders */}
      <Card className="shadow-md">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ShoppingCart className="w-5 h-5 text-primary" />
            Commandes récentes
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="rounded-lg border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Commande</TableHead>
                  <TableHead>Client</TableHead>
                  <TableHead>Produit</TableHead>
                  <TableHead>Montant</TableHead>
                  <TableHead>Statut</TableHead>
                  <TableHead>Date</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data?.recentOrders?.map((order) => (
                  <TableRow key={order.id} className="hover:bg-muted/50">
                    <TableCell className="font-medium">{order.id}</TableCell>
                    <TableCell>{order.customer}</TableCell>
                    <TableCell>{order.product}</TableCell>
                    <TableCell className="font-semibold">{order.amount}</TableCell>
                    <TableCell>
                      <Badge 
                        variant="outline" 
                        className={statusColors[order.status]}
                      >
                        {order.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {order.date}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

// Skeleton pour le chargement
function DashboardSkeleton() {
  return (
    <div className="space-y-8">
      <div>
        <Skeleton className="h-8 w-64 mb-2" />
        <Skeleton className="h-4 w-96" />
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-32" />
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Skeleton className="h-80" />
        <Skeleton className="h-80" />
      </div>

      <Skeleton className="h-64" />
    </div>
  );
}