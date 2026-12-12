import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { type CategoryWithCount } from '@/types/categories';
import { Checkbox } from '@/components/ui/checkbox';
import { ChevronLeft, ChevronRight, ChevronRight as ChevronRightIcon, Edit, Eye, FolderOpen, Trash2 } from 'lucide-react';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Textarea } from '@/components/ui/textarea';

interface CategoriesTableCardProps {
  categories: CategoryWithCount[];
  deletingCategory: CategoryWithCount;
  editingCategory: CategoryWithCount;
  filteredCategories: CategoryWithCount[];
  getIconForCategory: (categoryName: string) => string | number | true | Iterable<React.ReactNode> | JSX.Element;
  handleDeleteCategory: (category: CategoryWithCount) => Promise<void>;
  handleEditCategory: () => Promise<void>;
  handleNextPage: () => void;
  handlePreviousPage: () => void;
  handleSelectAll: () => void;
  handleSelectCategory: (categoryId: number) => void;
  handleViewCategory: (category: CategoryWithCount) => void;
  hasNext: boolean;
  hasPrevious: boolean;
  isEditDialogOpen: boolean;
  loading: boolean;
  page: number;
  pageSize: number;
  selectedCategories: number[];
  setBulkActionDialogOpen: React.Dispatch<React.SetStateAction<boolean>>;
  setDeleteDialogOpen: React.Dispatch<React.SetStateAction<boolean>>;
  setDeletingCategory: React.Dispatch<React.SetStateAction<CategoryWithCount>>;
  setEditingCategory: React.Dispatch<React.SetStateAction<CategoryWithCount>>;
  setIsEditDialogOpen: React.Dispatch<React.SetStateAction<boolean>>;
  totalCount: number;
}

export default function CategoriesTableCard({ categories, deletingCategory, editingCategory, filteredCategories, getIconForCategory, handleDeleteCategory, handleEditCategory, handleNextPage, handlePreviousPage, handleSelectAll, handleSelectCategory, handleViewCategory, hasNext, hasPrevious, isEditDialogOpen, loading, page, pageSize, selectedCategories, setBulkActionDialogOpen, setDeleteDialogOpen, setDeletingCategory, setEditingCategory, setIsEditDialogOpen, totalCount }: CategoriesTableCardProps) {
  return (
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
  );
}
