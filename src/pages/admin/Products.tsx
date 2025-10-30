import { useState } from "react";
import { 
  Package, 
  Search, 
  Filter,
  Eye,
  Trash2,
  MoreHorizontal,
  TrendingUp,
  AlertCircle,
  CheckCircle,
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
const mockProducts = [
  {
    id: 1,
    name: "iPhone 14 Pro",
    vendor: "TechStore",
    category: "Smartphones",
    price: "€1,299",
    stock: 45,
    sales: 234,
    status: "active" as const,
    createdAt: "2024-01-15",
  },
  {
    id: 2,
    name: "MacBook Pro 16\"",
    vendor: "ElectroShop",
    category: "Ordinateurs",
    price: "€2,499",
    stock: 12,
    sales: 98,
    status: "active" as const,
    createdAt: "2024-02-20",
  },
  {
    id: 3,
    name: "AirPods Pro",
    vendor: "TechStore",
    category: "Audio",
    price: "€279",
    stock: 0,
    sales: 567,
    status: "out_of_stock" as const,
    createdAt: "2024-03-10",
  },
  {
    id: 4,
    name: "iPad Air",
    vendor: "GadgetHub",
    category: "Tablettes",
    price: "€749",
    stock: 28,
    sales: 145,
    status: "active" as const,
    createdAt: "2024-04-05",
  },
];

const statusColors = {
  active: "bg-success-light text-success border-success",
  out_of_stock: "bg-destructive-light text-destructive border-destructive",
  draft: "bg-muted text-muted-foreground border-muted-foreground",
};

const statusLabels = {
  active: "En ligne",
  out_of_stock: "Rupture de stock",
  draft: "Brouillon",
};

export default function Products() {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const { toast } = useToast();

  const filteredProducts = mockProducts.filter(product => {
    const matchesSearch = 
      product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      product.vendor.toLowerCase().includes(searchQuery.toLowerCase()) ||
      product.category.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesStatus = 
      statusFilter === "all" ||
      product.status === statusFilter;
    
    const matchesCategory = 
      categoryFilter === "all" ||
      product.category === categoryFilter;

    return matchesSearch && matchesStatus && matchesCategory;
  });

  const handleProductAction = (action: string, product: any) => {
    toast({
      title: "Action effectuée",
      description: `${action} pour ${product.name}`,
    });
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-foreground mb-2">
          Gestion des produits
        </h1>
        <p className="text-muted-foreground">
          Administrez les annonces et les produits de la plateforme
        </p>
      </div>

      {/* Stats */}
      <div className="grid gap-6 md:grid-cols-4">
        <StatCard
          title="Produits en ligne"
          value="8,742"
          icon={Package}
          variant="primary"
          trend={{ value: 15.3, isPositive: true }}
          subtitle="+342 cette semaine"
        />
        <StatCard
          title="En rupture"
          value="124"
          icon={AlertCircle}
          variant="destructive"
          subtitle="À réapprovisionner"
        />
        <StatCard
          title="Ventes totales"
          value="15,234"
          icon={TrendingUp}
          variant="success"
          trend={{ value: 23.5, isPositive: true }}
          subtitle="Ce mois"
        />
        <StatCard
          title="Nouveaux produits"
          value="89"
          icon={CheckCircle}
          variant="warning"
          subtitle="Cette semaine"
        />
      </div>

      {/* Products Table */}
      <Card className="shadow-md">
        <CardContent className="p-6">
          {/* Toolbar */}
          <div className="flex items-center gap-4 mb-6">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Rechercher par nom, vendeur, catégorie..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            
            <Select value={categoryFilter} onValueChange={setCategoryFilter}>
              <SelectTrigger className="w-[150px]">
                <Filter className="h-4 w-4 mr-2" />
                <SelectValue placeholder="Toutes catégories" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Toutes catégories</SelectItem>
                <SelectItem value="Smartphones">Smartphones</SelectItem>
                <SelectItem value="Ordinateurs">Ordinateurs</SelectItem>
                <SelectItem value="Audio">Audio</SelectItem>
                <SelectItem value="Tablettes">Tablettes</SelectItem>
              </SelectContent>
            </Select>

            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[150px]">
                <SelectValue placeholder="Tous les statuts" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tous les statuts</SelectItem>
                <SelectItem value="active">En ligne</SelectItem>
                <SelectItem value="out_of_stock">Rupture</SelectItem>
                <SelectItem value="draft">Brouillon</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Table */}
          <div className="rounded-lg border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Produit</TableHead>
                  <TableHead>Vendeur</TableHead>
                  <TableHead>Catégorie</TableHead>
                  <TableHead>Prix</TableHead>
                  <TableHead>Stock</TableHead>
                  <TableHead>Ventes</TableHead>
                  <TableHead>Statut</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredProducts.map((product) => (
                  <TableRow key={product.id} className="hover:bg-muted/50">
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-gradient-card border flex items-center justify-center text-muted-foreground">
                          <Package className="w-5 h-5" />
                        </div>
                        <div>
                          <p className="font-medium">{product.name}</p>
                          <p className="text-xs text-muted-foreground">
                            Créé le {new Date(product.createdAt).toLocaleDateString('fr-FR')}
                          </p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <p className="font-medium">{product.vendor}</p>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className="bg-muted">
                        {product.category}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <p className="font-semibold">{product.price}</p>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        {product.stock > 0 ? (
                          <>
                            <CheckCircle className="w-4 h-4 text-success" />
                            <span>{product.stock}</span>
                          </>
                        ) : (
                          <>
                            <AlertCircle className="w-4 h-4 text-destructive" />
                            <span className="text-destructive">0</span>
                          </>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <TrendingUp className="w-4 h-4 text-success" />
                        <span>{product.sales}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge 
                        variant="outline"
                        className={statusColors[product.status]}
                      >
                        {statusLabels[product.status]}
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
                            onClick={() => handleProductAction('Voir les détails', product)}
                          >
                            <Eye className="h-4 w-4 mr-2" />
                            Voir les détails
                          </DropdownMenuItem>
                          
                          <DropdownMenuItem 
                            onClick={() => handleProductAction('Supprimer', product)}
                            className="text-destructive"
                          >
                            <Trash2 className="h-4 w-4 mr-2" />
                            Supprimer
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
