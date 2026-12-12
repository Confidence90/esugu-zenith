import { useEffect, useState } from "react";
import { Search, MessageSquare, Ban, CheckCircle, Activity } from "lucide-react";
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
import { adminPagesApi, type AdminDiscussion, type DiscussionsResponse } from "@/services/adminPagesApi";
import { formatDateTime } from "@/lib/adminFormat";

const participantsLabel = (discussion: AdminDiscussion) =>
  discussion.participants.map((p) => p.name).join(" ↔ ") || "—";

export default function Moderation() {
  const [searchInput, setSearchInput] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [data, setData] = useState<DiscussionsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<number | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const { toast } = useToast();

  useEffect(() => {
    const timer = setTimeout(() => { setSearchQuery(searchInput); setPage(1); }, 400);
    return () => clearTimeout(timer);
  }, [searchInput]);

  useEffect(() => {
    setLoading(true);
    adminPagesApi
      .getDiscussions({ search: searchQuery, status: statusFilter, page })
      .then(setData)
      .catch((error) => toast({ title: "Erreur", description: error.message, variant: "destructive" }))
      .finally(() => setLoading(false));
  }, [searchQuery, statusFilter, page, reloadKey, toast]);

  const setActive = async (discussion: AdminDiscussion, isActive: boolean) => {
    setUpdatingId(discussion.id);
    try {
      await adminPagesApi.setDiscussionActive(discussion.id, isActive);
      toast({
        title: isActive ? "Discussion réactivée" : "Discussion bloquée",
        description: participantsLabel(discussion),
      });
      setReloadKey((k) => k + 1);
    } catch (error) {
      toast({ title: "Erreur", description: error instanceof Error ? error.message : String(error), variant: "destructive" });
    } finally {
      setUpdatingId(null);
    }
  };

  const stats = data?.stats;

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      {/* En-tête */}
      <div>
        <h1 className="text-3xl font-bold text-foreground mb-2">Modération</h1>
        <p className="text-muted-foreground">Surveillez les discussions entre utilisateurs et bloquez les abus</p>
      </div>

      {/* Statistiques */}
      <div className="grid gap-4 md:grid-cols-4">
        <StatCard title="Discussions" value={stats?.total ?? 0} icon={MessageSquare} variant="default" />
        <StatCard title="Actives" value={stats?.active ?? 0} icon={CheckCircle} variant="success" />
        <StatCard title="Bloquées" value={stats?.blocked ?? 0} icon={Ban} variant="destructive" />
        <StatCard title="Messages (7 jours)" value={stats?.messages_last_7_days ?? 0} icon={Activity} variant="default" />
      </div>

      {/* Liste */}
      <Card className="shadow-md">
        <CardHeader>
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <CardTitle>Liste des discussions</CardTitle>
            <div className="flex gap-2">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="Sujet, e-mail, message…"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  className="pl-9 w-[260px]"
                />
              </div>
              <Select value={statusFilter} onValueChange={(v) => { setStatusFilter(v); setPage(1); }}>
                <SelectTrigger className="w-[160px]"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tous les statuts</SelectItem>
                  <SelectItem value="active">Actives</SelectItem>
                  <SelectItem value="blocked">Bloquées</SelectItem>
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
                  <TableHead>Participants</TableHead>
                  <TableHead>Sujet</TableHead>
                  <TableHead>Dernier message</TableHead>
                  <TableHead>Messages</TableHead>
                  <TableHead>Activité</TableHead>
                  <TableHead>Statut</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  Array.from({ length: 3 }).map((_, i) => (
                    <TableRow key={i}><TableCell colSpan={7}><Skeleton className="h-6 w-full" /></TableCell></TableRow>
                  ))
                ) : data?.results.length ? (
                  data.results.map((discussion) => (
                    <TableRow key={discussion.id}>
                      <TableCell className="font-medium">{participantsLabel(discussion)}</TableCell>
                      <TableCell>{discussion.title || "—"}</TableCell>
                      <TableCell className="max-w-xs truncate text-muted-foreground" title={discussion.last_message}>
                        {discussion.last_message || "—"}
                      </TableCell>
                      <TableCell>{discussion.message_count}</TableCell>
                      <TableCell className="text-sm">{formatDateTime(discussion.last_message_at || discussion.updated_at)}</TableCell>
                      <TableCell>
                        {discussion.is_active ? (
                          <Badge variant="outline" className="bg-success/10 text-success border-success/20">Active</Badge>
                        ) : (
                          <Badge variant="outline" className="bg-destructive/10 text-destructive border-destructive/20">Bloquée</Badge>
                        )}
                      </TableCell>
                      <TableCell className="text-right">
                        {discussion.is_active ? (
                          <Button
                            variant="outline"
                            size="sm"
                            className="text-destructive"
                            disabled={updatingId === discussion.id}
                            onClick={() => setActive(discussion, false)}
                          >
                            <Ban className="h-4 w-4 mr-1" /> Bloquer
                          </Button>
                        ) : (
                          <Button
                            variant="outline"
                            size="sm"
                            disabled={updatingId === discussion.id}
                            onClick={() => setActive(discussion, true)}
                          >
                            <CheckCircle className="h-4 w-4 mr-1" /> Réactiver
                          </Button>
                        )}
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center text-muted-foreground py-8">Aucune discussion</TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
          {data && (
            <SimplePagination page={data.page} totalPages={data.total_pages} count={data.count} label="discussion(s)" onPageChange={setPage} />
          )}
        </CardContent>
      </Card>
    </div>
  );
}
