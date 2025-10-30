import { useState } from "react";
import { Bell, Send, Users, CheckCircle, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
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
const notificationsData = [
  { id: 1, title: "Nouvelle promotion", message: "Profitez de -30% sur tous les produits Tech", target: "all", sent: "2025-01-15 10:00", status: "sent", recipients: 1250 },
  { id: 2, title: "Mise à jour importante", message: "Nouvelle version de l'app disponible", target: "buyers", sent: "2025-01-14 14:30", status: "sent", recipients: 980 },
  { id: 3, title: "Rappel KYC", message: "Complétez votre profil vendeur", target: "sellers", sent: "2025-01-13 09:00", status: "sent", recipients: 145 },
  { id: 4, title: "Maintenance prévue", message: "Maintenance le 20 janvier", target: "all", sent: null, status: "scheduled", recipients: 1250 },
];

export default function Notifications() {
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [target, setTarget] = useState("all");

  const handleSendNotification = () => {
    console.log("Envoi notification:", { title, message, target });
    setTitle("");
    setMessage("");
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      {/* En-tête */}
      <div>
        <h1 className="text-3xl font-bold text-foreground mb-2">Gestion des Notifications</h1>
        <p className="text-muted-foreground">Envoyez des notifications globales aux utilisateurs</p>
      </div>

      {/* Statistiques */}
      <div className="grid gap-4 md:grid-cols-4">
        <StatCard
          title="Notifications envoyées"
          value="342"
          icon={Bell}
          trend={{ value: 12.3, isPositive: true }}
          variant="default"
        />
        <StatCard
          title="Taux d'ouverture"
          value="68.5%"
          icon={CheckCircle}
          variant="success"
        />
        <StatCard
          title="Programmées"
          value="5"
          icon={Clock}
          variant="warning"
        />
        <StatCard
          title="Utilisateurs actifs"
          value="1 250"
          icon={Users}
          variant="default"
        />
      </div>

      {/* Formulaire d'envoi */}
      <Card className="shadow-md">
        <CardHeader>
          <CardTitle>Envoyer une notification</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <label className="text-sm font-medium mb-2 block">Titre</label>
            <Input
              placeholder="Ex: Nouvelle promotion"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>
          <div>
            <label className="text-sm font-medium mb-2 block">Message</label>
            <Textarea
              placeholder="Écrivez votre message..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              rows={4}
            />
          </div>
          <div>
            <label className="text-sm font-medium mb-2 block">Destinataires</label>
            <Select value={target} onValueChange={setTarget}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tous les utilisateurs</SelectItem>
                <SelectItem value="buyers">Acheteurs uniquement</SelectItem>
                <SelectItem value="sellers">Vendeurs uniquement</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <Button onClick={handleSendNotification} className="w-full gap-2">
            <Send className="h-4 w-4" />
            Envoyer la notification
          </Button>
        </CardContent>
      </Card>

      {/* Historique */}
      <Card className="shadow-md">
        <CardHeader>
          <CardTitle>Historique des notifications</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="rounded-lg border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Titre</TableHead>
                  <TableHead>Message</TableHead>
                  <TableHead>Cible</TableHead>
                  <TableHead>Date d'envoi</TableHead>
                  <TableHead>Destinataires</TableHead>
                  <TableHead>Statut</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {notificationsData.map((notif) => (
                  <TableRow key={notif.id}>
                    <TableCell className="font-medium">{notif.title}</TableCell>
                    <TableCell className="text-sm text-muted-foreground max-w-[200px] truncate">
                      {notif.message}
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline">
                        {notif.target === "all" ? "Tous" :
                         notif.target === "buyers" ? "Acheteurs" : "Vendeurs"}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-sm">
                      {notif.sent || "-"}
                    </TableCell>
                    <TableCell>{notif.recipients}</TableCell>
                    <TableCell>
                      <Badge 
                        variant="outline"
                        className={notif.status === "sent" 
                          ? "bg-green-100 text-green-800" 
                          : "bg-yellow-100 text-yellow-800"
                        }
                      >
                        {notif.status === "sent" ? "Envoyée" : "Programmée"}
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
