// src/components/admin/VendorDetails.tsx - VERSION CORRIGÉE AVEC VÉRIFICATIONS DE TYPE
import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { 
  ArrowLeft, 
  Mail, 
  Phone, 
  MapPin, 
  Calendar,
  Store,
  CheckCircle,
  XCircle,
  AlertCircle,
  Package,
  DollarSign,
  Star,
  Users,
  TrendingUp,
  FileText,
  Shield,
  Loader2
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { usersApi } from "@/services/usersApi";
import { Skeleton } from "@/components/ui/skeleton";
import type { User, VendorProfile } from "@/types/users";

// Type pour le profil vendeur par défaut
type DefaultVendorProfile = {
  shop_name: string;
  contact_name: string;
  contact_email: string;
  contact_phone: string;
  status: 'pending' | 'approved' | 'rejected';
  verification_status: 'pending' | 'verified' | 'rejected';
  stats: {
    total_products: number;
    total_sales: number;
    total_revenue: number;
    avg_rating: number;
    total_reviews: number;
  };
};

// Type guard pour vérifier si c'est un VendorProfile complet
function isFullVendorProfile(profile: DefaultVendorProfile | VendorProfile): profile is VendorProfile {
  return 'business_license' in profile && 'tax_id' in profile;
}

export default function VendorDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  
  const [vendor, setVendor] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false);
  const [stats, setStats] = useState<any>(null);
  const [recentOrders, setRecentOrders] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);

  useEffect(() => {
    loadVendorDetails();
  }, [id]);

  const loadVendorDetails = async () => {
    try {
      setLoading(true);
      
      // Charger les détails du vendeur depuis l'API admin
      const vendorsResponse = await usersApi.getVendors();
      const foundVendor = vendorsResponse.results.find((v: User) => v.id === parseInt(id || ''));
      
      if (!foundVendor) {
        toast({
          title: "Erreur",
          description: "Vendeur non trouvé",
          variant: "destructive",
        });
        navigate('/admin/users');
        return;
      }
      
      setVendor(foundVendor);
      
    } catch (error) {
      console.error('❌ Erreur:', error);
      toast({
        title: "Erreur",
        description: error instanceof Error ? error.message : "Erreur lors du chargement",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async () => {
    if (!vendor) return;
    
    try {
      setIsProcessing(true);
      await usersApi.approveVendorKyc(vendor.id);
      toast({
        title: "Succès",
        description: "Vendeur approuvé avec succès",
      });
      loadVendorDetails();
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

  const handleReject = async () => {
    if (!vendor) return;
    
    const reason = prompt("Raison du rejet:");
    if (!reason) return;
    
    try {
      setIsProcessing(true);
      await usersApi.rejectVendorKyc(vendor.id, reason);
      toast({
        title: "Succès",
        description: "Vendeur rejeté avec succès",
      });
      loadVendorDetails();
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

  const handleToggleVendorStatus = async (isActive: boolean) => {
    if (!vendor) return;
    
    try {
      setIsProcessing(true);
      await usersApi.updateUser(vendor.id, { is_active: isActive });
      toast({
        title: "Succès",
        description: `Vendeur ${isActive ? 'activé' : 'désactivé'} avec succès`,
      });
      loadVendorDetails();
    } catch (error) {
      toast({
        title: "Erreur",
        description: error instanceof Error ? error.message : "Erreur lors de la modification",
        variant: "destructive",
      });
    } finally {
      setIsProcessing(false);
    }
  };

  // Fonction pour obtenir le profil vendeur en toute sécurité
  const getVendorProfile = (): DefaultVendorProfile | VendorProfile => {
    if (!vendor || !vendor.vendor_profile) {
      return {
        shop_name: "Sans nom",
        contact_name: vendor ? `${vendor.first_name} ${vendor.last_name}`.trim() : "",
        contact_email: vendor?.email || "",
        contact_phone: vendor?.phone || "",
        status: "pending" as const,
        verification_status: "pending" as const,
        stats: {
          total_products: 0,
          total_sales: 0,
          total_revenue: 0,
          avg_rating: 0,
          total_reviews: 0
        }
      };
    }
    return vendor.vendor_profile;
  };

  const vendorProfile = getVendorProfile();
  const isFullProfile = isFullVendorProfile(vendorProfile);

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-12 w-64" />
        <div className="grid gap-6 md:grid-cols-4">
          <Skeleton className="h-32" />
          <Skeleton className="h-32" />
          <Skeleton className="h-32" />
          <Skeleton className="h-32" />
        </div>
      </div>
    );
  }

  if (!vendor) {
    return (
      <div className="flex flex-col items-center justify-center h-64">
        <AlertCircle className="h-12 w-12 text-destructive mb-4" />
        <h2 className="text-xl font-semibold mb-2">Vendeur non trouvé</h2>
        <p className="text-muted-foreground mb-4">Le vendeur que vous recherchez n'existe pas.</p>
        <Button onClick={() => navigate('/admin/users')}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Retour à la liste
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="outline" size="icon" onClick={() => navigate('/admin/users')}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <h1 className="text-3xl font-bold text-foreground mb-2">
              {vendorProfile.shop_name}
            </h1>
            <p className="text-muted-foreground">
              Propriétaire: {vendor.first_name} {vendor.last_name}
            </p>
          </div>
        </div>
        
        <div className="flex gap-2">
          {vendorProfile.status === 'pending' && (
            <>
              <Button 
                onClick={handleApprove} 
                className="gap-2"
                disabled={isProcessing}
              >
                {isProcessing ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <CheckCircle className="h-4 w-4" />
                )}
                Approuver
              </Button>
              <Button 
                variant="destructive" 
                onClick={handleReject} 
                className="gap-2"
                disabled={isProcessing}
              >
                {isProcessing ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <XCircle className="h-4 w-4" />
                )}
                Rejeter
              </Button>
            </>
          )}
        </div>
      </div>

      {/* Stats rapides */}
      <div className="grid gap-6 md:grid-cols-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Produits</p>
                <p className="text-2xl font-bold">{vendorProfile.stats.total_products}</p>
              </div>
              <Package className="h-8 w-8 text-primary" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Ventes</p>
                <p className="text-2xl font-bold">{vendorProfile.stats.total_sales}</p>
              </div>
              <DollarSign className="h-8 w-8 text-green-500" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Note</p>
                <p className="text-2xl font-bold">{vendorProfile.stats.avg_rating.toFixed(1)}</p>
              </div>
              <Star className="h-8 w-8 text-amber-500" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Statut</p>
                <div className="flex items-center gap-2">
                  <Badge variant={
                    vendorProfile.status === 'approved' ? 'default' :
                    vendorProfile.status === 'pending' ? 'secondary' : 'destructive'
                  }>
                    {vendorProfile.status === 'approved' ? '✅ Approuvé' :
                     vendorProfile.status === 'pending' ? '⏳ En attente' : '❌ Rejeté'}
                  </Badge>
                </div>
              </div>
              <Shield className="h-8 w-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Actions supplémentaires */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5" />
            Actions d'administration
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-3">
            {vendor.is_active ? (
              <Button 
                variant="outline" 
                onClick={() => handleToggleVendorStatus(false)}
                disabled={isProcessing}
                className="text-amber-600 border-amber-200 hover:bg-amber-50"
              >
                {isProcessing ? (
                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                ) : (
                  <XCircle className="h-4 w-4 mr-2" />
                )}
                Désactiver le compte
              </Button>
            ) : (
              <Button 
                variant="outline" 
                onClick={() => handleToggleVendorStatus(true)}
                disabled={isProcessing}
                className="text-green-600 border-green-200 hover:bg-green-50"
              >
                {isProcessing ? (
                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                ) : (
                  <CheckCircle className="h-4 w-4 mr-2" />
                )}
                Activer le compte
              </Button>
            )}
            
            <Button 
              variant="outline"
              onClick={() => {
                const newRole = vendor.role === 'seller' ? 'buyer' : 'seller';
                toast({
                  title: "Info",
                  description: `Fonctionnalité de changement de rôle à implémenter (${newRole})`,
                });
              }}
              disabled={isProcessing}
            >
              {vendor.role === 'seller' ? '👤 Rétrograder en acheteur' : '🛒 Promouvoir en vendeur'}
            </Button>
            
            <Button 
              variant="outline"
              onClick={async () => {
                try {
                  setIsProcessing(true);
                  await usersApi.bulkResetPasswords([vendor.id]);
                  toast({
                    title: "Succès",
                    description: "Mot de passe réinitialisé",
                  });
                } catch (error) {
                  toast({
                    title: "Erreur",
                    description: error instanceof Error ? error.message : "Erreur",
                    variant: "destructive",
                  });
                } finally {
                  setIsProcessing(false);
                }
              }}
              disabled={isProcessing}
            >
              {isProcessing ? (
                <Loader2 className="h-4 w-4 animate-spin mr-2" />
              ) : (
                <Loader2 className="h-4 w-4 mr-2" />
              )}
              Réinitialiser mot de passe
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Tabs */}
      <Tabs defaultValue="info" className="space-y-6">
        <TabsList>
          <TabsTrigger value="info">Informations</TabsTrigger>
          <TabsTrigger value="products">Produits</TabsTrigger>
          <TabsTrigger value="orders">Commandes</TabsTrigger>
          <TabsTrigger value="documents">Documents</TabsTrigger>
        </TabsList>
        
        <TabsContent value="info">
          <div className="grid gap-6 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Store className="h-5 w-5" />
                  Informations boutique
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Nom de la boutique</p>
                  <p className="text-lg">{vendorProfile.shop_name}</p>
                </div>
                
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Type de compte</p>
                  <p className="text-lg">
                    {isFullProfile && vendorProfile.account_type === 'individual' ? 'Particulier' : 'Entreprise'}
                  </p>
                </div>
                
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Description</p>
                  <p className="text-lg">
                    {isFullProfile ? vendorProfile.description || "Aucune description" : "Aucune description"}
                  </p>
                </div>
                
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Adresse</p>
                  <p className="text-lg">
                    {isFullProfile ? vendorProfile.address || "Non renseignée" : "Non renseignée"}
                  </p>
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="h-5 w-5" />
                  Contact
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-2">
                  <Mail className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Email</p>
                    <p>{vendor.email}</p>
                  </div>
                </div>
                
                <div className="flex items-center gap-2">
                  <Phone className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Téléphone</p>
                    <p>{vendorProfile.contact_phone || vendor.phone || "Non renseigné"}</p>
                  </div>
                </div>
                
                <Separator />
                
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Date d'inscription</p>
                  <p>{new Date(vendor.created_at).toLocaleDateString('fr-FR')}</p>
                </div>
                
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Dernière connexion</p>
                  <p>{vendor.last_login ? new Date(vendor.last_login).toLocaleDateString('fr-FR') : "Jamais"}</p>
                </div>
                
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Statut du compte</p>
                  <div className="flex items-center gap-2">
                    <Badge variant={vendor.is_active ? "default" : "secondary"}>
                      {vendor.is_active ? "✅ Actif" : "❌ Inactif"}
                    </Badge>
                    {vendor.is_seller_pending && (
                      <Badge variant="outline" className="bg-yellow-100 text-yellow-800">
                        ⏳ En attente de validation
                      </Badge>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
        
        <TabsContent value="documents">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5" />
                Documents de vérification
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <p className="text-sm font-medium text-muted-foreground mb-2">Statut de vérification</p>
                  <Badge variant={
                    vendorProfile.verification_status === 'verified' ? 'default' :
                    vendorProfile.verification_status === 'pending' ? 'secondary' : 'destructive'
                  }>
                    {vendorProfile.verification_status === 'verified' ? '✅ Vérifié' :
                     vendorProfile.verification_status === 'pending' ? '⏳ En attente' : '❌ Rejeté'}
                  </Badge>
                </div>
                
                {isFullProfile && vendorProfile.business_license && (
                  <div>
                    <p className="text-sm font-medium text-muted-foreground mb-2">Licence commerciale</p>
                    <div className="flex items-center gap-2">
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => window.open(vendorProfile.business_license, '_blank')}
                      >
                        Voir le document
                      </Button>
                      <span className="text-sm text-muted-foreground">
                        {vendorProfile.business_license.substring(vendorProfile.business_license.lastIndexOf('/') + 1)}
                      </span>
                    </div>
                  </div>
                )}
                
                {isFullProfile && vendorProfile.tax_id && (
                  <div>
                    <p className="text-sm font-medium text-muted-foreground mb-2">Numéro fiscal</p>
                    <p className="font-mono bg-muted p-2 rounded">{vendorProfile.tax_id}</p>
                  </div>
                )}
                
                {isFullProfile && vendorProfile.verification_notes && (
                  <div>
                    <p className="text-sm font-medium text-muted-foreground mb-2">Notes de vérification</p>
                    <p className="p-3 bg-muted rounded-md whitespace-pre-wrap">{vendorProfile.verification_notes}</p>
                  </div>
                )}
                
                {isFullProfile && vendorProfile.verified_at && (
                  <div>
                    <p className="text-sm font-medium text-muted-foreground mb-2">Date de vérification</p>
                    <p>{new Date(vendorProfile.verified_at).toLocaleDateString('fr-FR')}</p>
                  </div>
                )}
                
                {(!isFullProfile || (!vendorProfile.business_license && !vendorProfile.tax_id)) && (
                  <div className="text-center py-8 text-muted-foreground">
                    <FileText className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p>Aucun document de vérification uploadé</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="products">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Package className="h-5 w-5" />
                Produits du vendeur
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8 text-muted-foreground">
                <Package className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>Fonctionnalité à implémenter : Liste des produits du vendeur</p>
                <p className="text-sm mt-2">
                  {vendorProfile.stats.total_products} produit(s) au total
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="orders">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <DollarSign className="h-5 w-5" />
                Commandes du vendeur
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8 text-muted-foreground">
                <DollarSign className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>Fonctionnalité à implémenter : Historique des commandes</p>
                <p className="text-sm mt-2">
                  {vendorProfile.stats.total_sales} vente(s) au total
                </p>
                <p className="text-sm">
                  Chiffre d'affaires : {vendorProfile.stats.total_revenue.toLocaleString()} XOF
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}