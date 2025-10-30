import { useState } from "react";
import { CreditCard, TrendingUp, Download, Filter, Search } from "lucide-react";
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
const transactionsData = [
  { id: "TRX-001", date: "2025-01-15 14:30", order: "#CMD001", buyer: "Jean Dupont", seller: "TechStore", amount: 45000, commission: 4500, method: "mobile_money", status: "completed" },
  { id: "TRX-002", date: "2025-01-15 12:15", order: "#CMD002", buyer: "Marie Martin", seller: "FashionHub", amount: 32000, commission: 3200, method: "card", status: "completed" },
  { id: "TRX-003", date: "2025-01-14 18:45", order: "#CMD003", buyer: "Pierre Durand", seller: "HomeDecor", amount: 18500, commission: 1850, method: "mobile_money", status: "pending" },
  { id: "TRX-004", date: "2025-01-14 10:20", order: "#CMD004", buyer: "Sophie Bernard", seller: "GadgetWorld", amount: 27300, commission: 2730, method: "card", status: "completed" },
  { id: "TRX-005", date: "2025-01-13 16:00", order: "#CMD005", buyer: "Luc Moreau", seller: "BeautyShop", amount: 15800, commission: 1580, method: "mobile_money", status: "failed" },
];

const statusConfig = {
  completed: { label: "Complétée", color: "bg-green-100 text-green-800" },
  pending: { label: "En attente", color: "bg-yellow-100 text-yellow-800" },
  failed: { label: "Échouée", color: "bg-red-100 text-red-800" },
};

const methodLabels = {
  mobile_money: "Mobile Money",
  card: "Carte bancaire",
};

export default function Transactions() {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [methodFilter, setMethodFilter] = useState("all");

  const filteredTransactions = transactionsData.filter(transaction =>
    (transaction.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
     transaction.buyer.toLowerCase().includes(searchQuery.toLowerCase()) ||
     transaction.order.toLowerCase().includes(searchQuery.toLowerCase())) &&
    (statusFilter === "all" ? true : transaction.status === statusFilter) &&
    (methodFilter === "all" ? true : transaction.method === methodFilter)
  );

  const totalAmount = filteredTransactions.reduce((sum, t) => sum + t.amount, 0);
  const totalCommission = filteredTransactions.reduce((sum, t) => sum + t.commission, 0);
  const completedTransactions = filteredTransactions.filter(t => t.status === "completed").length;

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      {/* En-tête */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground mb-2">Gestion des Transactions</h1>
          <p className="text-muted-foreground">Suivez toutes les transactions financières de la plateforme</p>
        </div>
        <Button className="gap-2">
          <Download className="h-4 w-4" />
          Exporter
        </Button>
      </div>

      {/* Statistiques */}
      <div className="grid gap-4 md:grid-cols-4">
        <StatCard
          title="Montant total"
          value={`${totalAmount.toLocaleString()} FCFA`}
          icon={CreditCard}
          trend={{ value: 15.3, isPositive: true }}
          variant="default"
        />
        <StatCard
          title="Commissions"
          value={`${totalCommission.toLocaleString()} FCFA`}
          icon={TrendingUp}
          variant="success"
        />
        <StatCard
          title="Transactions"
          value={filteredTransactions.length.toString()}
          icon={CreditCard}
          variant="default"
        />
        <StatCard
          title="Taux de réussite"
          value={`${Math.round((completedTransactions / filteredTransactions.length) * 100)}%`}
          icon={TrendingUp}
          variant="success"
        />
      </div>

      {/* Filtres et recherche */}
      <Card className="shadow-md">
        <CardHeader>
          <CardTitle>Liste des transactions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-4 mb-6">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Rechercher par ID, commande ou acheteur..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[150px]">
                <Filter className="h-4 w-4 mr-2" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tous les statuts</SelectItem>
                <SelectItem value="completed">Complétées</SelectItem>
                <SelectItem value="pending">En attente</SelectItem>
                <SelectItem value="failed">Échouées</SelectItem>
              </SelectContent>
            </Select>
            <Select value={methodFilter} onValueChange={setMethodFilter}>
              <SelectTrigger className="w-[180px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Toutes les méthodes</SelectItem>
                <SelectItem value="mobile_money">Mobile Money</SelectItem>
                <SelectItem value="card">Carte bancaire</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="rounded-lg border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>ID Transaction</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Commande</TableHead>
                  <TableHead>Acheteur</TableHead>
                  <TableHead>Vendeur</TableHead>
                  <TableHead>Montant</TableHead>
                  <TableHead>Commission</TableHead>
                  <TableHead>Méthode</TableHead>
                  <TableHead>Statut</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredTransactions.map((transaction) => (
                  <TableRow key={transaction.id}>
                    <TableCell className="font-medium">{transaction.id}</TableCell>
                    <TableCell className="text-sm">{transaction.date}</TableCell>
                    <TableCell className="text-sm font-medium">{transaction.order}</TableCell>
                    <TableCell>{transaction.buyer}</TableCell>
                    <TableCell className="text-sm text-muted-foreground">{transaction.seller}</TableCell>
                    <TableCell className="font-semibold">{transaction.amount.toLocaleString()} FCFA</TableCell>
                    <TableCell className="text-success">{transaction.commission.toLocaleString()} FCFA</TableCell>
                    <TableCell>
                      <Badge variant="outline">
                        {methodLabels[transaction.method as keyof typeof methodLabels]}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge 
                        variant="outline"
                        className={statusConfig[transaction.status as keyof typeof statusConfig].color}
                      >
                        {statusConfig[transaction.status as keyof typeof statusConfig].label}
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
