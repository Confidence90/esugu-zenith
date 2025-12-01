import { useState } from "react";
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

// Mock data
const mockUsers = [
  {
    id: 1,
    firstName: "Marie",
    lastName: "Dupont",
    username: "marie.d",
    email: "marie.dupont@email.com",
    phone: "+33612345678",
    location: "Paris, France",
    role: "buyer" as const,
    isActive: true,
    isVerified: true,
    createdAt: "2024-01-15",
    lastLogin: "2024-10-29",
  },
  {
    id: 2,
    firstName: "Jean",
    lastName: "Martin",
    username: "jean.m",
    email: "jean.martin@email.com",
    phone: "+33623456789",
    location: "Lyon, France",
    role: "seller" as const,
    isActive: true,
    isVerified: true,
    shopName: "TechStore",
    createdAt: "2024-02-20",
    lastLogin: "2024-10-30",
  },
  {
    id: 3,
    firstName: "Sophie",
    lastName: "Bernard",
    username: "sophie.b",
    email: "sophie.bernard@email.com",
    phone: "+33634567890",
    location: "Marseille, France",
    role: "buyer" as const,
    isActive: false,
    isVerified: true,
    createdAt: "2024-03-10",
    lastLogin: "2024-09-15",
  },
  {
    id: 4,
    firstName: "Pierre",
    lastName: "Dubois",
    username: "pierre.d",
    email: "pierre.dubois@email.com",
    phone: "+33645678901",
    location: "Toulouse, France",
    role: "seller" as const,
    isActive: true,
    isVerified: false,
    shopName: "ElectroShop",
    createdAt: "2024-04-05",
    lastLogin: "2024-10-28",
  },
];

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

export default function Users() {
  const [searchQuery, setSearchQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const { toast } = useToast();

  const filteredUsers = mockUsers.filter(user => {
    const matchesSearch = 
      user.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.firstName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.lastName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.phone.includes(searchQuery);
    
    const matchesRole = roleFilter === "all" || user.role === roleFilter;
    const matchesStatus = 
      statusFilter === "all" ||
      (statusFilter === "active" && user.isActive) ||
      (statusFilter === "inactive" && !user.isActive);

    return matchesSearch && matchesRole && matchesStatus;
  });

  const handleUserAction = (action: string, user: any) => {
    toast({
      title: "Action effectuée",
      description: `${action} pour ${user.email}`,
    });
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  };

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
      <div className="grid gap-6 md:grid-cols-4">
        <StatCard
          title="Utilisateurs actifs"
          value="12,458"
          icon={UserCheck}
          variant="success"
          trend={{ value: 12.5, isPositive: true }}
          subtitle="Sur 15,234 total"
        />
        <StatCard
          title="Vendeurs"
          value="432"
          icon={Shield}
          variant="primary"
          subtitle="28 en attente"
        />
        <StatCard
          title="Nouveaux aujourd'hui"
          value="45"
          icon={Calendar}
          variant="warning"
          subtitle="Inscriptions récentes"
        />
        <StatCard
          title="Acheteurs"
          value="12,026"
          icon={UserCheck}
          variant="default"
          subtitle="Clients actifs"
        />
      </div>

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

            <Button variant="outline" size="icon">
              <RefreshCw className="h-4 w-4" />
            </Button>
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
                {filteredUsers.map((user) => (
                  <TableRow key={user.id} className="hover:bg-muted/50">
                    <TableCell>
                      <div>
                        <p className="font-medium">
                          {user.firstName} {user.lastName}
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
                        className={roleColors[user.role]}
                      >
                        {roleLabels[user.role]}
                      </Badge>
                      {user.shopName && (
                        <p className="text-xs text-muted-foreground mt-1">
                          {user.shopName}
                        </p>
                      )}
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-col gap-1">
                        <Badge 
                          variant={user.isActive ? "default" : "secondary"}
                          className={user.isActive 
                            ? "bg-success-light text-success hover:bg-success-light border-success" 
                            : "bg-muted text-muted-foreground hover:bg-muted"
                          }
                        >
                          {user.isActive ? "Actif" : "Inactif"}
                        </Badge>
                        {!user.isVerified && (
                          <Badge variant="outline" className="bg-warning-light text-warning border-warning">
                            Non vérifié
                          </Badge>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="text-sm">
                        <p>{formatDate(user.createdAt)}</p>
                        <p className="text-muted-foreground">
                          Connexion: {formatDate(user.lastLogin)}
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
                          
                          {!user.isActive && (
                            <DropdownMenuItem 
                              onClick={() => handleUserAction('Activer', user)}
                              className="text-success"
                            >
                              <UserCheck className="h-4 w-4 mr-2" />
                              Activer
                            </DropdownMenuItem>
                          )}
                          
                          {user.isActive && (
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
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
