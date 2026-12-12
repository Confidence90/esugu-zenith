import { useEffect, useState } from "react";
import { Shield, AlertTriangle, Lock, UserX, ClipboardList } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import StatCard from "@/components/admin/StatCard";
import SimplePagination from "@/components/admin/SimplePagination";
import { useToast } from "@/hooks/use-toast";
import { adminPagesApi, type SecurityResponse, type Severity } from "@/services/adminPagesApi";
import { formatDateTime } from "@/lib/adminFormat";

const severityConfig: Record<Severity, { label: string; color: string }> = {
  low: { label: "Faible", color: "bg-blue-100 text-blue-800 border-blue-200" },
  medium: { label: "Moyen", color: "bg-yellow-100 text-yellow-800 border-yellow-200" },
  high: { label: "Élevé", color: "bg-orange-100 text-orange-800 border-orange-200" },
  critical: { label: "Critique", color: "bg-red-100 text-red-800 border-red-200" },
};

export default function Security() {
  const [severityFilter, setSeverityFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [data, setData] = useState<SecurityResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    setLoading(true);
    adminPagesApi
      .getSecurity({ severity: severityFilter, page })
      .then(setData)
      .catch((error) => toast({ title: "Erreur", description: error.message, variant: "destructive" }))
      .finally(() => setLoading(false));
  }, [severityFilter, page, toast]);

  const stats = data?.stats;

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      {/* En-tête */}
      <div>
        <h1 className="text-3xl font-bold text-foreground mb-2">Sécurité & Surveillance</h1>
        <p className="text-muted-foreground">Échecs de connexion et actions des administrateurs</p>
      </div>

      {/* Statistiques */}
      <div className="grid gap-4 md:grid-cols-4">
        <StatCard title="Échecs de connexion (24 h)" value={stats?.failed_logins_24h ?? 0} icon={Lock} variant="warning" />
        <StatCard title="Alertes élevées (7 j)" value={stats?.high_severity_7d ?? 0} icon={AlertTriangle} variant="destructive" />
        <StatCard title="Comptes désactivés" value={stats?.inactive_accounts ?? 0} icon={UserX} variant="default" />
        <StatCard title="Actions admin (7 j)" value={stats?.admin_actions_7d ?? 0} icon={ClipboardList} variant="primary" />
      </div>

      {/* Journal de sécurité */}
      <Card className="shadow-md">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Journal de sécurité</CardTitle>
            <Select value={severityFilter} onValueChange={(v) => { setSeverityFilter(v); setPage(1); }}>
              <SelectTrigger className="w-[180px]"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tous les niveaux</SelectItem>
                <SelectItem value="low">Faible</SelectItem>
                <SelectItem value="medium">Moyen</SelectItem>
                <SelectItem value="high">Élevé</SelectItem>
                <SelectItem value="critical">Critique</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent>
          <div className="rounded-lg border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Type</TableHead>
                  <TableHead>Compte visé</TableHead>
                  <TableHead>Adresse IP</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Gravité</TableHead>
                  <TableHead>Détails</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  Array.from({ length: 3 }).map((_, i) => (
                    <TableRow key={i}><TableCell colSpan={6}><Skeleton className="h-6 w-full" /></TableCell></TableRow>
                  ))
                ) : data?.results.length ? (
                  data.results.map((log) => (
                    <TableRow key={log.id}>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          {log.severity === "high" || log.severity === "critical"
                            ? <AlertTriangle className="h-4 w-4 text-orange-600" />
                            : <Lock className="h-4 w-4 text-yellow-600" />}
                          <span className="text-sm">{log.type_label}</span>
                        </div>
                      </TableCell>
                      <TableCell className="font-medium">{log.email || "—"}</TableCell>
                      <TableCell className="font-mono text-sm">{log.ip_address || "—"}</TableCell>
                      <TableCell className="text-sm">{formatDateTime(log.created_at)}</TableCell>
                      <TableCell>
                        <Badge variant="outline" className={severityConfig[log.severity].color}>
                          {severityConfig[log.severity].label}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">{log.details}</TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center text-muted-foreground py-8">
                      <Shield className="h-5 w-5 inline mr-2" />Aucun événement de sécurité
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
          {data && (
            <SimplePagination page={data.page} totalPages={data.total_pages} count={data.count} label="événement(s)" onPageChange={setPage} />
          )}
        </CardContent>
      </Card>

      {/* Actions des administrateurs */}
      <Card className="shadow-md">
        <CardHeader>
          <CardTitle>Dernières actions des administrateurs</CardTitle>
        </CardHeader>
        <CardContent>
          {data?.admin_logs.length ? (
            <ul className="divide-y">
              {data.admin_logs.map((log) => (
                <li key={log.id} className="flex items-start justify-between gap-4 py-3">
                  <div>
                    <p className="font-medium">{log.action}</p>
                    <p className="text-sm text-muted-foreground">{log.details}</p>
                  </div>
                  <div className="text-right text-sm text-muted-foreground whitespace-nowrap">
                    <div>{log.admin}</div>
                    <div>{formatDateTime(log.created_at)}</div>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-center text-muted-foreground py-6">Aucune action enregistrée</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
