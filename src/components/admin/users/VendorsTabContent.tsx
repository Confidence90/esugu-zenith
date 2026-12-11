import type { NavigateFunction } from 'react-router-dom';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { CheckCircle, Filter, Mail, MoreHorizontal, Phone, RefreshCw, Search, Store, UserCheck, UserX, XCircle } from 'lucide-react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import type { User } from '@/types/users';

interface VendorsTabContentProps {
  handleAdminAction: (action: string, specificUserIds?: number[]) => Promise<void>;
  handleApproveVendor: (userId: number) => Promise<void>;
  handleRejectVendor: (userId: number) => Promise<void>;
  handleToggleVendorStatus: (userId: number, isActive: boolean) => Promise<void>;
  kycFilter: string;
  loadVendors: () => Promise<void>;
  navigate: NavigateFunction;
  searchQuery: string;
  setKycFilter: React.Dispatch<React.SetStateAction<string>>;
  setSearchQuery: React.Dispatch<React.SetStateAction<string>>;
  vendorStatusColors: { pending: string; approved: string; rejected: string; };
  vendorStatusLabels: { pending: string; approved: string; rejected: string; };
  vendorUsers: User[];
  vendorsLoading: boolean;
}

export default function VendorsTabContent({ handleAdminAction, handleApproveVendor, handleRejectVendor, handleToggleVendorStatus, kycFilter, loadVendors, navigate, searchQuery, setKycFilter, setSearchQuery, vendorStatusColors, vendorStatusLabels, vendorUsers, vendorsLoading }: VendorsTabContentProps) {
  return (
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
  );
}
