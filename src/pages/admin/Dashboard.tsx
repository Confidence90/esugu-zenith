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
} from "lucide-react";
import StatCard from "@/components/admin/StatCard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

// Mock data - À remplacer par de vraies données
const stats = [
  {
    title: "Utilisateurs totaux",
    value: "12,458",
    icon: Users,
    variant: "primary" as const,
    trend: { value: 12.5, isPositive: true },
    subtitle: "+156 nouveaux ce mois",
  },
  {
    title: "Vendeurs actifs",
    value: "432",
    icon: Store,
    variant: "success" as const,
    trend: { value: 8.2, isPositive: true },
    subtitle: "28 en attente de validation",
  },
  {
    title: "Produits en ligne",
    value: "8,742",
    icon: Package,
    variant: "default" as const,
    trend: { value: 15.3, isPositive: true },
    subtitle: "342 ajoutés cette semaine",
  },
  {
    title: "Revenus du mois",
    value: "€24,580",
    icon: DollarSign,
    variant: "warning" as const,
    trend: { value: 23.1, isPositive: true },
    subtitle: "+€4,320 vs mois dernier",
  },
];

const recentOrders = [
  { id: "#12458", customer: "Marie Dupont", product: "iPhone 14 Pro", amount: "€1,299", status: "Complétée", date: "Il y a 2h" },
  { id: "#12457", customer: "Jean Martin", product: "MacBook Pro", amount: "€2,499", status: "En cours", date: "Il y a 4h" },
  { id: "#12456", customer: "Sophie Bernard", product: "AirPods Pro", amount: "€279", status: "Complétée", date: "Il y a 5h" },
  { id: "#12455", customer: "Pierre Dubois", product: "iPad Air", amount: "€749", status: "En attente", date: "Il y a 6h" },
  { id: "#12454", customer: "Julie Moreau", product: "Apple Watch", amount: "€449", status: "Complétée", date: "Il y a 8h" },
];

const topVendors = [
  { name: "TechStore", sales: "€45,680", orders: 234, rating: 4.9 },
  { name: "ElectroShop", sales: "€38,920", orders: 198, rating: 4.8 },
  { name: "GadgetHub", sales: "€32,450", orders: 167, rating: 4.7 },
  { name: "SmartDevices", sales: "€28,340", orders: 145, rating: 4.6 },
  { name: "TechZone", sales: "€24,780", orders: 128, rating: 4.5 },
];

const statusColors = {
  "Complétée": "bg-success-light text-success border-success",
  "En cours": "bg-primary-light text-primary border-primary",
  "En attente": "bg-warning-light text-warning border-warning",
};

export default function Dashboard() {
  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-foreground mb-2">
          Tableau de bord
        </h1>
        <p className="text-muted-foreground">
          Vue d'ensemble de votre plateforme E-Sugu
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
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
                <div className="p-2 rounded-lg bg-success-light">
                  <UserCheck className="w-5 h-5 text-success" />
                </div>
                <div>
                  <p className="text-sm font-medium text-foreground">Nouveaux utilisateurs</p>
                  <p className="text-xs text-muted-foreground">Aujourd'hui</p>
                </div>
              </div>
              <p className="text-2xl font-bold text-foreground">45</p>
            </div>

            <div className="flex items-center justify-between p-4 rounded-lg bg-muted/50">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-primary-light">
                  <ShoppingCart className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <p className="text-sm font-medium text-foreground">Commandes</p>
                  <p className="text-xs text-muted-foreground">Dernières 24h</p>
                </div>
              </div>
              <p className="text-2xl font-bold text-foreground">128</p>
            </div>

            <div className="flex items-center justify-between p-4 rounded-lg bg-muted/50">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-warning-light">
                  <Eye className="w-5 h-5 text-warning" />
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
                <div className="p-2 rounded-lg bg-destructive-light">
                  <MessageSquare className="w-5 h-5 text-destructive" />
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
              <Star className="w-5 h-5 text-warning" />
              Top vendeurs du mois
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {topVendors.map((vendor, index) => (
                <div key={vendor.name} className="flex items-center gap-4 p-3 rounded-lg hover:bg-muted/50 transition-colors">
                  <div className="flex-shrink-0 w-8 h-8 rounded-full bg-gradient-primary flex items-center justify-center text-primary-foreground font-bold">
                    {index + 1}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-foreground truncate">
                      {vendor.name}
                    </p>
                    <div className="flex items-center gap-2 mt-1">
                      <Star className="w-3 h-3 fill-warning text-warning" />
                      <span className="text-xs text-muted-foreground">{vendor.rating}</span>
                      <span className="text-xs text-muted-foreground">• {vendor.orders} commandes</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold text-success">{vendor.sales}</p>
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
                {recentOrders.map((order) => (
                  <TableRow key={order.id} className="hover:bg-muted/50">
                    <TableCell className="font-medium">{order.id}</TableCell>
                    <TableCell>{order.customer}</TableCell>
                    <TableCell>{order.product}</TableCell>
                    <TableCell className="font-semibold">{order.amount}</TableCell>
                    <TableCell>
                      <Badge 
                        variant="outline" 
                        className={statusColors[order.status as keyof typeof statusColors]}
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
