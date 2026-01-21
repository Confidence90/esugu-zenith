// src/components/admin/Users.tsx - VERSION COMPLÈTE CORRIGÉE
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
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
  Loader2,
  AlertCircle,
  Store,
  CheckCircle,
  XCircle,
  Package,
  DollarSign,
  Star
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
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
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

const vendorStatusColors = {
  pending: "bg-yellow-100 text-yellow-800 border-yellow-200",
  approved: "bg-green-100 text-green-800 border-green-200",
  rejected: "bg-red-100 text-red-800 border-red-200",
};

const vendorStatusLabels = {
  pending: "⏳ En attente",
  approved: "✅ Approuvé",
  rejected: "❌ Rejeté",
};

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

// 🔥 FONCTION DE NORMALISATION AMÉLIORÉE
function normalizeUserData(userData: any): User {
  console.log('🔍 Normalisation des données utilisateur:', userData);
  
  // Extraction du rôle avec priorité
  let role = 'buyer';
  
  if (userData.role && typeof userData.role === 'string') {
    role = userData.role.toLowerCase();
  } else if (userData.is_seller === true) {
    role = 'seller';
  } else if (userData.is_staff === true || userData.is_superuser === true) {
    role = 'admin';
  }
  
  console.log(`🎭 Rôle déterminé: ${role} pour ${userData.email}`);
   let vendor_profile = null;
  if (userData.vendor_profile) {
    vendor_profile = {
      id: userData.vendor_profile.id || 0,
      shop_name: userData.vendor_profile.shop_name || '',
      contact_name: userData.vendor_profile.contact_name || '',
      contact_email: userData.vendor_profile.contact_email || userData.email,
      contact_phone: userData.vendor_profile.contact_phone || userData.phone || '',
      description: userData.vendor_profile.description || '',
      address: userData.vendor_profile.address || '',
      business_license: userData.vendor_profile.business_license || '',
      tax_id: userData.vendor_profile.tax_id || '',
      account_type: userData.vendor_profile.account_type || 'individual',
      is_completed: userData.vendor_profile.is_completed || false,
      status: userData.vendor_profile.status || 'pending',
      verification_status: userData.vendor_profile.verification_status || 'pending',
      verification_notes: userData.vendor_profile.verification_notes || '',
      verified_at: userData.vendor_profile.verified_at || '',
      created_at: userData.vendor_profile.created_at || new Date().toISOString(),
      updated_at: userData.vendor_profile.updated_at || new Date().toISOString(),
      stats: userData.vendor_profile.stats || {
        total_products: 0,
        total_sales: 0,
        total_revenue: 0,
        avg_rating: 0,
        total_reviews: 0
      }
    };
  }
  return {
    id: userData.id || 0,
    email: userData.email || '',
    first_name: userData.first_name || userData.firstName || '',
    last_name: userData.last_name || userData.lastName || '',
    username: userData.username || userData.email?.split('@')[0] || '',
    phone: userData.phone || '',
    country_code: userData.country_code || '+223',
    location: userData.location || '',
    role: role as 'buyer' | 'seller' | 'admin',
    is_staff: userData.is_staff || false,
    is_superuser: userData.is_superuser || false,
    is_active: userData.is_active !== undefined ? userData.is_active : true,
    is_verified: userData.is_verified !== undefined ? userData.is_verified : true,
    is_seller: userData.is_seller || role === 'seller',
    is_seller_pending: userData.is_seller_pending || false,
    auth_provider: userData.auth_provider || 'email',
    created_at: userData.created_at || userData.createdAt || new Date().toISOString(),
    last_login: userData.last_login || userData.lastLogin || null,
    vendor_profile: vendor_profile 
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
  const navigate = useNavigate();

  // États pour la gestion des vendeurs
  const [vendorsStats, setVendorsStats] = useState<any>(null);
  const [showVendorsTab, setShowVendorsTab] = useState(false);
  const [kycFilter, setKycFilter] = useState<string>("all");
  const [vendorsLoading, setVendorsLoading] = useState(false);

  // 🔥 États pour les actions d'admin
  const [selectedUsers, setSelectedUsers] = useState<Set<number>>(new Set());
  const [isProcessing, setIsProcessing] = useState(false);
  const [actionDialog, setActionDialog] = useState<{
    open: boolean;
    action: string;
    title: string;
    description: string;
    confirmText: string;
  }>({
    open: false,
    action: '',
    title: '',
    description: '',
    confirmText: 'Confirmer'
  });

  // 🔥 Actions dans le dropdown des actions de masse
  const bulkActions = [
    {
      id: 'desactiver_utilisateurs',
      label: '🚫 Désactiver les utilisateurs sélectionnés',
      description: 'Rend les comptes inactifs',
      variant: 'destructive' as const,
    },
    {
      id: 'reinitialiser_mot_de_passe',
      label: '🔁 Réinitialiser les mots de passe',
      description: 'Définit le mot de passe à "demo1234"',
      variant: 'default' as const,
    },
    {
      id: 'demander_reinitialisation',
      label: '🔐 Demander réinitialisation',
      description: 'Envoie un code de réinitialisation par email',
      variant: 'default' as const,
    },
    {
      id: 'activer_utilisateurs',
      label: '✅ Activer les utilisateurs sélectionnés',
      description: 'Rend les comptes actifs',
      variant: 'default' as const,
    },
  ];

  const loadUsers = async () => {
    try {
      setLoading(true);
      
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
      
      console.log('🔄 Chargement des utilisateurs...');
      
      const [usersData, statsData] = await Promise.all([
        usersApi.getUsers().catch(err => {
          console.warn('❌ Erreur récupération utilisateurs:', err);
          return { results: [], count: 0 };
        }),
        usersApi.getUserStats().catch(err => {
          console.warn('❌ Erreur récupération stats:', err);
          return getDefaultStats();
        })
      ]);
      
      console.log('✅ Données reçues:', {
        hasResults: 'results' in usersData,
        hasData: 'data' in usersData,
        count: usersData.count || 0,
        keys: Object.keys(usersData)
      });
      
      let extractedUsers: any[] = [];
      
      if (usersData && 'results' in usersData && Array.isArray(usersData.results)) {
        console.log('📊 Extraction depuis results:', usersData.results.length);
        extractedUsers = usersData.results;
      } else if (usersData && 'data' in usersData && Array.isArray(usersData.data)) {
        console.log('📊 Extraction depuis data:', usersData.data.length);
        extractedUsers = usersData.data;
      } else if (Array.isArray(usersData)) {
        console.log('📊 usersData est directement un tableau:', usersData.length);
        extractedUsers = usersData;
      }
      
      // 🔥 NORMALISATION DES DONNÉES
      const normalizedUsers = extractedUsers.map(user => normalizeUserData(user));
      
      console.log('📊 Utilisateurs normalisés:', normalizedUsers.length);
      console.log('📊 Exemple d\'utilisateur normalisé:', normalizedUsers[0]);
      console.log('📊 Rôles disponibles:', [...new Set(normalizedUsers.map(u => u.role))]);
      
      setUsers(normalizedUsers);
      setStats(statsData);
      
    } catch (error) {
      console.error('❌ Erreur lors du chargement:', error);
      const errorMessage = error instanceof Error ? error.message : "Erreur inconnue";
      
      if (errorMessage.includes('Session') || errorMessage.includes('authentifié')) {
        toast({
          title: "Session expirée",
          description: "Veuillez vous reconnecter",
          variant: "destructive",
        });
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

  const loadVendors = async () => {
    try {
      setVendorsLoading(true);
      const [vendorsData, statsData] = await Promise.all([
        usersApi.getVendors({
          status: kycFilter !== 'all' ? kycFilter : undefined,
          page: 1,
          page_size: 50
        }),
        usersApi.getVendorsStats()
      ]);
      
      // Si vous avez besoin de mettre à jour les utilisateurs avec les données des vendeurs
      setVendorsStats(statsData);
      
    } catch (error) {
      console.error('❌ Erreur lors du chargement des vendeurs:', error);
      toast({
        title: "Erreur",
        description: error instanceof Error ? error.message : "Erreur lors du chargement des vendeurs",
        variant: "destructive",
      });
    } finally {
      setVendorsLoading(false);
    }
  };
  
  const handleApproveVendor = async (userId: number) => {
    try {
      setIsProcessing(true);
      
      // Approuver le KYC
      await usersApi.approveVendorKyc(userId);
      
      // Activer le vendeur
      await usersApi.updateVendorStatus(userId, {
        is_active: true,
        is_seller_pending: false,
        vendor_profile: {
          status: 'approved'
        }
      });
      
      toast({
        title: "Succès",
        description: "Vendeur approuvé avec succès",
      });
      
      // Recharger les données
      await loadUsers();
      if (showVendorsTab) await loadVendors();
      
    } catch (error) {
      toast({
        title: "Erreur",
        description: error instanceof Error ? error.message : "Erreur lors de l'approbation",
        variant: "destructive",
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const handleRejectVendor = async (userId: number) => {
    try {
      setIsProcessing(true);
      
      const reason = prompt("Veuillez entrer la raison du rejet:");
      if (!reason) {
        toast({
          title: "Annulé",
          description: "Le rejet a été annulé",
        });
        return;
      }
      
      await usersApi.rejectVendorKyc(userId, reason);
      
      toast({
        title: "Succès",
        description: "Vendeur rejeté avec succès",
      });
      
      // Recharger les données
      await loadUsers();
      if (showVendorsTab) await loadVendors();
      
    } catch (error) {
      toast({
        title: "Erreur",
        description: error instanceof Error ? error.message : "Erreur lors du rejet",
        variant: "destructive",
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const handleToggleVendorStatus = async (userId: number, isActive: boolean) => {
    try {
      await usersApi.updateUser(userId, { is_active: isActive });
      
      toast({
        title: "Succès",
        description: `Vendeur ${isActive ? 'activé' : 'désactivé'} avec succès`,
      });
      
      await loadUsers();
      
    } catch (error) {
      toast({
        title: "Erreur",
        description: error instanceof Error ? error.message : "Erreur lors de la modification",
        variant: "destructive",
      });
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  // 🔥 Fonction pour gérer la sélection
  const handleSelectUser = (userId: number, checked: boolean) => {
    const newSelected = new Set(selectedUsers);
    if (checked) {
      newSelected.add(userId);
    } else {
      newSelected.delete(userId);
    }
    setSelectedUsers(newSelected);
  };

  // 🔥 Fonction pour sélectionner tous les utilisateurs filtrés
  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      const allIds = new Set(filteredUsers.map(user => user.id));
      setSelectedUsers(allIds);
    } else {
      setSelectedUsers(new Set());
    }
  };

  // 🔥 Actions administrateur
  const handleAdminAction = async (action: string, specificUserIds?: number[]) => {
    const userIds = specificUserIds || Array.from(selectedUsers);
    
    if (userIds.length === 0) {
      toast({
        title: "Aucun utilisateur sélectionné",
        description: "Veuillez sélectionner au moins un utilisateur",
        variant: "destructive",
      });
      return;
    }

    // Messages de confirmation
    const actionConfigs = {
      'desactiver_utilisateurs': {
        title: "Désactiver les utilisateurs",
        description: `Êtes-vous sûr de vouloir désactiver ${userIds.length} utilisateur(s) ? Les utilisateurs ne pourront plus se connecter.`,
        confirmText: "Désactiver"
      },
      'reinitialiser_mot_de_passe': {
        title: "Réinitialiser les mots de passe",
        description: `Êtes-vous sûr de vouloir réinitialiser les mots de passe pour ${userIds.length} utilisateur(s) ? Le mot de passe par défaut sera "demo1234".`,
        confirmText: "Réinitialiser"
      },
      'demander_reinitialisation': {
        title: "Envoyer codes de réinitialisation",
        description: `Êtes-vous sûr de vouloir envoyer des codes de réinitialisation par EMAIL à ${userIds.length} utilisateur(s) ?`,
        confirmText: "Envoyer par email"
      },
      'activer_utilisateurs': {
        title: "Activer les utilisateurs",
        description: `Êtes-vous sûr de vouloir activer ${userIds.length} utilisateur(s) ?`,
        confirmText: "Activer"
      }
    };

    const config = actionConfigs[action as keyof typeof actionConfigs];
    if (!config) return;

    setActionDialog({
      open: true,
      action,
      title: config.title,
      description: config.description,
      confirmText: config.confirmText
    });
  };

  const executeAdminAction = async () => {
    const { action } = actionDialog;
    const userIds = Array.from(selectedUsers);

    try {
      setIsProcessing(true);
      
      switch (action) {
        case 'desactiver_utilisateurs':
          await Promise.all(
            userIds.map(userId => 
              usersApi.updateUser(userId, { is_active: false })
            )
          );
          toast({
            title: "Succès",
            description: `${userIds.length} utilisateur(s) désactivé(s)`,
          });
          break;

        case 'reinitialiser_mot_de_passe':
          await usersApi.bulkResetPasswords(userIds);
          toast({
            title: "Succès",
            description: `${userIds.length} mot(s) de passe réinitialisé(s)`,
          });
          break;

        case 'demander_reinitialisation':
          await usersApi.bulkRequestPasswordReset(userIds);
          toast({
            title: "Succès",
            description: `${userIds.length} code(s) de réinitialisation envoyé(s)`,
          });
          break;

        case 'activer_utilisateurs':
          await Promise.all(
            userIds.map(userId => 
              usersApi.updateUser(userId, { is_active: true })
            )
          );
          toast({
            title: "Succès",
            description: `${userIds.length} utilisateur(s) activé(s)`,
          });
          break;
      }

      // Recharger les utilisateurs
      await loadUsers();
      setSelectedUsers(new Set());

    } catch (error) {
      toast({
        title: "Erreur",
        description: error instanceof Error ? error.message : "Erreur lors de l'action",
        variant: "destructive",
      });
    } finally {
      setIsProcessing(false);
      setActionDialog(prev => ({ ...prev, open: false }));
    }
  };

  // 🔥 FILTRAGE SIMPLIFIÉ
  const filteredUsers = users.filter(user => {
    // 1. Recherche
    const matchesSearch = searchQuery === "" || 
      user.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (user.first_name && user.first_name.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (user.last_name && user.last_name.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (user.phone && user.phone.includes(searchQuery));
    
    // 2. Filtre par rôle
    const matchesRole = roleFilter === "all" || user.role === roleFilter;
    
    // 3. Filtre par statut
    const matchesStatus = statusFilter === "all" || 
      (statusFilter === "active" && user.is_active === true) ||
      (statusFilter === "inactive" && user.is_active === false);
    
    return matchesSearch && matchesRole && matchesStatus;
  });

  // Filtrer les vendeurs
  const vendorUsers = filteredUsers.filter(user => 
    user.role === 'seller' || user.is_seller || user.is_seller_pending
  );

  const debugFilter = () => {
    console.log('🔍 DEBUG COMPLET DES FILTRES:');
    console.log('- Filtre rôle sélectionné:', roleFilter);
    console.log('- Filtre statut sélectionné:', statusFilter);
    console.log('- Recherche:', searchQuery);
    console.log('- Nombre total d\'utilisateurs:', users.length);
    console.log('- Nombre d\'utilisateurs filtrés:', filteredUsers.length);
    
    // Afficher les rôles uniques dans les données
    const uniqueRoles = [...new Set(users.map(u => u.role))];
    console.log('- Rôles uniques dans les données:', uniqueRoles);
    
    // Afficher les utilisateurs qui correspondent au filtre rôle
    if (roleFilter !== "all") {
      const matchingUsers = users.filter(u => u.role === roleFilter);
      console.log(`- Utilisateurs avec rôle "${roleFilter}":`, matchingUsers.length);
      console.log('- Détails:', matchingUsers.map(u => ({ 
        email: u.email, 
        role: u.role,
        is_active: u.is_active 
      })));
    }
  };

  const handleUserAction = async (action: string, user: User) => {
    try {
      switch (action) {
        case 'activate':
          await usersApi.updateUser(user.id, { is_active: true });
          toast({
            title: "Succès",
            description: `Utilisateur ${user.email} activé`,
          });
          break;
        case 'desactiver':
          await usersApi.updateUser(user.id, { is_active: false });
          toast({
            title: "Succès",
            description: `Utilisateur ${user.email} désactivé`,
          });
          break;
        case 'Modifier le rôle':
          toast({
            title: "Info",
            description: `Fonctionnalité de modification de rôle à implémenter`,
          });
          return;
      }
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
    try {
      return new Date(dateString).toLocaleDateString('fr-FR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
      });
    } catch {
      return "N/A";
    }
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
    <>
      <div className="space-y-6 animate-in fade-in duration-500">
        {/* Header avec onglets */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-foreground mb-2">
                {showVendorsTab ? 'Gestion des vendeurs' : 'Gestion des utilisateurs'}
              </h1>
              <p className="text-muted-foreground">
                {showVendorsTab 
                  ? `${users.filter(u => u.role === 'seller' || u.is_seller).length} vendeur(s) sur la plateforme`
                  : `${users.length} utilisateur(s) sur la plateforme`
                }
              </p>
            </div>
            <div className="flex gap-2">
              <Button 
                variant="outline" 
                size="icon"
                onClick={debugFilter}
                title="Déboguer les filtres"
              >
                🐛
              </Button>
              <Button variant="outline" className="gap-2">
                <Download className="w-4 h-4" />
                Exporter
              </Button>
            </div>
          </div>

          {/* Onglets */}
          <div className="flex border-b">
            <button
              className={`px-4 py-2 font-medium ${!showVendorsTab ? 'border-b-2 border-primary text-primary' : 'text-muted-foreground hover:text-foreground'}`}
              onClick={() => setShowVendorsTab(false)}
            >
              👥 Tous les utilisateurs
            </button>
            <button
              className={`px-4 py-2 font-medium ${showVendorsTab ? 'border-b-2 border-primary text-primary' : 'text-muted-foreground hover:text-foreground'}`}
              onClick={() => {
                setShowVendorsTab(true);
                loadVendors();
              }}
            >
              🛒 Vendeurs {vendorsStats && `(${vendorsStats.total_vendors})`}
            </button>
          </div>
        </div>

        {/* Stats spécifiques aux vendeurs si on est sur l'onglet vendeurs */}
        {showVendorsTab && vendorsStats && (
          <div className="grid gap-6 md:grid-cols-4">
            <StatCard
              title="Total vendeurs"
              value={vendorsStats.total_vendors?.toString() || "0"}
              icon={Shield}
              variant="default"
              subtitle={`${vendorsStats.active_vendors} actifs`}
            />
            <StatCard
              title="En attente"
              value={vendorsStats.pending_vendors?.toString() || "0"}
              icon={AlertCircle}
              variant="warning"
              subtitle="Validation KYC"
            />
            <StatCard
              title="Revenus (30j)"
              value={`${(vendorsStats.total_revenue || 0).toLocaleString()} XOF`}
              icon={Calendar}
              variant="success"
              subtitle="Chiffre d'affaires"
            />
            <StatCard
              title="Note moyenne"
              value={vendorsStats.avg_rating?.toFixed(1) || "0.0"}
              icon={UserCheck}
              variant="primary"
              subtitle="/5.0"
            />
          </div>
        )}

        {/* Stats générales */}
        {!showVendorsTab && stats && (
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

        {/* Actions de masse */}
        {selectedUsers.size > 0 && !showVendorsTab && (
          <div className="mb-4 p-4 bg-blue-50 border border-blue-200 rounded-lg flex items-center justify-between animate-in slide-in-from-top duration-300">
            <div className="flex items-center gap-3">
              <span className="font-medium text-blue-800">
                {selectedUsers.size} utilisateur(s) sélectionné(s)
              </span>
              <Badge variant="outline" className="bg-blue-100 text-blue-800">
                {selectedUsers.size} sélectionné(s)
              </Badge>
            </div>
            <div className="flex gap-2">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="default" disabled={isProcessing}>
                    {isProcessing ? (
                      <Loader2 className="h-4 w-4 animate-spin mr-2" />
                    ) : (
                      <AlertCircle className="h-4 w-4 mr-2" />
                    )}
                    Actions de masse
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-64">
                  <DropdownMenuLabel>Actions pour {selectedUsers.size} utilisateur(s)</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  {bulkActions.map((action) => (
                    <DropdownMenuItem
                      key={action.id}
                      onClick={() => handleAdminAction(action.id)}
                      className={action.variant === 'destructive' ? 'text-red-600 focus:text-red-600' : ''}
                    >
                      {action.label}
                      <span className="ml-auto text-xs text-muted-foreground">
                        {action.description}
                      </span>
                    </DropdownMenuItem>
                  ))}
                  <DropdownMenuSeparator />
                  <DropdownMenuItem 
                    onClick={() => setSelectedUsers(new Set())}
                    className="text-gray-500"
                  >
                    ✕ Annuler la sélection
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        )}

        {/* Tableau selon l'onglet sélectionné */}
        <Card className="shadow-md">
          <CardContent className="p-6">
            {showVendorsTab ? (
              <>
                {/* Toolbar spécifique aux vendeurs */}
                <div className="flex items-center gap-4 mb-6">
                  <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      placeholder="Rechercher par boutique, nom, email..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                  
                  <Select value={kycFilter} onValueChange={setKycFilter}>
                    <SelectTrigger className="w-[180px]">
                      <Filter className="h-4 w-4 mr-2" />
                      <SelectValue placeholder="Statut KYC" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Tous les statuts</SelectItem>
                      <SelectItem value="pending">⏳ En attente</SelectItem>
                      <SelectItem value="approved">✅ Approuvé</SelectItem>
                      <SelectItem value="rejected">❌ Rejeté</SelectItem>
                    </SelectContent>
                  </Select>

                  <Button 
                    variant="outline" 
                    size="icon"
                    onClick={loadVendors}
                    disabled={vendorsLoading}
                  >
                    <RefreshCw className={`h-4 w-4 ${vendorsLoading ? 'animate-spin' : ''}`} />
                  </Button>

                  <Button 
                    variant="outline" 
                    size="icon"
                    onClick={() => {
                      setSearchQuery("");
                      setKycFilter("all");
                    }}
                    title="Réinitialiser les filtres"
                  >
                    <Filter className="h-4 w-4 rotate-90" />
                  </Button>
                </div>

                {/* Table des vendeurs */}
                <div className="rounded-lg border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Boutique</TableHead>
                        <TableHead>Propriétaire</TableHead>
                        <TableHead>Contact</TableHead>
                        <TableHead>Statut KYC</TableHead>
                        <TableHead>Statut compte</TableHead>
                        <TableHead>Produits/Ventes</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {vendorUsers.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                            <div className="py-8">
                              <div className="text-4xl mb-4">🛒</div>
                              <h3 className="text-lg font-semibold mb-2">Aucun vendeur</h3>
                              <p>Aucun vendeur ne correspond aux critères de recherche.</p>
                            </div>
                          </TableCell>
                        </TableRow>
                      ) : (
                        vendorUsers.map((user) => (
                          <TableRow key={user.id} className="hover:bg-muted/50">
                            <TableCell>
                              <div>
                                <p className="font-medium">
                                  {user.vendor_profile?.shop_name || "Sans nom"}
                                </p>
                                <p className="text-sm text-muted-foreground">
                                  {user.vendor_profile?.account_type === 'individual' ? 'Particulier' : 'Entreprise'}
                                </p>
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
                                {user.vendor_profile?.contact_phone && (
                                  <div className="flex items-center gap-2">
                                    <Phone className="h-3 w-3 text-muted-foreground" />
                                    <p className="text-sm">{user.vendor_profile.contact_phone}</p>
                                  </div>
                                )}
                              </div>
                            </TableCell>
                            <TableCell>
                              <Badge 
                                variant="outline" 
                                className={`${
                                  vendorStatusColors[
                                    user.vendor_profile?.status as keyof typeof vendorStatusColors
                                  ] || "bg-gray-100 text-gray-700 border-gray-300"
                                } font-medium`}
                              >
                                {vendorStatusLabels[
                                  user.vendor_profile?.status as keyof typeof vendorStatusLabels
                                ] || "Non défini"}
                              </Badge>
                              {user.is_seller_pending && (
                                <p className="text-xs text-amber-600 mt-1">
                                  ⚠️ En attente d'activation
                                </p>
                              )}
                            </TableCell>
                            <TableCell>
                              <Badge 
                                variant={user.is_active ? "default" : "secondary"}
                                className={`${
                                  user.is_active 
                                    ? "bg-green-100 text-green-800 hover:bg-green-100 border-green-200" 
                                    : "bg-gray-100 text-gray-600 hover:bg-gray-100 border-gray-200"
                                } font-medium`}
                              >
                                {user.is_active ? "✅ Actif" : "❌ Inactif"}
                              </Badge>
                            </TableCell>
                            <TableCell>
                              <div className="text-sm">
                                <p className="font-medium">
                                  {user.vendor_profile?.stats?.total_products || 0} produits
                                </p>
                                <p className="text-muted-foreground">
                                  {user.vendor_profile?.stats?.total_sales || 0} ventes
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
                                <DropdownMenuContent align="end" className="w-64">
                                  <DropdownMenuLabel>Actions pour {user.vendor_profile?.shop_name || user.email}</DropdownMenuLabel>
                                  <DropdownMenuSeparator />
                                  
                                  {/* Actions KYC */}
                                  {user.vendor_profile?.status !== 'approved' && (
                                    <DropdownMenuItem 
                                      onClick={() => handleApproveVendor(user.id)}
                                      className="text-green-600"
                                    >
                                      <CheckCircle className="h-4 w-4 mr-2" />
                                      ✅ Approuver le KYC
                                    </DropdownMenuItem>
                                  )}
                                  
                                  {user.vendor_profile?.status !== 'rejected' && (
                                    <DropdownMenuItem 
                                      onClick={() => handleRejectVendor(user.id)}
                                      className="text-red-600"
                                    >
                                      <XCircle className="h-4 w-4 mr-2" />
                                      ❌ Rejeter le KYC
                                    </DropdownMenuItem>
                                  )}
                                  
                                  <DropdownMenuSeparator />
                                  
                                  {/* Activation/désactivation */}
                                  {user.is_active ? (
                                    <DropdownMenuItem 
                                      onClick={() => handleToggleVendorStatus(user.id, false)}
                                      className="text-amber-600"
                                    >
                                      <UserX className="h-4 w-4 mr-2" />
                                      🚫 Désactiver le vendeur
                                    </DropdownMenuItem>
                                  ) : (
                                    <DropdownMenuItem 
                                      onClick={() => handleToggleVendorStatus(user.id, true)}
                                      className="text-green-600"
                                    >
                                      <UserCheck className="h-4 w-4 mr-2" />
                                      ✅ Activer le vendeur
                                    </DropdownMenuItem>
                                  )}
                                  
                                  <DropdownMenuSeparator />
                                  
                                  <DropdownMenuItem 
                                    onClick={() => navigate(`/admin/vendors/${user.id}/details`)}
                                  >
                                    <Store className="h-4 w-4 mr-2" />
                                    📊 Voir les statistiques
                                  </DropdownMenuItem>
                                  
                                  <DropdownMenuItem 
                                    onClick={() => navigate(`/admin/users/${user.id}/edit`)}
                                  >
                                    ✏️ Modifier le profil
                                  </DropdownMenuItem>
                                  
                                  <DropdownMenuSeparator />
                                  
                                  <DropdownMenuItem 
                                    onClick={() => handleAdminAction('reinitialiser_mot_de_passe', [user.id])}
                                  >
                                    <RefreshCw className="h-4 w-4 mr-2" />
                                    🔁 Réinitialiser le mot de passe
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
            ) : (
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
            )}
          </CardContent>
        </Card>
      </div>

      {/* Dialog de confirmation pour les actions */}
      <AlertDialog open={actionDialog.open} onOpenChange={(open) => setActionDialog(prev => ({ ...prev, open }))}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{actionDialog.title}</AlertDialogTitle>
            <AlertDialogDescription>
              {actionDialog.description}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isProcessing}>Annuler</AlertDialogCancel>
            <AlertDialogAction 
              onClick={executeAdminAction}
              disabled={isProcessing}
              className={
                actionDialog.action.includes('desactiver') 
                  ? 'bg-red-600 hover:bg-red-700' 
                  : 'bg-blue-600 hover:bg-blue-700'
              }
            >
              {isProcessing ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                  Traitement...
                </>
              ) : (
                actionDialog.confirmText
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}