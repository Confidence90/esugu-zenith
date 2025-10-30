import { useState } from "react";
import { MessageSquare, AlertTriangle, CheckCircle, XCircle, Flag } from "lucide-react";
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
const discussionsData = [
  { id: 1, participants: "Jean Dupont ↔ TechStore", product: "iPhone 13 Pro", message: "Dernière réduction possible?", status: "active", reports: 0, date: "2025-01-15 14:30" },
  { id: 2, participants: "Marie Martin ↔ FashionHub", product: "Robe d'été", message: "Disponible en rouge?", status: "active", reports: 0, date: "2025-01-15 12:15" },
  { id: 3, participants: "Pierre Durand ↔ HomeDecor", product: "Table basse", message: "Livraison possible à...", status: "reported", reports: 2, date: "2025-01-14 18:45" },
  { id: 4, participants: "Sophie Bernard ↔ GadgetWorld", product: "Écouteurs Bluetooth", message: "Garantie incluse?", status: "active", reports: 0, date: "2025-01-14 10:20" },
  { id: 5, participants: "Luc Moreau ↔ BeautyShop", product: "Crème hydratante", message: "Contenu inapproprié signalé", status: "blocked", reports: 5, date: "2025-01-13 16:00" },
];

export default function Moderation() {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const filteredDiscussions = discussionsData.filter(discussion =>
    (discussion.participants.toLowerCase().includes(searchQuery.toLowerCase()) ||
     discussion.product.toLowerCase().includes(searchQuery.toLowerCase())) &&
    (statusFilter === "all" ? true : discussion.status === statusFilter)
  );

  const handleAction = (action: string, discussionId: number) => {
    console.log(`Action ${action} sur discussion ${discussionId}`);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      {/* En-tête */}
      <div>
        <h1 className="text-3xl font-bold text-foreground mb-2">Modération des Discussions</h1>
        <p className="text-muted-foreground">Surveillez et modérez les conversations entre utilisateurs</p>
      </div>

      {/* Statistiques */}
      <div className="grid gap-4 md:grid-cols-4">
        <StatCard
          title="Discussions actives"
          value="847"
          icon={MessageSquare}
          trend={{ value: 15.3, isPositive: true }}
          variant="default"
        />
        <StatCard
          title="Signalements"
          value="12"
          icon={Flag}
          variant="warning"
        />
        <StatCard
          title="Bloquées"
          value="3"
          icon={XCircle}
          variant="destructive"
        />
        <StatCard
          title="Approuvées"
          value="832"
          icon={CheckCircle}
          variant="success"
        />
      </div>

      {/* Filtres et recherche */}
      <Card className="shadow-md">
        <CardHeader>
          <CardTitle>Liste des discussions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-4 mb-6">
            <Input
              placeholder="Rechercher une discussion..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="flex-1"
            />
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[180px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tous les statuts</SelectItem>
                <SelectItem value="active">Actives</SelectItem>
                <SelectItem value="reported">Signalées</SelectItem>
                <SelectItem value="blocked">Bloquées</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="rounded-lg border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Participants</TableHead>
                  <TableHead>Produit</TableHead>
                  <TableHead>Dernier message</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Signalements</TableHead>
                  <TableHead>Statut</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredDiscussions.map((discussion) => (
                  <TableRow key={discussion.id}>
                    <TableCell className="font-medium">{discussion.participants}</TableCell>
                    <TableCell className="text-sm">{discussion.product}</TableCell>
                    <TableCell className="text-sm text-muted-foreground max-w-[200px] truncate">
                      {discussion.message}
                    </TableCell>
                    <TableCell className="text-sm">{discussion.date}</TableCell>
                    <TableCell>
                      {discussion.reports > 0 ? (
                        <Badge variant="destructive" className="gap-1">
                          <AlertTriangle className="h-3 w-3" />
                          {discussion.reports}
                        </Badge>
                      ) : (
                        <span className="text-muted-foreground">-</span>
                      )}
                    </TableCell>
                    <TableCell>
                      <Badge 
                        variant="outline"
                        className={
                          discussion.status === "active" ? "bg-green-100 text-green-800" :
                          discussion.status === "reported" ? "bg-yellow-100 text-yellow-800" :
                          "bg-red-100 text-red-800"
                        }
                      >
                        {discussion.status === "active" ? "Active" :
                         discussion.status === "reported" ? "Signalée" : "Bloquée"}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        {discussion.status !== "blocked" && (
                          <Button 
                            variant="ghost" 
                            size="sm"
                            onClick={() => handleAction("block", discussion.id)}
                          >
                            <XCircle className="h-4 w-4 text-destructive" />
                          </Button>
                        )}
                        {discussion.status === "blocked" && (
                          <Button 
                            variant="ghost" 
                            size="sm"
                            onClick={() => handleAction("unblock", discussion.id)}
                          >
                            <CheckCircle className="h-4 w-4 text-success" />
                          </Button>
                        )}
                      </div>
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
