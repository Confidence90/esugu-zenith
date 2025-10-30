import { useState } from "react";
import { DollarSign, TrendingUp, TrendingDown, Filter, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import StatCard from "@/components/admin/StatCard";

// Mock data
const revenueData = [
  { id: 1, date: "2025-01-15", amount: 45000, commission: 4500, seller: "TechStore", status: "completed" },
  { id: 2, date: "2025-01-14", amount: 32000, commission: 3200, seller: "FashionHub", status: "completed" },
  { id: 3, date: "2025-01-13", amount: 18500, commission: 1850, seller: "HomeDecor", status: "pending" },
  { id: 4, date: "2025-01-12", amount: 27300, commission: 2730, seller: "GadgetWorld", status: "completed" },
  { id: 5, date: "2025-01-11", amount: 15800, commission: 1580, seller: "BeautyShop", status: "completed" },
];

export default function Finances() {
  const [periodFilter, setPeriodFilter] = useState("month");
  const [statusFilter, setStatusFilter] = useState("all");

  const filteredData = revenueData.filter(item =>
    statusFilter === "all" ? true : item.status === statusFilter
  );

  const totalRevenue = filteredData.reduce((sum, item) => sum + item.amount, 0);
  const totalCommission = filteredData.reduce((sum, item) => sum + item.commission, 0);

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      {/* En-tête */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground mb-2">Gestion Financière</h1>
          <p className="text-muted-foreground">Revenus, commissions et transactions de la plateforme</p>
        </div>
        <Button className="gap-2">
          <Download className="h-4 w-4" />
          Exporter
        </Button>
      </div>

      {/* Statistiques */}
      <div className="grid gap-4 md:grid-cols-4">
        <StatCard
          title="Revenus totaux"
          value={`${totalRevenue.toLocaleString()} FCFA`}
          icon={DollarSign}
          trend={{ value: 12.5, isPositive: true }}
          variant="default"
        />
        <StatCard
          title="Commissions"
          value={`${totalCommission.toLocaleString()} FCFA`}
          icon={TrendingUp}
          trend={{ value: 8.3, isPositive: true }}
          variant="success"
        />
        <StatCard
          title="En attente"
          value="18 500 FCFA"
          icon={TrendingDown}
          variant="warning"
        />
        <StatCard
          title="Transactions"
          value="247"
          icon={DollarSign}
          trend={{ value: 15.2, isPositive: true }}
          variant="default"
        />
      </div>

      {/* Filtres et tableau */}
      <Card className="shadow-md">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Historique des revenus</CardTitle>
            <div className="flex gap-2">
              <Select value={periodFilter} onValueChange={setPeriodFilter}>
                <SelectTrigger className="w-[150px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="week">Cette semaine</SelectItem>
                  <SelectItem value="month">Ce mois</SelectItem>
                  <SelectItem value="year">Cette année</SelectItem>
                </SelectContent>
              </Select>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-[150px]">
                  <Filter className="h-4 w-4 mr-2" />
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tous</SelectItem>
                  <SelectItem value="completed">Complétés</SelectItem>
                  <SelectItem value="pending">En attente</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="rounded-lg border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Vendeur</TableHead>
                  <TableHead>Montant</TableHead>
                  <TableHead>Commission (10%)</TableHead>
                  <TableHead>Statut</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredData.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell>{new Date(item.date).toLocaleDateString('fr-FR')}</TableCell>
                    <TableCell className="font-medium">{item.seller}</TableCell>
                    <TableCell>{item.amount.toLocaleString()} FCFA</TableCell>
                    <TableCell className="text-success">{item.commission.toLocaleString()} FCFA</TableCell>
                    <TableCell>
                      <Badge variant={item.status === "completed" ? "default" : "secondary"}>
                        {item.status === "completed" ? "Complété" : "En attente"}
                      </Badge>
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
