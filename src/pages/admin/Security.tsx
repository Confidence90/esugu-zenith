import { useState } from "react";
import { Shield, AlertTriangle, Lock, Eye, Ban, CheckCircle } from "lucide-react";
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
const securityLogsData = [
  { id: 1, type: "login_failed", user: "jean.dupont@email.com", ip: "197.45.12.34", timestamp: "2025-01-15 14:30", severity: "medium", details: "3 tentatives échouées" },
  { id: 2, type: "suspicious_activity", user: "marie.martin@email.com", ip: "102.156.78.90", timestamp: "2025-01-15 12:15", severity: "high", details: "Connexion depuis nouveau pays" },
  { id: 3, type: "account_locked", user: "pierre.durand@email.com", ip: "41.202.45.67", timestamp: "2025-01-14 18:45", severity: "high", details: "5 tentatives échouées - compte bloqué" },
  { id: 4, type: "password_reset", user: "sophie.bernard@email.com", ip: "154.123.89.12", timestamp: "2025-01-14 10:20", severity: "low", details: "Réinitialisation réussie" },
  { id: 5, type: "unauthorized_access", user: "luc.moreau@email.com", ip: "196.78.45.23", timestamp: "2025-01-13 16:00", severity: "critical", details: "Tentative d'accès admin" },
];

const severityConfig = {
  low: { label: "Faible", color: "bg-blue-100 text-blue-800" },
  medium: { label: "Moyen", color: "bg-yellow-100 text-yellow-800" },
  high: { label: "Élevé", color: "bg-orange-100 text-orange-800" },
  critical: { label: "Critique", color: "bg-red-100 text-red-800" },
};

export default function Security() {
  const [severityFilter, setSeverityFilter] = useState("all");

  const filteredLogs = securityLogsData.filter(log =>
    severityFilter === "all" ? true : log.severity === severityFilter
  );

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      {/* En-tête */}
      <div>
        <h1 className="text-3xl font-bold text-foreground mb-2">Sécurité & Surveillance</h1>
        <p className="text-muted-foreground">Moniteur des activités suspectes et logs de sécurité</p>
      </div>

      {/* Statistiques */}
      <div className="grid gap-4 md:grid-cols-4">
        <StatCard
          title="Incidents résolus"
          value="156"
          icon={CheckCircle}
          variant="success"
        />
        <StatCard
          title="Alertes actives"
          value="7"
          icon={AlertTriangle}
          variant="warning"
        />
        <StatCard
          title="Comptes bloqués"
          value="12"
          icon={Ban}
          variant="destructive"
        />
        <StatCard
          title="Connexions suspectes"
          value="23"
          icon={Eye}
          variant="warning"
        />
      </div>

      {/* Journal de sécurité */}
      <Card className="shadow-md">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Journal de sécurité</CardTitle>
            <Select value={severityFilter} onValueChange={setSeverityFilter}>
              <SelectTrigger className="w-[180px]">
                <SelectValue />
              </SelectTrigger>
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
                  <TableHead>Utilisateur</TableHead>
                  <TableHead>Adresse IP</TableHead>
                  <TableHead>Date/Heure</TableHead>
                  <TableHead>Détails</TableHead>
                  <TableHead>Sévérité</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredLogs.map((log) => (
                  <TableRow key={log.id}>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        {log.type === "login_failed" && <Lock className="h-4 w-4 text-yellow-600" />}
                        {log.type === "suspicious_activity" && <AlertTriangle className="h-4 w-4 text-orange-600" />}
                        {log.type === "account_locked" && <Ban className="h-4 w-4 text-red-600" />}
                        {log.type === "password_reset" && <Shield className="h-4 w-4 text-blue-600" />}
                        {log.type === "unauthorized_access" && <AlertTriangle className="h-4 w-4 text-red-600" />}
                        <span className="text-sm">
                          {log.type === "login_failed" ? "Échec connexion" :
                           log.type === "suspicious_activity" ? "Activité suspecte" :
                           log.type === "account_locked" ? "Compte bloqué" :
                           log.type === "password_reset" ? "Réinit. mot de passe" :
                           "Accès non autorisé"}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell className="font-medium text-sm">{log.user}</TableCell>
                    <TableCell className="text-sm text-muted-foreground">{log.ip}</TableCell>
                    <TableCell className="text-sm">{log.timestamp}</TableCell>
                    <TableCell className="text-sm text-muted-foreground">{log.details}</TableCell>
                    <TableCell>
                      <Badge 
                        variant="outline"
                        className={severityConfig[log.severity as keyof typeof severityConfig].color}
                      >
                        {severityConfig[log.severity as keyof typeof severityConfig].label}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button variant="ghost" size="sm">
                        <Eye className="h-4 w-4" />
                      </Button>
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
