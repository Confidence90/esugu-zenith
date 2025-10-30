import { useState } from "react";
import { Calendar, MapPin, Users, Trash2, Edit, Eye } from "lucide-react";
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
const eventsData = [
  { id: 1, title: "Vente Flash Tech", organizer: "TechStore", date: "2025-02-01", location: "Dakar, Sénégal", participants: 245, status: "upcoming" },
  { id: 2, title: "Salon de la Mode", organizer: "FashionHub", date: "2025-02-15", location: "Abidjan, Côte d'Ivoire", participants: 380, status: "upcoming" },
  { id: 3, title: "Expo Décoration", organizer: "HomeDecor", date: "2025-01-10", location: "Ouagadougou, Burkina Faso", participants: 156, status: "completed" },
  { id: 4, title: "Journée Gadgets", organizer: "GadgetWorld", date: "2025-03-01", location: "Lomé, Togo", participants: 89, status: "upcoming" },
  { id: 5, title: "Beauté & Bien-être", organizer: "BeautyShop", date: "2025-01-05", location: "Bamako, Mali", participants: 201, status: "completed" },
];

export default function Events() {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const filteredEvents = eventsData.filter(event =>
    (event.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
     event.organizer.toLowerCase().includes(searchQuery.toLowerCase())) &&
    (statusFilter === "all" ? true : event.status === statusFilter)
  );

  const handleDelete = (eventId: number) => {
    console.log(`Supprimer événement ${eventId}`);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      {/* En-tête */}
      <div>
        <h1 className="text-3xl font-bold text-foreground mb-2">Gestion des Événements</h1>
        <p className="text-muted-foreground">Administrez les événements créés sur la plateforme</p>
      </div>

      {/* Statistiques */}
      <div className="grid gap-4 md:grid-cols-4">
        <StatCard
          title="Événements totaux"
          value="45"
          icon={Calendar}
          trend={{ value: 8.2, isPositive: true }}
          variant="default"
        />
        <StatCard
          title="À venir"
          value="12"
          icon={Calendar}
          variant="default"
        />
        <StatCard
          title="Participants"
          value="3 247"
          icon={Users}
          variant="success"
        />
        <StatCard
          title="Terminés"
          value="33"
          icon={Calendar}
          variant="default"
        />
      </div>

      {/* Filtres et recherche */}
      <Card className="shadow-md">
        <CardHeader>
          <CardTitle>Liste des événements</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-4 mb-6">
            <Input
              placeholder="Rechercher un événement..."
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
                <SelectItem value="upcoming">À venir</SelectItem>
                <SelectItem value="completed">Terminés</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="rounded-lg border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Événement</TableHead>
                  <TableHead>Organisateur</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Lieu</TableHead>
                  <TableHead>Participants</TableHead>
                  <TableHead>Statut</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredEvents.map((event) => (
                  <TableRow key={event.id}>
                    <TableCell className="font-medium">{event.title}</TableCell>
                    <TableCell>{event.organizer}</TableCell>
                    <TableCell>{new Date(event.date).toLocaleDateString('fr-FR')}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1 text-sm text-muted-foreground">
                        <MapPin className="h-3 w-3" />
                        {event.location}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        <Users className="h-4 w-4 text-muted-foreground" />
                        {event.participants}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge 
                        variant="outline"
                        className={event.status === "upcoming" 
                          ? "bg-blue-100 text-blue-800" 
                          : "bg-gray-100 text-gray-800"
                        }
                      >
                        {event.status === "upcoming" ? "À venir" : "Terminé"}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button variant="ghost" size="icon">
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="icon">
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button 
                          variant="ghost" 
                          size="icon"
                          onClick={() => handleDelete(event.id)}
                        >
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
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
