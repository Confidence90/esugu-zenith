"use client";

import { useState, useEffect, useMemo } from "react";
import { 
  FolderOpen, Plus, Edit, Trash2, Package, 
  ChevronDown, ChevronRight, Layers, 
  Filter, Download, Search, Eye, MoreHorizontal,
  RefreshCw, AlertCircle, Clock, CheckCircle, XCircle,
  ArrowUpDown, X, Loader2, Home, Smartphone, Car,
  Shirt, Volleyball, Baby, Heart, Briefcase,
  GraduationCap, Handshake, Apple, PawPrint,
  ChevronLeft, ChevronRight as ChevronRightIcon
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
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
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Checkbox } from "@/components/ui/checkbox";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import StatCard from "@/components/admin/StatCard";
import { Skeleton } from "@/components/ui/skeleton";

// Service API
import { categoriesApi } from "@/services/categoriesApi";
import { CategoryWithCount } from "@/types/categories";

// Types
interface FilterState {
  search: string;
  type: string; // 'all', 'parent', 'subcategory'
  status: string; // 'all', 'active', 'inactive'
}

interface CategoriesResponse {
  categories: CategoryWithCount[];
  total: number;
  next: string | null;
  previous: string | null;
}

// Icônes par défaut pour les catégories
const defaultIcons: Record<string, React.ReactNode> = {
  'Immobilier': <Home className="h-5 w-5" />,
  'Véhicule': <Car className="h-5 w-5" />,
  'Véhicules': <Car className="h-5 w-5" />,
  'Electronique': <Smartphone className="h-5 w-5" />,
  'Électronique': <Smartphone className="h-5 w-5" />,
  'Mode': <Shirt className="h-5 w-5" />,
  'Sports & Loisirs': <Volleyball className="h-5 w-5" />,
  'Enfants': <Baby className="h-5 w-5" />,
  'Santé & Beauté': <Heart className="h-5 w-5" />,
  'Emplois': <Briefcase className="h-5 w-5" />,
  'Apprentissage': <GraduationCap className="h-5 w-5" />,
  'Service': <Handshake className="h-5 w-5" />,
  'Alimentation': <Apple className="h-5 w-5" />,
  'Animaux': <PawPrint className="h-5 w-5" />,
};

export default function Categories() {
  const [categories, setCategories] = useState<CategoryWithCount[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [selectedCategories, setSelectedCategories] = useState<number[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<CategoryWithCount | null>(null);
  const [editingCategory, setEditingCategory] = useState<CategoryWithCount | null>(null);
  const [deletingCategory, setDeletingCategory] = useState<CategoryWithCount | null>(null);
  const [bulkActionDialogOpen, setBulkActionDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [viewDialogOpen, setViewDialogOpen] = useState(false);
  const [expandedCategories, setExpandedCategories] = useState<number[]>([]);
  
  const [filters, setFilters] = useState<FilterState>({
    search: '',
    type: 'all',
    status: 'all'
  });

  const [newCategory, setNewCategory] = useState({
    name: "",
    description: "",
    parent: null as number | null,
  });

  const [bulkAction, setBulkAction] = useState<string>("");
  const [ordering, setOrdering] = useState("-created_at");
  const [page, setPage] = useState(1);
  const [pageSize] = useState(50);
  const [totalCount, setTotalCount] = useState(0);
  const [hasNext, setHasNext] = useState(false);
  const [hasPrevious, setHasPrevious] = useState(false);
  
  const { toast } = useToast();

  // Charger les catégories
  const loadCategories = async (pageNum: number = 1) => {
    try {
      setLoading(true);
      const response: CategoriesResponse = await categoriesApi.getCategories(pageNum, pageSize);
      setCategories(response.categories);
      setTotalCount(response.total);
      setHasNext(!!response.next);
      setHasPrevious(!!response.previous);
    } catch (error: any) {
      toast({
        title: "Erreur",
        description: error.message || "Impossible de charger les catégories",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };
  const handleBulkAction = async () => {
  if (!bulkAction) return;

  try {
    const updateData: any = {};
    
    switch (bulkAction) {
      case 'move':
        // Vous devrez ajouter une logique pour sélectionner la nouvelle catégorie parente
        toast({
          title: "⏳ Action à implémenter",
          description: "La fonction de déplacement n'est pas encore implémentée",
          variant: "default",
        });
        break;
      
      case 'activate':
        updateData.is_active = true;
        break;
      
      case 'deactivate':
        updateData.is_active = false;
        break;
      
      case 'export':
        await categoriesApi.exportCategories({
          type: filters.type !== 'all' ? filters.type : undefined,
          status: filters.status !== 'all' ? filters.status : undefined,
        });
        toast({
          title: "📤 Export réussi",
          description: "Les catégories ont été exportées en CSV.",
        });
        break;
      
      default:
        return;
    }
    
    // Pour les actions de mise à jour (sauf export)
    if (bulkAction !== 'export' && Object.keys(updateData).length > 0) {
      await categoriesApi.bulkUpdateCategories(selectedCategories, updateData);
      toast({
        title: "✅ Action effectuée",
        description: "L'action en masse a été appliquée avec succès",
      });
    }
    
    setSelectedCategories([]);
    setBulkActionDialogOpen(false);
    loadCategories(page);
  } catch (error: any) {
    toast({
      variant: "destructive",
      title: "❌ Erreur",
      description: error.message || "Impossible d'appliquer l'action",
    });
  }
};

  // Chargement initial
  useEffect(() => {
    loadCategories(page);
  }, [page]);

  // Appliquer les filtres localement (côté client)
  const filteredCategories = useMemo(() => {
    let result = [...categories];

    // Recherche
    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      result = result.filter(cat =>
        cat.name.toLowerCase().includes(searchLower) ||
        cat.description?.toLowerCase().includes(searchLower)
      );
    }

    // Type de catégorie
    if (filters.type !== 'all') {
      if (filters.type === 'parent') {
        result = result.filter(cat => !cat.parent);
      } else if (filters.type === 'subcategory') {
        result = result.filter(cat => cat.parent !== null);
      }
    }

    // Statut (actif/inactif)
    if (filters.status !== 'all') {
      if (filters.status === 'active') {
        result = result.filter(cat => cat.product_count > 0);
      } else if (filters.status === 'inactive') {
        result = result.filter(cat => cat.product_count === 0);
      }
    }

    // Tri
    if (ordering) {
      result.sort((a, b) => {
        switch (ordering) {
          case 'name':
            return a.name.localeCompare(b.name);
          case '-name':
            return b.name.localeCompare(a.name);
          case 'created_at':
            return new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
          case '-created_at':
            return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
          case 'product_count':
            return a.product_count - b.product_count;
          case '-product_count':
            return b.product_count - a.product_count;
          default:
            return 0;
        }
      });
    }

    return result;
  }, [categories, filters, ordering]);

  // Calculer les statistiques
  const stats = useMemo(() => {
    const totalCategories = categories.length;
    const totalSubcategories = categories.reduce(
      (sum, cat) => sum + (cat.subcategories?.length || 0), 0
    );
    const totalProducts = categories.reduce((sum, cat) => sum + cat.product_count, 0);
    const averagePerCategory = totalCategories > 0 
      ? Math.round(totalProducts / totalCategories) 
      : 0;
    const activeCategories = categories.filter(cat => cat.product_count > 0).length;

    return {
      totalCategories,
      totalSubcategories,
      totalProducts,
      averagePerCategory,
      activeCategories
    };
  }, [categories]);

  const handleAddCategory = async () => {
    if (!newCategory.name) {
      toast({
        title: "Erreur",
        description: "Le nom de la catégorie est requis",
        variant: "destructive",
      });
      return;
    }

    try {
      await categoriesApi.createCategory({
        name: newCategory.name,
        description: newCategory.description || undefined,
        parent: newCategory.parent,
      });

      toast({
        title: "✅ Catégorie ajoutée",
        description: `La catégorie "${newCategory.name}" a été créée avec succès.`,
      });

      setNewCategory({ name: "", description: "", parent: null });
      setIsAddDialogOpen(false);
      loadCategories(page);
    } catch (error: any) {
      toast({
        title: "❌ Erreur",
        description: error.message || "Impossible d'ajouter la catégorie",
        variant: "destructive",
      });
    }
  };

  const handleEditCategory = async () => {
    if (!editingCategory) return;

    try {
      await categoriesApi.updateCategory(editingCategory.id, {
        name: editingCategory.name,
        description: editingCategory.description || undefined,
      });

      toast({
        title: "✅ Catégorie modifiée",
        description: "Les modifications ont été enregistrées.",
      });

      setIsEditDialogOpen(false);
      setEditingCategory(null);
      loadCategories(page);
    } catch (error: any) {
      toast({
        title: "❌ Erreur",
        description: error.message || "Impossible de modifier la catégorie",
        variant: "destructive",
      });
    }
  };

  const handleDeleteCategory = async (category: CategoryWithCount) => {
    if (category.product_count > 0) {
      toast({
        title: "❌ Impossible de supprimer",
        description: "Cette catégorie contient des produits. Supprimez-les d'abord.",
        variant: "destructive",
      });
      return;
    }

    try {
      await categoriesApi.deleteCategory(category.id);
      toast({
        title: "🗑️ Catégorie supprimée",
        description: "La catégorie a été supprimée avec succès.",
      });
      setDeletingCategory(null);
      loadCategories(page);
    } catch (error: any) {
      toast({
        title: "❌ Erreur",
        description: error.message || "Impossible de supprimer la catégorie",
        variant: "destructive",
      });
    }
  };

  const handleBulkDelete = async () => {
    try {
      await Promise.all(
        selectedCategories.map(id => categoriesApi.deleteCategory(id))
      );
      toast({
        title: "✅ Catégories supprimées",
        description: `${selectedCategories.length} catégorie(s) supprimée(s) avec succès`,
      });
      setSelectedCategories([]);
      setDeleteDialogOpen(false);
      loadCategories(page);
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "❌ Erreur",
        description: error.message || "Impossible de supprimer les catégories",
      });
    }
  };

  const toggleCategoryExpansion = (categoryId: number) => {
    setExpandedCategories(prev =>
      prev.includes(categoryId)
        ? prev.filter(id => id !== categoryId)
        : [...prev, categoryId]
    );
  };

  const getIconForCategory = (categoryName: string) => {
    return defaultIcons[categoryName] || <FolderOpen className="h-5 w-5" />;
  };

  // Gestion des sélections
  const handleSelectCategory = (categoryId: number) => {
    setSelectedCategories(prev =>
      prev.includes(categoryId)
        ? prev.filter(id => id !== categoryId)
        : [...prev, categoryId]
    );
  };

  const handleSelectAll = () => {
    if (selectedCategories.length === filteredCategories.length) {
      setSelectedCategories([]);
    } else {
      setSelectedCategories(filteredCategories.map(cat => cat.id));
    }
  };

  const handleViewCategory = (category: CategoryWithCount) => {
    setSelectedCategory(category);
    setViewDialogOpen(true);
  };

  // Pagination
  const handlePreviousPage = () => {
    if (hasPrevious) {
      setPage(prev => prev - 1);
    }
  };

  const handleNextPage = () => {
    if (hasNext) {
      setPage(prev => prev + 1);
    }
  };

  if (loading && page === 1) {
    return (
      <div className="flex items-center justify-center h-96">
        <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground mb-2">Gestion des Catégories</h1>
          <p className="text-muted-foreground">
            Organisez les produits par catégories et sous-catégories
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => loadCategories(page)}>
            <RefreshCw className="h-4 w-4 mr-2" />
            Actualiser
          </Button>
          <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
            <DialogTrigger asChild>
              <Button className="gap-2">
                <Plus className="h-4 w-4" />
                Nouvelle catégorie
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
              <DialogHeader>
                <DialogTitle>Ajouter une catégorie</DialogTitle>
                <DialogDescription>
                  Créez une nouvelle catégorie principale ou une sous-catégorie
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Nom de la catégorie *</Label>
                  <Input
                    id="name"
                    placeholder="Ex: Électronique"
                    value={newCategory.name}
                    onChange={(e) => setNewCategory({ ...newCategory, name: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="parent">Catégorie parente</Label>
                  <Select
                    value={newCategory.parent?.toString() || ""}
                    onValueChange={(value) => 
                      setNewCategory({ ...newCategory, parent: value ? parseInt(value) : null })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Catégorie principale (sans parent)" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="null">Catégorie principale</SelectItem>
                      {categories
                        .filter(cat => !cat.parent)
                        .map((category) => (
                          <SelectItem key={category.id} value={category.id.toString()}>
                            {category.name}
                          </SelectItem>
                        ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    placeholder="Description de la catégorie"
                    value={newCategory.description}
                    onChange={(e) => setNewCategory({ ...newCategory, description: e.target.value })}
                    rows={3}
                  />
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>
                  Annuler
                </Button>
                <Button onClick={handleAddCategory}>Créer</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Statistiques */}
      <div className="grid gap-4 md:grid-cols-5">
        <StatCard
          title="Catégories principales"
          value={stats.totalCategories.toString()}
          icon={FolderOpen}
          variant="default"
        />
        <StatCard
          title="Sous-catégories"
          value={stats.totalSubcategories.toString()}
          icon={Layers}
          variant="success"
        />
        <StatCard
          title="Produits totaux"
          value={stats.totalProducts.toString()}
          icon={Package}
          variant="default"
        />
        <StatCard
          title="Catégories actives"
          value={stats.activeCategories.toString()}
          icon={CheckCircle}
          variant="warning"
        />
        <StatCard
          title="Moyenne/catégorie"
          value={stats.averagePerCategory.toString()}
          icon={Package}
          variant="default"
        />
      </div>

      {/* Filtres et recherche */}
      <Card>
        <CardContent className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {/* Recherche */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
              <Input
                placeholder="Rechercher une catégorie..."
                className="pl-9"
                value={filters.search}
                onChange={(e) => setFilters({ ...filters, search: e.target.value })}
              />
            </div>

            {/* Type de catégorie */}
            <Select
              value={filters.type}
              onValueChange={(value) => setFilters({ ...filters, type: value })}
            >
              <SelectTrigger>
                <SelectValue placeholder="Type de catégorie" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tous les types</SelectItem>
                <SelectItem value="parent">Catégories principales</SelectItem>
                <SelectItem value="subcategory">Sous-catégories</SelectItem>
              </SelectContent>
            </Select>

            {/* Statut */}
            <Select
              value={filters.status}
              onValueChange={(value) => setFilters({ ...filters, status: value })}
            >
              <SelectTrigger>
                <SelectValue placeholder="Statut" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tous les statuts</SelectItem>
                <SelectItem value="active">Actives</SelectItem>
                <SelectItem value="inactive">Inactives</SelectItem>
              </SelectContent>
            </Select>

            {/* Tri */}
            <Select
              value={ordering}
              onValueChange={setOrdering}
            >
              <SelectTrigger>
                <SelectValue placeholder="Trier par" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="-created_at">Plus récent</SelectItem>
                <SelectItem value="created_at">Plus ancien</SelectItem>
                <SelectItem value="name">Nom (A-Z)</SelectItem>
                <SelectItem value="-name">Nom (Z-A)</SelectItem>
                <SelectItem value="-product_count">Plus de produits</SelectItem>
                <SelectItem value="product_count">Moins de produits</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Table des catégories */}
      <Card>
        <CardHeader>
          <CardTitle>Liste des catégories</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[50px]">
                    <Checkbox 
                      checked={
                        selectedCategories.length === filteredCategories.length && 
                        filteredCategories.length > 0
                      }
                      onCheckedChange={handleSelectAll}
                    />
                  </TableHead>
                  <TableHead>Catégorie</TableHead>
                  <TableHead>Description</TableHead>
                  <TableHead>Parent</TableHead>
                  <TableHead>Produits</TableHead>
                  <TableHead>Sous-catégories</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  Array.from({ length: 5 }).map((_, index) => (
                    <TableRow key={index}>
                      <TableCell><Skeleton className="h-4 w-4" /></TableCell>
                      <TableCell><Skeleton className="h-4 w-32" /></TableCell>
                      <TableCell><Skeleton className="h-4 w-48" /></TableCell>
                      <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                      <TableCell><Skeleton className="h-4 w-16" /></TableCell>
                      <TableCell><Skeleton className="h-4 w-16" /></TableCell>
                      <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                    </TableRow>
                  ))
                ) : filteredCategories.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-8">
                      <FolderOpen className="h-12 w-12 mx-auto text-muted-foreground mb-2" />
                      <p className="text-muted-foreground">Aucune catégorie trouvée</p>
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredCategories.map((category) => (
                    <>
                      {/* Catégorie principale */}
                      <TableRow key={category.id} className={category.parent ? "bg-black-50" : "bg-black-100"}>
                        <TableCell>
                          <Checkbox 
                            checked={selectedCategories.includes(category.id)}
                            onCheckedChange={() => handleSelectCategory(category.id)}
                          />
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <div className="flex-shrink-0">
                              {getIconForCategory(category.name)}
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center gap-2">
                                <span className="font-medium truncate">
                                  {category.name}
                                </span>
                                {category.parent && (
                                  <ChevronRight className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                                )}
                              </div>
                              {category.parent && (
                                <p className="text-sm text-muted-foreground truncate">
                                  Sous-catégorie
                                </p>
                              )}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="max-w-xs">
                          <div className="truncate">
                            {category.description || "—"}
                          </div>
                        </TableCell>
                        <TableCell>
                          {category.parent 
                            ? categories.find(c => c.id === category.parent)?.name || `ID: ${category.parent}`
                            : "—"}
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline">
                            {category.product_count} produits
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Badge variant="secondary">
                            {category.subcategories_count || 0}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-2">
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleViewCategory(category)}
                            >
                              <Eye className="h-4 w-4" />
                            </Button>
                            
                            <Dialog 
                              open={isEditDialogOpen && editingCategory?.id === category.id} 
                              onOpenChange={(open) => {
                                setIsEditDialogOpen(open);
                                if (!open) setEditingCategory(null);
                              }}
                            >
                              <DialogTrigger asChild>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  onClick={() => setEditingCategory(category)}
                                >
                                  <Edit className="h-4 w-4" />
                                </Button>
                              </DialogTrigger>
                              <DialogContent className="sm:max-w-[425px]">
                                <DialogHeader>
                                  <DialogTitle>Modifier la catégorie</DialogTitle>
                                </DialogHeader>
                                <div className="space-y-4 py-4">
                                  <div className="space-y-2">
                                    <Label htmlFor="edit-name">Nom</Label>
                                    <Input
                                      id="edit-name"
                                      value={editingCategory?.name || ""}
                                      onChange={(e) => 
                                        setEditingCategory(editingCategory ? 
                                          { ...editingCategory, name: e.target.value } : null)
                                      }
                                    />
                                  </div>
                                  <div className="space-y-2">
                                    <Label htmlFor="edit-description">Description</Label>
                                    <Textarea
                                      id="edit-description"
                                      value={editingCategory?.description || ""}
                                      onChange={(e) => 
                                        setEditingCategory(editingCategory ? 
                                          { ...editingCategory, description: e.target.value } : null)
                                      }
                                      rows={3}
                                    />
                                  </div>
                                </div>
                                <DialogFooter>
                                  <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>
                                    Annuler
                                  </Button>
                                  <Button onClick={handleEditCategory}>Enregistrer</Button>
                                </DialogFooter>
                              </DialogContent>
                            </Dialog>

                            <AlertDialog 
                              open={deletingCategory?.id === category.id} 
                              onOpenChange={(open) => {
                                if (!open) setDeletingCategory(null);
                              }}
                            >
                              <AlertDialogTrigger asChild>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  onClick={() => setDeletingCategory(category)}
                                  disabled={category.product_count > 0}
                                >
                                  <Trash2 className="h-4 w-4 text-destructive" />
                                </Button>
                              </AlertDialogTrigger>
                              <AlertDialogContent>
                                <AlertDialogHeader>
                                  <AlertDialogTitle>Êtes-vous sûr ?</AlertDialogTitle>
                                  <AlertDialogDescription>
                                    Cette action supprimera la catégorie "{category.name}" 
                                    et toutes ses sous-catégories. Cette action est irréversible.
                                  </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                  <AlertDialogCancel>Annuler</AlertDialogCancel>
                                  <AlertDialogAction
                                    onClick={() => handleDeleteCategory(category)}
                                    className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                  >
                                    Supprimer
                                  </AlertDialogAction>
                                </AlertDialogFooter>
                              </AlertDialogContent>
                            </AlertDialog>
                          </div>
                        </TableCell>
                      </TableRow>

                      {/* Sous-catégories (si la catégorie est principale) */}
                      {!category.parent && category.subcategories && category.subcategories.length > 0 && (
                        category.subcategories.map((subcategory: any) => (
                          <TableRow key={subcategory.id} className="bg-black-50">
                            <TableCell>
                              <Checkbox 
                                checked={selectedCategories.includes(subcategory.id)}
                                onCheckedChange={() => handleSelectCategory(subcategory.id)}
                              />
                            </TableCell>
                            <TableCell>
                              <div className="flex items-center gap-3 pl-12">
                                <div className="flex-shrink-0">
                                  <FolderOpen className="h-4 w-4 text-muted-foreground" />
                                </div>
                                <div className="min-w-0 flex-1">
                                  <span className="font-medium truncate">
                                    {subcategory.name}
                                  </span>
                                  <p className="text-sm text-muted-foreground truncate">
                                    Sous-catégorie
                                  </p>
                                </div>
                              </div>
                            </TableCell>
                            <TableCell className="max-w-xs">
                              <div className="truncate">
                                {subcategory.description || "—"}
                              </div>
                            </TableCell>
                            <TableCell>
                              {category.name}
                            </TableCell>
                            <TableCell>
                              <Badge variant="outline">
                                {subcategory.product_count || 0} produits {/* Afficher le count */}
                              </Badge>
                            </TableCell>
                            <TableCell>
                              <Badge variant="secondary">
                                0
                              </Badge>
                            </TableCell>
                            <TableCell className="text-right">
                              <div className="flex justify-end gap-2">
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  onClick={() => {
                                    // Créer un objet CategoryWithCount complet pour la sous-catégorie
                                    const subCategoryFull: CategoryWithCount = {
                                      id: subcategory.id,
                                      name: subcategory.name,
                                      description: subcategory.description || null,
                                      image: null,
                                      parent: category.id,
                                      subcategories: [],
                                      created_at: category.created_at, // Utiliser la date de la catégorie parent
                                      updated_at: category.updated_at,
                                      product_count: subcategory.product_count || 0,
                                      subcategories_count: 0
                                    };
                                    handleViewCategory(subCategoryFull);
                                  }}
                                >
                                  <Eye className="h-4 w-4" />
                                </Button>
                              </div>
                            </TableCell>
                          </TableRow>
                        ))
                      )}
                    </>
                  ))
                )}
              </TableBody>
            </Table>
          </div>

          {/* Pagination */}
          {filteredCategories.length > 0 && (
            <div className="flex items-center justify-between px-6 py-4 border-t">
              <div className="text-sm text-muted-foreground">
                {`${(page - 1) * pageSize + 1}-${Math.min(page * pageSize, totalCount)} sur ${totalCount} catégories`}
              </div>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handlePreviousPage}
                  disabled={!hasPrevious}
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <span className="text-sm">
                  Page {page}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleNextPage}
                  disabled={!hasNext}
                >
                  <ChevronRightIcon className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}

          {/* Actions en masse */}
          {selectedCategories.length > 0 && (
            <div className="flex items-center justify-between p-4 bg-muted/30 border-t">
              <div className="text-sm text-muted-foreground">
                {selectedCategories.length} catégorie(s) sélectionnée(s)
              </div>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setBulkActionDialogOpen(true)}
                >
                  Actions en masse
                </Button>
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={() => setDeleteDialogOpen(true)}
                >
                  <Trash2 className="h-4 w-4 mr-2" />
                  Supprimer
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Dialog: Détails de la catégorie */}
      <Dialog open={viewDialogOpen} onOpenChange={setViewDialogOpen}>
        <DialogContent className="max-w-4xl">
          <DialogHeader>
            <DialogTitle>Détails de la catégorie</DialogTitle>
            <DialogDescription>
              Informations complètes sur la catégorie
            </DialogDescription>
          </DialogHeader>
          
          {selectedCategory && (
            <div className="space-y-6">
              <div className="flex items-start gap-4">
                <div className="flex-shrink-0">
                  <div className="w-16 h-16 rounded-full bg-blue-100 flex items-center justify-center">
                    {getIconForCategory(selectedCategory.name)}
                  </div>
                </div>
                <div className="flex-1">
                  <h3 className="text-2xl font-bold">{selectedCategory.name}</h3>
                  <p className="text-muted-foreground">
                    Créée le {new Date(selectedCategory.created_at).toLocaleDateString('fr-FR')}
                  </p>
                </div>
                <Badge variant="outline" className={
                  selectedCategory.product_count > 0 
                    ? 'bg-green-100 text-green-800 border-green-300'
                    : 'bg-gray-100 text-gray-800 border-gray-300'
                }>
                  {selectedCategory.product_count > 0 ? 'Active' : 'Inactive'}
                </Badge>
              </div>

              <Separator />

              <Tabs defaultValue="infos">
                <TabsList className="grid grid-cols-3 w-full">
                  <TabsTrigger value="infos">Informations</TabsTrigger>
                  <TabsTrigger value="produits">Produits</TabsTrigger>
                  <TabsTrigger value="hierarchie">Hiérarchie</TabsTrigger>
                </TabsList>
                
                <TabsContent value="infos" className="space-y-4 pt-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <FolderOpen className="h-4 w-4 text-muted-foreground" />
                        <span className="text-sm font-medium">Nom complet</span>
                      </div>
                      <p className="font-medium">{selectedCategory.name}</p>
                    </div>
                    
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <Package className="h-4 w-4 text-muted-foreground" />
                        <span className="text-sm font-medium">Nombre de produits</span>
                      </div>
                      <p className="text-2xl font-bold">
                        {selectedCategory.product_count}
                      </p>
                    </div>
                    
                    {selectedCategory.parent && (
                      <div className="space-y-2">
                        <div className="flex items-center gap-2">
                          <Layers className="h-4 w-4 text-muted-foreground" />
                          <span className="text-sm font-medium">Catégorie parente</span>
                        </div>
                        <p className="font-medium">
                          {selectedCategory.parent 
                            ? categories.find(c => c.id === selectedCategory.parent)?.name || `ID: ${selectedCategory.parent}`
                            : "—"}
                        </p>
                      </div>
                    )}
                    
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <Layers className="h-4 w-4 text-muted-foreground" />
                        <span className="text-sm font-medium">Sous-catégories</span>
                      </div>
                      <p className="text-2xl font-bold">
                        {selectedCategory.subcategories_count || 0}
                      </p>
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <h4 className="font-medium">Description</h4>
                    <div className="p-3 border rounded-lg bg-muted/30">
                      <p className="text-sm whitespace-pre-wrap">
                        {selectedCategory.description || "Aucune description"}
                      </p>
                    </div>
                  </div>
                </TabsContent>
                
                <TabsContent value="produits" className="space-y-4 pt-4">
                  <div className="text-center py-8">
                    <Package className="h-12 w-12 mx-auto text-muted-foreground mb-2" />
                    <p className="text-muted-foreground">
                      {selectedCategory.product_count > 0
                        ? `Cette catégorie contient ${selectedCategory.product_count} produits`
                        : "Aucun produit dans cette catégorie"
                      }
                    </p>
                    <Button className="mt-4" variant="outline">
                      Voir tous les produits
                    </Button>
                  </div>
                </TabsContent>
                
                <TabsContent value="hierarchie" className="space-y-4 pt-4">
                  <div className="space-y-2">
                    <h4 className="font-medium">Structure hiérarchique</h4>
                    <div className="p-4 border rounded-lg bg-muted/30">
                      <div className="flex items-center gap-2 mb-2">
                        <FolderOpen className="h-5 w-5 text-blue-600" />
                        <span className="font-medium">{selectedCategory.name}</span>
                        <Badge>{selectedCategory.product_count} produits</Badge>
                      </div>
                      
                      {selectedCategory.subcategories && selectedCategory.subcategories.length > 0 && (
                        <div className="ml-6 border-l-2 border-gray-200 pl-4 space-y-2">
                          {selectedCategory.subcategories.map((subcat) => (
                            <div key={subcat.id} className="flex items-center gap-2">
                              <ChevronRight className="h-4 w-4 text-gray-400" />
                              <FolderOpen className="h-4 w-4 text-gray-500" />
                              <span className="text-sm">{subcat.name}</span>
                              <Badge variant="outline" className="text-xs">0 produits</Badge>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </TabsContent>
              </Tabs>

              <DialogFooter>
                <Button variant="outline" onClick={() => setViewDialogOpen(false)}>
                  Fermer
                </Button>
                <Button onClick={() => {
                  setViewDialogOpen(false);
                  setEditingCategory(selectedCategory);
                  setIsEditDialogOpen(true);
                }}>
                  Modifier
                </Button>
              </DialogFooter>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Dialog de suppression */}
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirmer la suppression</DialogTitle>
            <DialogDescription>
              Êtes-vous sûr de vouloir supprimer {selectedCategories.length} catégorie(s) ?
              Cette action est irréversible.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDeleteDialogOpen(false)}
            >
              Annuler
            </Button>
            <Button
              variant="destructive"
              onClick={handleBulkDelete}
            >
              Supprimer
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Dialog d'actions en masse */}
      <Dialog open={bulkActionDialogOpen} onOpenChange={setBulkActionDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Actions en masse</DialogTitle>
            <DialogDescription>
              Appliquer une action à {selectedCategories.length} catégorie(s) sélectionnée(s)
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4 py-4">
            <div className="grid grid-cols-2 gap-2">
              <Button
                variant="outline"
                className="justify-start"
                onClick={() => setBulkAction('move')}
              >
                <ArrowUpDown className="h-4 w-4 mr-2" />
                Déplacer vers
              </Button>
              
              <Button
                variant="outline"
                className="justify-start"
                onClick={() => setBulkAction('activate')}
              >
                <CheckCircle className="h-4 w-4 mr-2" />
                Activer
              </Button>
              
              <Button
                variant="outline"
                className="justify-start"
                onClick={() => setBulkAction('deactivate')}
              >
                <XCircle className="h-4 w-4 mr-2" />
                Désactiver
              </Button>
              
              <Button
                variant="outline"
                className="justify-start"
                onClick={() => setBulkAction('export')}
              >
                <Download className="h-4 w-4 mr-2" />
                Exporter
              </Button>
            </div>
          </div>
          
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setBulkActionDialogOpen(false)}
            >
              Annuler
            </Button>
            <Button
              onClick={handleBulkAction}
              disabled={!bulkAction}
            >
              Appliquer
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}