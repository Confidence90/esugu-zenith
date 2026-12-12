import { useEffect, useState } from "react";
import { Search, Calendar, Radio, CheckCircle, XCircle, Trash2, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import StatCard from "@/components/admin/StatCard";
import SimplePagination from "@/components/admin/SimplePagination";
import { useToast } from "@/hooks/use-toast";
import { adminPagesApi, type AdminEvent, type EventStatus, type EventsResponse } from "@/services/adminPagesApi";
import { formatDateTime } from "@/lib/adminFormat";

const statusClasses: Record<EventStatus, string> = {
  planned: "bg-primary/10 text-primary border-primary/20",
  live: "bg-destructive/10 text-destructive border-destructive/20",
  ended: "bg-muted text-muted-foreground border-border",
  cancelled: "bg-warning/10 text-warning border-warning/20",
};

export default function Events() {
  const [searchInput, setSearchInput] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [data, setData] = useState<EventsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [toDelete, setToDelete] = useState<AdminEvent | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const { toast } = useToast();

  useEffect(() => {
    const timer = setTimeout(() => { setSearchQuery(searchInput); setPage(1); }, 400);
    return () => clearTimeout(timer);
  }, [searchInput]);

  useEffect(() => {
    setLoading(true);
    adminPagesApi
      .getEvents({ search: searchQuery, status: statusFilter, page })
      .then(setData)
      .catch((error) => toast({ title: "Erreur", description: error.message, variant: "destructive" }))
      .finally(() => setLoading(false));
  }, [searchQuery, statusFilter, page, reloadKey, toast]);

  const confirmDelete = async () => {
    if (!toDelete) return;
    try {
      await adminPagesApi.deleteEvent(toDelete.id);
      toast({ title: "Événement supprimé", description: toDelete.title });
      setReloadKey((k) => k + 1);
    } catch (error) {
      toast({ title: "Erreur", description: error instanceof Error ? error.message : String(error), variant: "destructive" });
    } finally {
      setToDelete(null);
    }
  };

  const stats = data?.stats;

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      {/* En-tête */}
      <div>
        <h1 className="text-3xl font-bold text-foreground mb-2">Événements</h1>
        <p className="text-muted-foreground">Ventes en direct et événements organisés par les vendeurs</p>
      </div>

      {/* Statistiques */}
      <div className="grid gap-4 md:grid-cols-4">
        <StatCard title="Événements" value={stats?.total ?? 0} icon={Calendar} variant="default" />
        <StatCard title="Planifiés" value={stats?.planned ?? 0} icon={Calendar} variant="primary" />
        <StatCard title="En direct" value={stats?.live ?? 0} icon={Radio} variant="destructive" />
        <StatCard
          title="Terminés"
          value={stats?.ended ?? 0}
          subtitle={stats?.cancelled ? `${stats.cancelled} annulé(s)` : undefined}
          icon={CheckCircle}
          variant="success"
        />
      </div>

      {/* Liste */}
      <Card className="shadow-md">
        <CardHeader>
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <CardTitle>Liste des événements</CardTitle>
            <div className="flex gap-2">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="Titre, organisateur…"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  className="pl-9 w-[240px]"
                />
              </div>
              <Select value={statusFilter} onValueChange={(v) => { setStatusFilter(v); setPage(1); }}>
                <SelectTrigger className="w-[160px]"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tous les statuts</SelectItem>
                  <SelectItem value="planned">Planifiés</SelectItem>
                  <SelectItem value="live">En direct</SelectItem>
                  <SelectItem value="ended">Terminés</SelectItem>
                  <SelectItem value="cancelled">Annulés</SelectItem>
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
                  <TableHead>Événement</TableHead>
                  <TableHead>Organisateur</TableHead>
                  <TableHead>Début</TableHead>
                  <TableHead>Fin</TableHead>
                  <TableHead>Produits</TableHead>
                  <TableHead>Messages</TableHead>
                  <TableHead>Statut</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  Array.from({ length: 3 }).map((_, i) => (
                    <TableRow key={i}><TableCell colSpan={8}><Skeleton className="h-6 w-full" /></TableCell></TableRow>
                  ))
                ) : data?.results.length ? (
                  data.results.map((event) => (
                    <TableRow key={event.id}>
                      <TableCell className="font-medium">{event.title}</TableCell>
                      <TableCell>
                        <div>{event.organizer}</div>
                        <div className="text-xs text-muted-foreground">{event.organizer_email}</div>
                      </TableCell>
                      <TableCell className="text-sm">{formatDateTime(event.start_time)}</TableCell>
                      <TableCell className="text-sm">{formatDateTime(event.end_time)}</TableCell>
                      <TableCell>{event.listings_count}</TableCell>
                      <TableCell>{event.messages_count}</TableCell>
                      <TableCell>
                        <Badge variant="outline" className={statusClasses[event.status]}>{event.status_label}</Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-1">
                          {event.stream_url && (
                            <Button variant="ghost" size="icon" asChild title="Ouvrir le direct">
                              <a href={event.stream_url} target="_blank" rel="noreferrer"><ExternalLink className="h-4 w-4" /></a>
                            </Button>
                          )}
                          <Button
                            variant="ghost"
                            size="icon"
                            className="text-destructive"
                            title="Supprimer"
                            onClick={() => setToDelete(event)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={8} className="text-center text-muted-foreground py-8">Aucun événement</TableCell>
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

      <AlertDialog open={!!toDelete} onOpenChange={(open) => !open && setToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Supprimer cet événement ?</AlertDialogTitle>
            <AlertDialogDescription>
              « {toDelete?.title} » sera supprimé avec ses produits associés et son chat. Cette action est journalisée et définitive.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Annuler</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              <XCircle className="h-4 w-4 mr-1" /> Supprimer
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
