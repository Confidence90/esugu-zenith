import { useState } from "react";
import { FolderOpen, Plus, Edit, Trash2, Package } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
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
import { Label } from "@/components/ui/label";
import StatCard from "@/components/admin/StatCard";
import { useToast } from "@/hooks/use-toast";

// Mock data
const initialCategories = [
  { id: 1, name: "Électronique", slug: "electronique", products: 245, icon: "📱", active: true },
  { id: 2, name: "Mode & Vêtements", slug: "mode-vetements", products: 380, icon: "👔", active: true },
  { id: 3, name: "Maison & Décoration", slug: "maison-decoration", products: 156, icon: "🏠", active: true },
  { id: 4, name: "Sport & Loisirs", slug: "sport-loisirs", products: 89, icon: "⚽", active: true },
  { id: 5, name: "Beauté & Santé", slug: "beaute-sante", products: 201, icon: "💄", active: true },
  { id: 6, name: "Livres & Média", slug: "livres-media", products: 67, icon: "📚", active: false },
];

export default function Categories() {
  const [categories, setCategories] = useState(initialCategories);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<any>(null);
  const [newCategory, setNewCategory] = useState({ name: "", icon: "📦" });
  const { toast } = useToast();

  const handleAddCategory = () => {
    if (!newCategory.name) {
      toast({
        title: "Erreur",
        description: "Le nom de la catégorie est requis",
        variant: "destructive",
      });
      return;
    }

    const slug = newCategory.name.toLowerCase().replace(/\s+/g, '-');
    setCategories([...categories, {
      id: categories.length + 1,
      name: newCategory.name,
      slug,
      products: 0,
      icon: newCategory.icon,
      active: true,
    }]);

    setNewCategory({ name: "", icon: "📦" });
    setIsAddDialogOpen(false);
    
    toast({
      title: "✅ Catégorie ajoutée",
      description: `La catégorie "${newCategory.name}" a été créée avec succès.`,
    });
  };

  const handleEditCategory = () => {
    if (!editingCategory?.name) return;

    setCategories(categories.map(cat =>
      cat.id === editingCategory.id
        ? { ...cat, name: editingCategory.name, icon: editingCategory.icon }
        : cat
    ));

    setIsEditDialogOpen(false);
    setEditingCategory(null);
    
    toast({
      title: "✅ Catégorie modifiée",
      description: "Les modifications ont été enregistrées.",
    });
  };

  const handleDeleteCategory = (categoryId: number) => {
    const category = categories.find(c => c.id === categoryId);
    if (category && category.products > 0) {
      toast({
        title: "❌ Impossible de supprimer",
        description: "Cette catégorie contient des produits. Supprimez-les d'abord.",
        variant: "destructive",
      });
      return;
    }

    setCategories(categories.filter(c => c.id !== categoryId));
    toast({
      title: "🗑️ Catégorie supprimée",
      description: "La catégorie a été supprimée avec succès.",
    });
  };

  const handleToggleActive = (categoryId: number) => {
    setCategories(categories.map(cat =>
      cat.id === categoryId ? { ...cat, active: !cat.active } : cat
    ));
  };

  const totalProducts = categories.reduce((sum, cat) => sum + cat.products, 0);
  const activeCategories = categories.filter(cat => cat.active).length;

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      {/* En-tête */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground mb-2">Gestion des Catégories</h1>
          <p className="text-muted-foreground">Organisez les produits par catégories</p>
        </div>
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2">
              <Plus className="h-4 w-4" />
              Nouvelle catégorie
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Ajouter une catégorie</DialogTitle>
              <DialogDescription>
                Créez une nouvelle catégorie pour organiser vos produits
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="name">Nom de la catégorie</Label>
                <Input
                  id="name"
                  placeholder="Ex: Électronique"
                  value={newCategory.name}
                  onChange={(e) => setNewCategory({ ...newCategory, name: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="icon">Icône (emoji)</Label>
                <Input
                  id="icon"
                  placeholder="📦"
                  value={newCategory.icon}
                  onChange={(e) => setNewCategory({ ...newCategory, icon: e.target.value })}
                  maxLength={2}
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

      {/* Statistiques */}
      <div className="grid gap-4 md:grid-cols-4">
        <StatCard
          title="Catégories totales"
          value={categories.length.toString()}
          icon={FolderOpen}
          variant="default"
        />
        <StatCard
          title="Catégories actives"
          value={activeCategories.toString()}
          icon={FolderOpen}
          variant="success"
        />
        <StatCard
          title="Produits totaux"
          value={totalProducts.toString()}
          icon={Package}
          variant="default"
        />
        <StatCard
          title="Moyenne/catégorie"
          value={Math.round(totalProducts / categories.length).toString()}
          icon={Package}
          variant="default"
        />
      </div>

      {/* Liste des catégories */}
      <Card className="shadow-md">
        <CardHeader>
          <CardTitle>Liste des catégories</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="rounded-lg border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Catégorie</TableHead>
                  <TableHead>Slug</TableHead>
                  <TableHead>Produits</TableHead>
                  <TableHead>Statut</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {categories.map((category) => (
                  <TableRow key={category.id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <span className="text-2xl">{category.icon}</span>
                        <span className="font-medium">{category.name}</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">{category.slug}</TableCell>
                    <TableCell>
                      <Badge variant="outline">{category.products} produits</Badge>
                    </TableCell>
                    <TableCell>
                      <Badge 
                        variant="outline"
                        className={category.active 
                          ? "bg-green-100 text-green-800" 
                          : "bg-gray-100 text-gray-800"
                        }
                      >
                        {category.active ? "Active" : "Inactive"}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleToggleActive(category.id)}
                        >
                          {category.active ? "Désactiver" : "Activer"}
                        </Button>
                        <Dialog open={isEditDialogOpen && editingCategory?.id === category.id} onOpenChange={(open) => {
                          setIsEditDialogOpen(open);
                          if (!open) setEditingCategory(null);
                        }}>
                          <DialogTrigger asChild>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => setEditingCategory(category)}
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                          </DialogTrigger>
                          <DialogContent>
                            <DialogHeader>
                              <DialogTitle>Modifier la catégorie</DialogTitle>
                            </DialogHeader>
                            <div className="space-y-4 py-4">
                              <div className="space-y-2">
                                <Label htmlFor="edit-name">Nom</Label>
                                <Input
                                  id="edit-name"
                                  value={editingCategory?.name || ""}
                                  onChange={(e) => setEditingCategory({ ...editingCategory, name: e.target.value })}
                                />
                              </div>
                              <div className="space-y-2">
                                <Label htmlFor="edit-icon">Icône</Label>
                                <Input
                                  id="edit-icon"
                                  value={editingCategory?.icon || ""}
                                  onChange={(e) => setEditingCategory({ ...editingCategory, icon: e.target.value })}
                                  maxLength={2}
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
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleDeleteCategory(category.id)}
                          disabled={category.products > 0}
                        >
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      </div>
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
