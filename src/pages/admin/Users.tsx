// src/components/admin/Users.tsx - VERSION COMPLÈTE
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom"; // AJOUTER CET IMPORT
import { 
  Search, 
  Filter, 
  Mail, 
  Phone, 
  MapPin, 
  Calendar,
  Shield,
  UserCheck,
  UserX,
  MoreHorizontal,
  RefreshCw,
  Download,
  Loader2
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";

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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useToast } from "@/hooks/use-toast";
import StatCard from "@/components/admin/StatCard";
import { usersApi } from "@/services/usersApi";
import type { User, UsersResponse, Stats } from "@/types/users";

const roleColors = {
  buyer: "bg-primary-light text-primary border-primary",
  seller: "bg-success-light text-success border-success",
  admin: "bg-destructive-light text-destructive border-destructive",
};

const roleLabels = {
  buyer: "Acheteur",
  seller: "Vendeur",
  admin: "Administrateur",
};

// Fonction pour obtenir des stats par défaut - AJOUTER CETTE FONCTION
function getDefaultStats(): Stats {
  return {
    total_users: 0,
    active_users: 0,
    sellers_count: 0,
    new_users_today: 0,
    role_distribution: {
      buyer: 0,
      seller: 0,
      admin: 0,
    },
  };
}

export default function Users() {
  const [users, setUsers] = useState<User[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const { toast } = useToast();
  const navigate = useNavigate(); // AJOUTER CE HOOK

  // Charger les utilisateurs et statistiques
  const loadUsers = async () => {
    try {
      setLoading(true);
      
      // Vérifier d'abord l'authentification
      const token = localStorage.getItem('access_token') || 
                    localStorage.getItem('admin_access_token');
      
      if (!token) {
        toast({
          title: "Session expirée",
          description: "Veuillez vous reconnecter",
          variant: "destructive",
        });
        navigate('/admin/login');
        return;
      }
      
      // Récupérer les données
      const [usersData, statsData] = await Promise.all([
        usersApi.getUsers().catch(err => {
          console.warn('Erreur récupération utilisateurs:', err);
          return { results: [], count: 0 };
        }),
        usersApi.getUserStats().catch(err => {
          console.warn('Erreur récupération stats:', err);
          return getDefaultStats();
        })
      ]);
      
      // Normalize users response shape safely (check for 'results' first, then 'data')
      if (usersData && 'results' in usersData) {
        setUsers(usersData.results || []);
      } else if (usersData && 'data' in usersData) {
        // cast to any for cases where UsersResponse has a `data` property
        setUsers((usersData as any).data || []);
      } else {
        setUsers([]);
      }

      setStats(statsData);
      
    } catch (error) {
      console.error('Erreur lors du chargement:', error);
      const errorMessage = error instanceof Error ? error.message : "Erreur inconnue";
      
      if (errorMessage.includes('Session') || errorMessage.includes('authentifié')) {
        toast({
          title: "Session expirée",
          description: "Veuillez vous reconnecter",
          variant: "destructive",
        });
        // Rediriger vers la page de login
        setTimeout(() => {
          localStorage.removeItem('access_token');
          localStorage.removeItem('admin_access_token');
          navigate('/admin/login');
        }, 2000);
      } else {
        toast({
          title: "Erreur",
          description: errorMessage,
          variant: "destructive",
        });
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  // Ajoutez cette fonction de débogage
  const debugFilter = () => {
    console.log('🔍 DEBUG Filtres:');
    console.log('- Role filter:', roleFilter);
    console.log('- Status filter:', statusFilter);
    console.log('- Search query:', searchQuery);
    console.log('- Nombre d\'utilisateurs:', users.length);
    
    // Afficher les rôles uniques
    const uniqueRoles = [...new Set(users.map(u => u.role))];
    console.log('- Rôles uniques:', uniqueRoles);
    
    // Tester un utilisateur spécifique
    if (users.length > 0) {
      console.log('- Premier utilisateur:', {
        role: users[0].role,
        is_active: users[0].is_active,
        email: users[0].email,
      });
    }
  };

  // Filtrer les utilisateurs - VERSION AVANCÉE
  const filteredUsers = users.filter(user => {
    // Log pour déboguer chaque utilisateur
    const debug = false; // Mettre à true pour activer le débogage
    
    // 1. Recherche
    const matchesSearch = searchQuery === "" || 
      (user.email && user.email.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (user.first_name && user.first_name.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (user.last_name && user.last_name.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (user.phone && user.phone.includes(searchQuery)) ||
      false;
    
    // 2. Filtre par rôle
    let matchesRole = true;
    if (roleFilter !== "all") {
      // Normaliser le rôle
      const normalizedUserRole = (user.role || '').toLowerCase().trim();
      const normalizedFilter = roleFilter.toLowerCase();
      
      // Mapper les alias de rôles
      const roleAliases: Record<string, string[]> = {
        'buyer': ['buyer', 'client', 'customer', 'acheteur'],
        'seller': ['seller', 'vendor', 'vendeur', 'merchant'],
        'admin': ['admin', 'administrator', 'administrateur', 'superuser']
      };
      
      if (roleAliases[normalizedFilter]) {
        matchesRole = roleAliases[normalizedFilter].includes(normalizedUserRole);
      } else {
        matchesRole = normalizedUserRole === normalizedFilter;
      }
      
      if (debug && !matchesRole) {
        console.log(`❌ Rôle non matché: ${normalizedUserRole} vs ${normalizedFilter}`);
      }
    }
    
    // 3. Filtre par statut
    let matchesStatus = true;
    if (statusFilter !== "all") {
      if (statusFilter === "active") {
        matchesStatus = user.is_active === true;
      } else if (statusFilter === "inactive") {
        matchesStatus = user.is_active === false;
      }
      
      if (debug && !matchesStatus) {
        console.log(`❌ Statut non matché: ${user.is_active} vs ${statusFilter}`);
      }
    }
    
    const result = matchesSearch && matchesRole && matchesStatus;
    
    if (debug && result) {
      console.log(`✅ Utilisateur ${user.email} passé les filtres`);
    }
    
    return result;
  });

  const handleUserAction = async (action: string, user: User) => {
    try {
      switch (action) {
        case 'Activer':
          await usersApi.updateUser(user.id, { is_active: true });
          toast({
            title: "Succès",
            description: `Utilisateur ${user.email} activé`,
          });
          break;
        case 'Désactiver':
          await usersApi.updateUser(user.id, { is_active: false });
          toast({
            title: "Succès",
            description: `Utilisateur ${user.email} désactivé`,
          });
          break;
        case 'Modifier le rôle':
          // Implémentez la logique de modification de rôle
          toast({
            title: "Info",
            description: `Fonctionnalité de modification de rôle à implémenter`,
          });
          break;
      }
      // Recharger les données
      await loadUsers();
    } catch (error) {
      toast({
        title: "Erreur",
        description: error instanceof Error ? error.message : "Erreur lors de l'action",
        variant: "destructive",
      });
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <span className="ml-2">Chargement des utilisateurs...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground mb-2">
            Gestion des utilisateurs
          </h1>
          <p className="text-muted-foreground">
            Administrez les comptes utilisateurs de la plateforme
          </p>
        </div>
        <Button variant="outline" className="gap-2">
          <Download className="w-4 h-4" />
          Exporter
        </Button>
      </div>

      {/* Stats */}
      {stats && (
        <div className="grid gap-6 md:grid-cols-4">
          <StatCard
            title="Utilisateurs totaux"
            value={stats.total_users?.toString() || "0"}
            icon={UserCheck}
            variant="default"
            subtitle={`${stats.active_users} actifs`}
          />
          <StatCard
            title="Vendeurs"
            value={stats.sellers_count?.toString() || "0"}
            icon={Shield}
            variant="primary"
            subtitle={`${stats.role_distribution?.seller || 0} enregistrés`}
          />
          <StatCard
            title="Nouveaux aujourd'hui"
            value={stats.new_users_today?.toString() || "0"}
            icon={Calendar}
            variant="warning"
            subtitle="Inscriptions récentes"
          />
          <StatCard
            title="Acheteurs"
            value={stats.role_distribution?.buyer?.toString() || "0"}
            icon={UserCheck}
            variant="success"
            subtitle="Clients actifs"
          />
        </div>
      )}

      {/* Users Table */}
      <Card className="shadow-md">
        <CardContent className="p-6">
          {/* Toolbar */}
          <div className="flex items-center gap-4 mb-6">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Rechercher par email, nom, téléphone..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            
            <Select value={roleFilter} onValueChange={setRoleFilter}>
              <SelectTrigger className="w-[150px]">
                <Filter className="h-4 w-4 mr-2" />
                <SelectValue placeholder="Tous les rôles" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tous les rôles</SelectItem>
                <SelectItem value="buyer">Acheteurs</SelectItem>
                <SelectItem value="seller">Vendeurs</SelectItem>
                <SelectItem value="admin">Administrateurs</SelectItem>
              </SelectContent>
            </Select>

            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[150px]">
                <SelectValue placeholder="Tous les statuts" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tous les statuts</SelectItem>
                <SelectItem value="active">Actifs</SelectItem>
                <SelectItem value="inactive">Inactifs</SelectItem>
              </SelectContent>
            </Select>

            <Button 
              variant="outline" 
              size="icon"
              onClick={loadUsers}
              disabled={loading}
            >
              <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            </Button>

            {/* AJOUTEZ CE BOUTON DE RÉINITIALISATION DES FILTRES */}
            <Button 
              variant="outline" 
              size="icon"
              onClick={() => {
                setSearchQuery("");
                setRoleFilter("all");
                setStatusFilter("all");
              }}
              title="Réinitialiser les filtres"
            >
              <Filter className="h-4 w-4 rotate-90" />
            </Button>

            {/* Bouton de débogage (optionnel) */}
            <Button 
              variant="ghost" 
              size="icon"
              onClick={debugFilter}
              title="Déboguer les filtres"
              className="text-xs"
            >
              🐛
            </Button>
          </div>

          {/* Affichage des compteurs */}
          <div className="mb-4 flex items-center gap-4 text-sm text-muted-foreground">
            <div>
              Total: <strong>{users.length}</strong> utilisateurs
            </div>
            <div>
              Filtrés: <strong>{filteredUsers.length}</strong> utilisateurs
            </div>
            {searchQuery && (
              <div className="text-blue-600">
                Recherche: "{searchQuery}"
              </div>
            )}
            {roleFilter !== "all" && (
              <div className="text-green-600">
                Rôle: {roleFilter === "buyer" ? "Acheteurs" : roleFilter === "seller" ? "Vendeurs" : "Administrateurs"}
              </div>
            )}
            {statusFilter !== "all" && (
              <div className="text-purple-600">
                Statut: {statusFilter === "active" ? "Actifs" : "Inactifs"}
              </div>
            )}
          </div>

          {/* Table */}
          <div className="rounded-lg border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Utilisateur</TableHead>
                  <TableHead>Contact</TableHead>
                  <TableHead>Rôle</TableHead>
                  <TableHead>Statut</TableHead>
                  <TableHead>Inscription</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredUsers.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                      {users.length === 0 ? "Aucun utilisateur trouvé" : "Aucun utilisateur ne correspond aux filtres"}
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredUsers.map((user) => (
                    <TableRow key={user.id} className="hover:bg-muted/50">
                      <TableCell>
                        <div>
                          <p className="font-medium">
                            {user.first_name} {user.last_name}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            @{user.username}
                          </p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <Mail className="h-3 w-3 text-muted-foreground" />
                            <p className="text-sm">{user.email}</p>
                          </div>
                          <div className="flex items-center gap-2">
                            <Phone className="h-3 w-3 text-muted-foreground" />
                            <p className="text-sm">{user.phone}</p>
                          </div>
                          <div className="flex items-center gap-2">
                            <MapPin className="h-3 w-3 text-muted-foreground" />
                            <p className="text-sm">{user.location}</p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge 
                          variant="outline" 
                          className={roleColors[user.role as keyof typeof roleColors] || "bg-gray-100 text-gray-700 border-gray-300"}
                        >
                          {roleLabels[user.role as keyof typeof roleLabels] || user.role}
                        </Badge>
                        {user.is_seller && (
                          <p className="text-xs text-muted-foreground mt-1">
                            Vendeur {user.is_seller_pending ? "(En attente)" : "(Actif)"}
                          </p>
                        )}
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-col gap-1">
                          <Badge 
                            variant={user.is_active ? "default" : "secondary"}
                            className={user.is_active 
                              ? "bg-success-light text-success hover:bg-success-light border-success" 
                              : "bg-muted text-muted-foreground hover:bg-muted"
                            }
                          >
                            {user.is_active ? "Actif" : "Inactif"}
                          </Badge>
                          {!user.is_verified && (
                            <Badge variant="outline" className="bg-warning-light text-warning border-warning">
                              Non vérifié
                            </Badge>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="text-sm">
                          <p>{user.created_at ? formatDate(user.created_at) : "N/A"}</p>
                          <p className="text-muted-foreground">
                            {user.last_login ? `Connexion: ${formatDate(user.last_login)}` : "Jamais connecté"}
                          </p>
                        </div>
                      </TableCell>
                      <TableCell className="text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuLabel>Actions</DropdownMenuLabel>
                            <DropdownMenuSeparator />
                            
                            {!user.is_active && (
                              <DropdownMenuItem 
                                onClick={() => handleUserAction('Activer', user)}
                                className="text-success"
                              >
                                <UserCheck className="h-4 w-4 mr-2" />
                                Activer
                              </DropdownMenuItem>
                            )}
                            
                            {user.is_active && (
                              <DropdownMenuItem 
                                onClick={() => handleUserAction('Désactiver', user)}
                                className="text-destructive"
                              >
                                <UserX className="h-4 w-4 mr-2" />
                                Désactiver
                              </DropdownMenuItem>
                            )}
                            
                            <DropdownMenuItem 
                              onClick={() => handleUserAction('Modifier le rôle', user)}
                            >
                              <Shield className="h-4 w-4 mr-2" />
                              Modifier le rôle
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Composant de débogage temporaire */}
      {process.env.NODE_ENV === 'development' && (
        <div className="fixed bottom-4 right-4 bg-gray-800 text-white p-4 rounded-lg shadow-lg z-50 max-w-xs">
          <h4 className="font-bold mb-2">Debug Filtres</h4>
          <div className="text-xs space-y-1">
            <div>Filtre rôle: <strong>{roleFilter}</strong></div>
            <div>Filtre statut: <strong>{statusFilter}</strong></div>
            <div>Recherche: <strong>{searchQuery}</strong></div>
            <div>Utilisateurs totaux: <strong>{users.length}</strong></div>
            <div>Utilisateurs filtrés: <strong>{filteredUsers.length}</strong></div>
            <button 
              onClick={debugFilter}
              className="mt-2 bg-blue-500 text-white px-2 py-1 text-xs rounded"
            >
              Afficher les logs
            </button>
          </div>
        </div>
      )}
    </div>
  );
}