import { useEffect, useState } from "react";
import { Search, Download, DollarSign, TrendingUp, Receipt, CheckCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import StatCard from "@/components/admin/StatCard";
import SimplePagination from "@/components/admin/SimplePagination";
import { useToast } from "@/hooks/use-toast";
import { adminPagesApi, type TransactionsResponse } from "@/services/adminPagesApi";
import {
  formatDateTime, formatFCFA, paymentMethodLabel, transactionGroupClasses, transactionGroupLabels,
} from "@/lib/adminFormat";

export default function Transactions() {
  const [searchInput, setSearchInput] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [methodFilter, setMethodFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [data, setData] = useState<TransactionsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  // Recherche envoyée au serveur après une courte pause de frappe.
  useEffect(() => {
    const timer = setTimeout(() => { setSearchQuery(searchInput); setPage(1); }, 400);
    return () => clearTimeout(timer);
  }, [searchInput]);

  useEffect(() => {
    setLoading(true);
    adminPagesApi
      .getTransactions({ search: searchQuery, status: statusFilter, method: methodFilter, page })
      .then(setData)
      .catch((error) => toast({ title: "Erreur", description: error.message, variant: "destructive" }))
      .finally(() => setLoading(false));
  }, [searchQuery, statusFilter, methodFilter, page, toast]);

  const handleExport = () =>
    adminPagesApi
      .exportTransactions({ search: searchQuery, status: statusFilter, method: methodFilter })
      .catch((error) => toast({ title: "Erreur d'export", description: error.message, variant: "destructive" }));

  const summary = data?.summary;

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      {/* En-tête */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground mb-2">Transactions</h1>
          <p className="text-muted-foreground">Historique de tous les paiements de la plateforme</p>
        </div>
        <Button className="gap-2" onClick={handleExport}>
          <Download className="h-4 w-4" />
          Exporter
        </Button>
      </div>

      {/* Statistiques (selon les filtres) */}
      <div className="grid gap-4 md:grid-cols-4">
        <StatCard title="Montant encaissé" value={formatFCFA(summary?.total_amount)} icon={DollarSign} variant="default" />
        <StatCard title="Commissions" value={formatFCFA(summary?.commission)} icon={TrendingUp} variant="success" />
        <StatCard title="Transactions" value={summary?.transactions ?? 0} icon={Receipt} variant="default" />
        <StatCard
          title="Taux de réussite"
          value={summary?.success_rate == null ? "—" : `${summary.success_rate} %`}
          subtitle="Payées / (payées + échouées)"
          icon={CheckCircle}
          variant="success"
        />
      </div>

      {/* Filtres et tableau */}
      <Card className="shadow-md">
        <CardHeader>
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <CardTitle>Liste des transactions</CardTitle>
            <div className="flex flex-wrap gap-2">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="Commande, e-mail, boutique…"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  className="pl-9 w-[260px]"
                />
              </div>
              <Select value={statusFilter} onValueChange={(v) => { setStatusFilter(v); setPage(1); }}>
                <SelectTrigger className="w-[160px]"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tous les statuts</SelectItem>
                  <SelectItem value="paid">Payées</SelectItem>
                  <SelectItem value="pending">En attente</SelectItem>
                  <SelectItem value="failed">Échouées</SelectItem>
                  <SelectItem value="refunded">Remboursées</SelectItem>
                </SelectContent>
              </Select>
              <Select value={methodFilter} onValueChange={(v) => { setMethodFilter(v); setPage(1); }}>
                <SelectTrigger className="w-[180px]"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Toutes les méthodes</SelectItem>
                  {(data?.methods || []).map((method) => (
                    <SelectItem key={method} value={method}>{paymentMethodLabel(method)}</SelectItem>
                  ))}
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
                  <TableHead>ID</TableHead>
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
                {loading ? (
                  Array.from({ length: 3 }).map((_, i) => (
                    <TableRow key={i}><TableCell colSpan={9}><Skeleton className="h-6 w-full" /></TableCell></TableRow>
                  ))
                ) : data?.results.length ? (
                  data.results.map((t) => (
                    <TableRow key={t.id}>
                      <TableCell className="font-mono text-xs">TRX-{t.id}</TableCell>
                      <TableCell className="text-sm">{formatDateTime(t.created_at)}</TableCell>
                      <TableCell className="font-medium">{t.order_number || "—"}</TableCell>
                      <TableCell>{t.buyer || "—"}</TableCell>
                      <TableCell>{t.seller}</TableCell>
                      <TableCell className="font-semibold">{formatFCFA(t.amount)}</TableCell>
                      <TableCell className="text-success">{formatFCFA(t.commission)}</TableCell>
                      <TableCell>{paymentMethodLabel(t.method)}</TableCell>
                      <TableCell>
                        <Badge variant="outline" className={transactionGroupClasses[t.status_group]} title={t.status_label}>
                          {transactionGroupLabels[t.status_group]}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={9} className="text-center text-muted-foreground py-8">Aucune transaction</TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
          {data && (
            <SimplePagination page={data.page} totalPages={data.total_pages} count={data.count} label="transaction(s)" onPageChange={setPage} />
          )}
        </CardContent>
      </Card>
    </div>
  );
}
