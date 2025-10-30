import { useState } from "react";
import { ShoppingCart, Package, Truck, CheckCircle, XCircle, Filter, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
import StatCard from "@/components/admin/StatCard";

// Mock data
const ordersData = [
  { id: "#CMD001", date: "2025-01-15 14:30", customer: "Jean Dupont", seller: "TechStore", amount: 45000, status: "delivered", items: 3 },
  { id: "#CMD002", date: "2025-01-15 12:15", customer: "Marie Martin", seller: "FashionHub", amount: 32000, status: "shipped", items: 2 },
  { id: "#CMD003", date: "2025-01-14 18:45", customer: "Pierre Durand", seller: "HomeDecor", amount: 18500, status: "processing", items: 1 },
  { id: "#CMD004", date: "2025-01-14 10:20", customer: "Sophie Bernard", seller: "GadgetWorld", amount: 27300, status: "pending", items: 4 },
  { id: "#CMD005", date: "2025-01-13 16:00", customer: "Luc Moreau", seller: "BeautyShop", amount: 15800, status: "cancelled", items: 2 },
];

const statusConfig = {
  pending: { label: "En attente", color: "bg-yellow-100 text-yellow-800", icon: Package },
  processing: { label: "En traitement", color: "bg-blue-100 text-blue-800", icon: Package },
  shipped: { label: "Expédié", color: "bg-purple-100 text-purple-800", icon: Truck },
  delivered: { label: "Livré", color: "bg-green-100 text-green-800", icon: CheckCircle },
  cancelled: { label: "Annulé", color: "bg-red-100 text-red-800", icon: XCircle },
};

export default function Orders() {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const filteredOrders = ordersData.filter(order =>
    (order.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
     order.customer.toLowerCase().includes(searchQuery.toLowerCase())) &&
    (statusFilter === "all" ? true : order.status === statusFilter)
  );

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      {/* En-tête */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground mb-2">Gestion des Commandes</h1>
          <p className="text-muted-foreground">Suivez et gérez toutes les commandes de la plateforme</p>
        </div>
        <Button className="gap-2">
          <Download className="h-4 w-4" />
          Exporter
        </Button>
      </div>

      {/* Statistiques */}
      <div className="grid gap-4 md:grid-cols-5">
        <StatCard
          title="Total commandes"
          value="247"
          icon={ShoppingCart}
          trend={{ value: 12.5, isPositive: true }}
          variant="default"
        />
        <StatCard
          title="En attente"
          value="18"
          icon={Package}
          variant="warning"
        />
        <StatCard
          title="En traitement"
          value="32"
          icon={Package}
          variant="default"
        />
        <StatCard
          title="Expédiées"
          value="45"
          icon={Truck}
          variant="default"
        />
        <StatCard
          title="Livrées"
          value="152"
          icon={CheckCircle}
          variant="success"
        />
      </div>

      {/* Filtres et recherche */}
      <Card className="shadow-md">
        <CardHeader>
          <CardTitle>Liste des commandes</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-4 mb-6">
            <Input
              placeholder="Rechercher par N° commande ou client..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="flex-1"
            />
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[180px]">
                <Filter className="h-4 w-4 mr-2" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tous les statuts</SelectItem>
                <SelectItem value="pending">En attente</SelectItem>
                <SelectItem value="processing">En traitement</SelectItem>
                <SelectItem value="shipped">Expédiées</SelectItem>
                <SelectItem value="delivered">Livrées</SelectItem>
                <SelectItem value="cancelled">Annulées</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="rounded-lg border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>N° Commande</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Client</TableHead>
                  <TableHead>Vendeur</TableHead>
                  <TableHead>Articles</TableHead>
                  <TableHead>Montant</TableHead>
                  <TableHead>Statut</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredOrders.map((order) => {
                  const StatusIcon = statusConfig[order.status as keyof typeof statusConfig].icon;
                  return (
                    <TableRow key={order.id}>
                      <TableCell className="font-medium">{order.id}</TableCell>
                      <TableCell className="text-sm">{order.date}</TableCell>
                      <TableCell>{order.customer}</TableCell>
                      <TableCell className="text-sm text-muted-foreground">{order.seller}</TableCell>
                      <TableCell>{order.items} article(s)</TableCell>
                      <TableCell className="font-semibold">{order.amount.toLocaleString()} FCFA</TableCell>
                      <TableCell>
                        <Badge variant="outline" className={statusConfig[order.status as keyof typeof statusConfig].color}>
                          <StatusIcon className="h-3 w-3 mr-1" />
                          {statusConfig[order.status as keyof typeof statusConfig].label}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
