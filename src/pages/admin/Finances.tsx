import { useEffect, useState } from "react";
import { DollarSign, TrendingUp, Clock, Filter, Download, Receipt } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import StatCard from "@/components/admin/StatCard";
import { useToast } from "@/hooks/use-toast";
import { adminPagesApi, type FinancesResponse } from "@/services/adminPagesApi";
import { formatDate, formatFCFA, transactionGroupClasses, transactionGroupLabels } from "@/lib/adminFormat";

export default function Finances() {
  const [periodFilter, setPeriodFilter] = useState("month");
  const [statusFilter, setStatusFilter] = useState("all");
  const [data, setData] = useState<FinancesResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    setLoading(true);
    adminPagesApi
      .getFinances({ period: periodFilter, status: statusFilter })
      .then(setData)
      .catch((error) => toast({ title: "Erreur", description: error.message, variant: "destructive" }))
      .finally(() => setLoading(false));
  }, [periodFilter, statusFilter, toast]);

  const handleExport = () =>
    adminPagesApi
      .exportTransactions({ period: periodFilter, status: statusFilter })
      .catch((error) => toast({ title: "Erreur d'export", description: error.message, variant: "destructive" }));

  const summary = data?.summary;

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      {/* En-tête */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground mb-2">Gestion Financière</h1>
          <p className="text-muted-foreground">Revenus, commissions et transactions de la plateforme</p>
        </div>
        <Button className="gap-2" onClick={handleExport}>
          <Download className="h-4 w-4" />
          Exporter
        </Button>
      </div>

      {/* Statistiques (paiements aboutis sur la période choisie) */}
      <div className="grid gap-4 md:grid-cols-4">
        <StatCard title="Montant encaissé" value={formatFCFA(summary?.total_amount)} icon={DollarSign} variant="default" />
        <StatCard title="Commissions" value={formatFCFA(summary?.commission)} icon={TrendingUp} variant="success" />
        <StatCard title="En attente" value={formatFCFA(summary?.pending_amount)} icon={Clock} variant="warning" />
        <StatCard
          title="Transactions"
          value={summary?.transactions ?? 0}
          subtitle={summary ? `${summary.paid_transactions} payée(s)` : undefined}
          icon={Receipt}
          variant="default"
        />
      </div>

      {/* Filtres et tableau */}
      <Card className="shadow-md">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Historique des paiements</CardTitle>
            <div className="flex gap-2">
              <Select value={periodFilter} onValueChange={setPeriodFilter}>
                <SelectTrigger className="w-[150px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="week">7 derniers jours</SelectItem>
                  <SelectItem value="month">30 derniers jours</SelectItem>
                  <SelectItem value="year">12 derniers mois</SelectItem>
                  <SelectItem value="all">Depuis le début</SelectItem>
                </SelectContent>
              </Select>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-[150px]">
                  <Filter className="h-4 w-4 mr-2" />
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tous</SelectItem>
                  <SelectItem value="paid">Payées</SelectItem>
                  <SelectItem value="pending">En attente</SelectItem>
                  <SelectItem value="failed">Échouées</SelectItem>
                  <SelectItem value="refunded">Remboursées</SelectItem>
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
                  <TableHead>Commission</TableHead>
                  <TableHead>Net vendeur</TableHead>
                  <TableHead>Statut</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  Array.from({ length: 3 }).map((_, i) => (
                    <TableRow key={i}>
                      <TableCell colSpan={6}><Skeleton className="h-6 w-full" /></TableCell>
                    </TableRow>
                  ))
                ) : data?.results.length ? (
                  data.results.map((item) => (
                    <TableRow key={item.id}>
                      <TableCell>{formatDate(item.created_at)}</TableCell>
                      <TableCell className="font-medium">{item.seller}</TableCell>
                      <TableCell>{formatFCFA(item.amount)}</TableCell>
                      <TableCell className="text-success">{formatFCFA(item.commission)}</TableCell>
                      <TableCell>{formatFCFA(item.net_amount)}</TableCell>
                      <TableCell>
                        <Badge variant="outline" className={transactionGroupClasses[item.status_group]} title={item.status_label}>
                          {transactionGroupLabels[item.status_group]}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center text-muted-foreground py-8">
                      Aucun paiement sur cette période
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
