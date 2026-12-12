"use client";

import { useState, useEffect, useMemo } from "react";
import { FolderOpen, Package, Layers, Search, RefreshCw, CheckCircle, Loader2, Home, Smartphone, Car, Shirt, Volleyball, Baby, Heart, Briefcase, GraduationCap, Handshake, Apple, PawPrint } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import StatCard from "@/components/admin/StatCard";

// Service API
import { categoriesApi } from "@/services/categoriesApi";
import { CategoryWithCount } from "@/types/categories";

import AddCategoryDialog from '@/components/admin/categories/AddCategoryDialog';
import CategoriesTableCard from '@/components/admin/categories/CategoriesTableCard';
import CategoryDetailsDialog from '@/components/admin/categories/CategoryDetailsDialog';
import DeleteCategoryDialog from '@/components/admin/categories/DeleteCategoryDialog';
import BulkCategoryActionDialog from '@/components/admin/categories/BulkCategoryActionDialog';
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
          <AddCategoryDialog
            categories={categories}
            handleAddCategory={handleAddCategory}
            isAddDialogOpen={isAddDialogOpen}
            newCategory={newCategory}
            setIsAddDialogOpen={setIsAddDialogOpen}
            setNewCategory={setNewCategory}
          />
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
      <CategoriesTableCard
        categories={categories}
        deletingCategory={deletingCategory}
        editingCategory={editingCategory}
        filteredCategories={filteredCategories}
        getIconForCategory={getIconForCategory}
        handleDeleteCategory={handleDeleteCategory}
        handleEditCategory={handleEditCategory}
        handleNextPage={handleNextPage}
        handlePreviousPage={handlePreviousPage}
        handleSelectAll={handleSelectAll}
        handleSelectCategory={handleSelectCategory}
        handleViewCategory={handleViewCategory}
        hasNext={hasNext}
        hasPrevious={hasPrevious}
        isEditDialogOpen={isEditDialogOpen}
        loading={loading}
        page={page}
        pageSize={pageSize}
        selectedCategories={selectedCategories}
        setBulkActionDialogOpen={setBulkActionDialogOpen}
        setDeleteDialogOpen={setDeleteDialogOpen}
        setDeletingCategory={setDeletingCategory}
        setEditingCategory={setEditingCategory}
        setIsEditDialogOpen={setIsEditDialogOpen}
        totalCount={totalCount}
      />

      {/* Dialog: Détails de la catégorie */}
      <CategoryDetailsDialog
        categories={categories}
        getIconForCategory={getIconForCategory}
        selectedCategory={selectedCategory}
        setEditingCategory={setEditingCategory}
        setIsEditDialogOpen={setIsEditDialogOpen}
        setViewDialogOpen={setViewDialogOpen}
        viewDialogOpen={viewDialogOpen}
      />

      {/* Dialog de suppression */}
      <DeleteCategoryDialog
        deleteDialogOpen={deleteDialogOpen}
        handleBulkDelete={handleBulkDelete}
        selectedCategories={selectedCategories}
        setDeleteDialogOpen={setDeleteDialogOpen}
      />

      {/* Dialog d'actions en masse */}
      <BulkCategoryActionDialog
        bulkAction={bulkAction}
        bulkActionDialogOpen={bulkActionDialogOpen}
        handleBulkAction={handleBulkAction}
        selectedCategories={selectedCategories}
        setBulkAction={setBulkAction}
        setBulkActionDialogOpen={setBulkActionDialogOpen}
      />
    </div>
  );
}