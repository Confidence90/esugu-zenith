import type { NavigateFunction } from 'react-router-dom';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Filter, Mail, MapPin, MoreHorizontal, Phone, RefreshCw, Search, UserCheck, UserX } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import type { User } from '@/types/users';

interface UsersTabContentProps {
  filteredUsers: User[];
  formatDate: (dateString: string) => string;
  handleAdminAction: (action: string, specificUserIds?: number[]) => Promise<void>;
  handleSelectAll: (checked: boolean) => void;
  handleSelectUser: (userId: number, checked: boolean) => void;
  loadUsers: () => Promise<void>;
  loading: boolean;
  navigate: NavigateFunction;
  roleColors: { buyer: string; seller: string; admin: string; };
  roleFilter: string;
  roleLabels: { buyer: string; seller: string; admin: string; };
  searchQuery: string;
  selectedUsers: Set<number>;
  setRoleFilter: React.Dispatch<React.SetStateAction<string>>;
  setSearchQuery: React.Dispatch<React.SetStateAction<string>>;
  setSelectedUsers: React.Dispatch<React.SetStateAction<Set<number>>>;
  setStatusFilter: React.Dispatch<React.SetStateAction<string>>;
  statusFilter: string;
  users: User[];
}

export default function UsersTabContent({ filteredUsers, formatDate, handleAdminAction, handleSelectAll, handleSelectUser, loadUsers, loading, navigate, roleColors, roleFilter, roleLabels, searchQuery, selectedUsers, setRoleFilter, setSearchQuery, setSelectedUsers, setStatusFilter, statusFilter, users }: UsersTabContentProps) {
  return (
    <>
      {/* Toolbar pour tous les utilisateurs */}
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
          <SelectTrigger className="w-[180px]">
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
          <SelectTrigger className="w-[180px]">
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
    
        <Button 
          variant="outline" 
          size="icon"
          onClick={() => {
            setSearchQuery("");
            setRoleFilter("all");
            setStatusFilter("all");
            setSelectedUsers(new Set());
          }}
          title="Réinitialiser les filtres"
        >
          <Filter className="h-4 w-4 rotate-90" />
        </Button>
      </div>
    
      {/* Affichage des compteurs */}
      <div className="mb-4 flex flex-wrap items-center gap-3 text-sm">
        <div className="px-3 py-1 bg-gray-100 rounded-full">
          Total: <strong>{users.length}</strong> utilisateurs
        </div>
        <div className={`px-3 py-1 rounded-full ${filteredUsers.length > 0 ? 'bg-blue-100 text-blue-800' : 'bg-gray-100'}`}>
          Filtrés: <strong>{filteredUsers.length}</strong> utilisateurs
        </div>
        {selectedUsers.size > 0 && (
          <div className="px-3 py-1 bg-amber-100 text-amber-800 rounded-full">
            ✅ Sélectionnés: <strong>{selectedUsers.size}</strong>
          </div>
        )}
        {searchQuery && (
          <div className="px-3 py-1 bg-blue-50 text-blue-700 rounded-full">
            🔍 "{searchQuery}"
          </div>
        )}
        {roleFilter !== "all" && (
          <div className="px-3 py-1 bg-green-50 text-green-700 rounded-full">
            👤 {roleLabels[roleFilter as keyof typeof roleLabels] || roleFilter}
          </div>
        )}
        {statusFilter !== "all" && (
          <div className="px-3 py-1 bg-purple-50 text-purple-700 rounded-full">
            {statusFilter === "active" ? "✅ Actifs" : "❌ Inactifs"}
          </div>
        )}
      </div>
    
      {/* Table des utilisateurs */}
      <div className="rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-12">
                <div className="flex items-center">
                  <input
                    type="checkbox"
                    className="h-4 w-4 rounded border-gray-300"
                    checked={filteredUsers.length > 0 && selectedUsers.size === filteredUsers.length}
                    onChange={(e) => handleSelectAll(e.target.checked)}
                  />
                </div>
              </TableHead>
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
                <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                  {users.length === 0 ? (
                    <div className="py-8">
                      <div className="text-4xl mb-4">👥</div>
                      <h3 className="text-lg font-semibold mb-2">Aucun utilisateur</h3>
                      <p>Aucun utilisateur n'est inscrit sur la plateforme.</p>
                    </div>
                  ) : (
                    <div className="py-8">
                      <div className="text-4xl mb-4">🔍</div>
                      <h3 className="text-lg font-semibold mb-2">Aucun résultat</h3>
                      <p>Aucun utilisateur ne correspond aux critères de recherche.</p>
                      <Button 
                        variant="outline" 
                        className="mt-4"
                        onClick={() => {
                          setSearchQuery("");
                          setRoleFilter("all");
                          setStatusFilter("all");
                          setSelectedUsers(new Set());
                        }}
                      >
                        Réinitialiser les filtres
                      </Button>
                    </div>
                  )}
                </TableCell>
              </TableRow>
            ) : (
              filteredUsers.map((user) => (
                <TableRow key={user.id} className="hover:bg-muted/50">
                  <TableCell>
                    <div className="flex items-center">
                      <input
                        type="checkbox"
                        className="h-4 w-4 rounded border-gray-300"
                        checked={selectedUsers.has(user.id)}
                        onChange={(e) => handleSelectUser(user.id, e.target.checked)}
                      />
                    </div>
                  </TableCell>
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
                      {user.phone && (
                        <div className="flex items-center gap-2">
                          <Phone className="h-3 w-3 text-muted-foreground" />
                          <p className="text-sm">{user.phone}</p>
                        </div>
                      )}
                      {user.location && (
                        <div className="flex items-center gap-2">
                          <MapPin className="h-3 w-3 text-muted-foreground" />
                          <p className="text-sm">{user.location}</p>
                        </div>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge 
                      variant="outline" 
                      className={`${roleColors[user.role as keyof typeof roleColors] || "bg-gray-100 text-gray-700 border-gray-300"} font-medium`}
                    >
                      {roleLabels[user.role as keyof typeof roleLabels] || user.role}
                    </Badge>
                    {user.is_seller && (
                      <p className="text-xs text-muted-foreground mt-1">
                        {user.is_seller_pending ? "⏳ En attente" : "✅ Actif"}
                      </p>
                    )}
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-col gap-1">
                      <Badge 
                        variant={user.is_active ? "default" : "secondary"}
                        className={`${user.is_active 
                          ? "bg-green-100 text-green-800 hover:bg-green-100 border-green-200" 
                          : "bg-gray-100 text-gray-600 hover:bg-gray-100 border-gray-200"} font-medium`}
                      >
                        {user.is_active ? "✅ Actif" : "❌ Inactif"}
                      </Badge>
                      {!user.is_verified && (
                        <Badge variant="outline" className="bg-yellow-100 text-yellow-800 border-yellow-200">
                          ⚠️ Non vérifié
                        </Badge>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="text-sm">
                      <p className="font-medium">{user.created_at ? formatDate(user.created_at) : "N/A"}</p>
                      {user.last_login && (
                        <p className="text-muted-foreground">
                          Connexion: {formatDate(user.last_login)}
                        </p>
                      )}
                    </div>
                  </TableCell>
                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="w-56">
                        <DropdownMenuLabel>Actions pour {user.email}</DropdownMenuLabel>
                        <DropdownMenuSeparator />
                        
                        {!user.is_active ? (
                          <DropdownMenuItem 
                            onClick={() => handleAdminAction('activer_utilisateurs', [user.id])}
                            className="text-green-600"
                          >
                            <UserCheck className="h-4 w-4 mr-2" />
                            ✅ Activer le compte
                          </DropdownMenuItem>
                        ) : (
                          <DropdownMenuItem 
                            onClick={() => handleAdminAction('desactiver_utilisateurs', [user.id])}
                            className="text-red-600"
                          >
                            <UserX className="h-4 w-4 mr-2" />
                            🚫 Désactiver le compte
                          </DropdownMenuItem>
                        )}
                        
                        <DropdownMenuItem 
                          onClick={() => handleAdminAction('reinitialiser_mot_de_passe', [user.id])}
                        >
                          <RefreshCw className="h-4 w-4 mr-2" />
                          🔁 Réinitialiser le mot de passe
                        </DropdownMenuItem>
                        
                        <DropdownMenuItem 
                          onClick={() => handleAdminAction('demander_reinitialisation', [user.id])}
                        >
                          <Mail className="h-4 w-4 mr-2" />
                          🔐 Envoyer code par email
                        </DropdownMenuItem>
                        
                        <DropdownMenuSeparator />
                        
                        <DropdownMenuItem 
                          onClick={() => navigate(`/admin/users/${user.id}/edit`)}
                        >
                          ✏️ Modifier le profil
                        </DropdownMenuItem>
                        
                        <DropdownMenuSeparator />
                        
                        <DropdownMenuItem 
                          onClick={() => setSelectedUsers(new Set([user.id]))}
                        >
                          📝 Sélectionner pour actions groupées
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
    </>
  );
}
