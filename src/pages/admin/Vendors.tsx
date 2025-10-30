import { useState } from "react";
import { 
  Store, 
  Search, 
  Filter,
  CheckCircle,
  XCircle,
  Eye,
  TrendingUp,
  Package,
  DollarSign,
  Star,
  MoreHorizontal,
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
const mockVendors = [
  {
    id: 1,
    shopName: "TechStore",
    owner: "Jean Martin",
    email: "jean@techstore.com",
    revenue: "€45,680",
    products: 156,
    sales: 234,
    rating: 4.9,
    status: "active" as const,
    kycStatus: "approved" as const,
    joinedAt: "2024-01-15",
  },
  {
    id: 2,
    shopName: "ElectroShop",
    owner: "Pierre Dubois",
    email: "pierre@electroshop.com",
    revenue: "€38,920",
    products: 142,
    sales: 198,
    rating: 4.8,
    status: "active" as const,
    kycStatus: "pending" as const,
    joinedAt: "2024-02-20",
  },
  {
    id: 3,
    shopName: "GadgetHub",
    owner: "Sophie Laurent",
    email: "sophie@gadgethub.com",
    revenue: "€32,450",
    products: 98,
    sales: 167,
    rating: 4.7,
    status: "active" as const,
    kycStatus: "approved" as const,
    joinedAt: "2024-03-10",
  },
  {
    id: 4,
    shopName: "SmartDevices",
    owner: "Marc Rousseau",
    email: "marc@smartdevices.com",
    revenue: "€28,340",
    products: 76,
    sales: 145,
    rating: 4.6,
    status: "inactive" as const,
    kycStatus: "rejected" as const,
    joinedAt: "2024-04-05",
  },
];

const kycStatusColors = {
  approved: "bg-success-light text-success border-success",
  pending: "bg-warning-light text-warning border-warning",
  rejected: "bg-destructive-light text-destructive border-destructive",
};

const kycStatusLabels = {
  approved: "Approuvé",
  pending: "En attente",
  rejected: "Rejeté",
};

export default function Vendors() {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [kycFilter, setKycFilter] = useState<string>("all");
  const { toast } = useToast();

  const filteredVendors = mockVendors.filter(vendor => {
    const matchesSearch = 
      vendor.shopName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      vendor.owner.toLowerCase().includes(searchQuery.toLowerCase()) ||
      vendor.email.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesStatus = 
      statusFilter === "all" ||
      vendor.status === statusFilter;
    
    const matchesKyc = 
      kycFilter === "all" ||
      vendor.kycStatus === kycFilter;

    return matchesSearch && matchesStatus && matchesKyc;
  });

  const handleVendorAction = (action: string, vendor: any) => {
    toast({
      title: "Action effectuée",
      description: `${action} pour ${vendor.shopName}`,
    });
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-foreground mb-2">
          Gestion des vendeurs
        </h1>
        <p className="text-muted-foreground">
          Gérez les vendeurs et validez les demandes KYC
        </p>
      </div>

      {/* Stats */}
      <div className="grid gap-6 md:grid-cols-4">
        <StatCard
          title="Vendeurs actifs"
          value="432"
          icon={Store}
          variant="success"
          trend={{ value: 8.2, isPositive: true }}
          subtitle="Sur 458 total"
        />
        <StatCard
          title="En attente KYC"
          value="28"
          icon={CheckCircle}
          variant="warning"
          subtitle="À valider"
        />
        <StatCard
          title="Revenus total"
          value="€245,680"
          icon={DollarSign}
          variant="primary"
          trend={{ value: 15.3, isPositive: true }}
          subtitle="Ce mois"
        />
        <StatCard
          title="Note moyenne"
          value="4.7"
          icon={Star}
          variant="default"
          subtitle="Sur 5"
        />
      </div>

      {/* Vendors Table */}
      <Card className="shadow-md">
        <CardContent className="p-6">
          {/* Toolbar */}
          <div className="flex items-center gap-4 mb-6">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Rechercher par boutique, propriétaire, email..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[150px]">
                <Filter className="h-4 w-4 mr-2" />
                <SelectValue placeholder="Tous les statuts" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tous les statuts</SelectItem>
                <SelectItem value="active">Actifs</SelectItem>
                <SelectItem value="inactive">Inactifs</SelectItem>
              </SelectContent>
            </Select>

            <Select value={kycFilter} onValueChange={setKycFilter}>
              <SelectTrigger className="w-[150px]">
                <SelectValue placeholder="Tous KYC" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tous KYC</SelectItem>
                <SelectItem value="approved">Approuvés</SelectItem>
                <SelectItem value="pending">En attente</SelectItem>
                <SelectItem value="rejected">Rejetés</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Table */}
          <div className="rounded-lg border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Boutique</TableHead>
                  <TableHead>Propriétaire</TableHead>
                  <TableHead>Performances</TableHead>
                  <TableHead>KYC</TableHead>
                  <TableHead>Statut</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredVendors.map((vendor) => (
                  <TableRow key={vendor.id} className="hover:bg-muted/50">
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-gradient-primary flex items-center justify-center text-primary-foreground font-bold">
                          {vendor.shopName[0]}
                        </div>
                        <div>
                          <p className="font-medium">{vendor.shopName}</p>
                          <div className="flex items-center gap-1 mt-1">
                            <Star className="w-3 h-3 fill-warning text-warning" />
                            <span className="text-xs text-muted-foreground">{vendor.rating}</span>
                          </div>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div>
                        <p className="font-medium">{vendor.owner}</p>
                        <p className="text-sm text-muted-foreground">{vendor.email}</p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <DollarSign className="w-3 h-3 text-success" />
                          <span className="text-sm font-semibold text-success">{vendor.revenue}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Package className="w-3 h-3 text-muted-foreground" />
                          <span className="text-sm text-muted-foreground">{vendor.products} produits</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <TrendingUp className="w-3 h-3 text-muted-foreground" />
                          <span className="text-sm text-muted-foreground">{vendor.sales} ventes</span>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge 
                        variant="outline"
                        className={kycStatusColors[vendor.kycStatus]}
                      >
                        {kycStatusLabels[vendor.kycStatus]}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge 
                        variant={vendor.status === "active" ? "default" : "secondary"}
                        className={vendor.status === "active"
                          ? "bg-success-light text-success hover:bg-success-light border-success"
                          : "bg-muted text-muted-foreground hover:bg-muted"
                        }
                      >
                        {vendor.status === "active" ? "Actif" : "Inactif"}
                      </Badge>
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
                          
                          <DropdownMenuItem 
                            onClick={() => handleVendorAction('Voir les détails', vendor)}
                          >
                            <Eye className="h-4 w-4 mr-2" />
                            Voir les détails
                          </DropdownMenuItem>
                          
                          {vendor.kycStatus === "pending" && (
                            <>
                              <DropdownMenuItem 
                                onClick={() => handleVendorAction('Approuver KYC', vendor)}
                                className="text-success"
                              >
                                <CheckCircle className="h-4 w-4 mr-2" />
                                Approuver KYC
                              </DropdownMenuItem>
                              
                              <DropdownMenuItem 
                                onClick={() => handleVendorAction('Rejeter KYC', vendor)}
                                className="text-destructive"
                              >
                                <XCircle className="h-4 w-4 mr-2" />
                                Rejeter KYC
                              </DropdownMenuItem>
                            </>
                          )}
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
