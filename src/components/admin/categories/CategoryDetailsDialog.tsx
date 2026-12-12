import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ChevronRight, FolderOpen, Layers, Package } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import type { CategoryWithCount } from '@/types/categories';

interface CategoryDetailsDialogProps {
  categories: CategoryWithCount[];
  getIconForCategory: (categoryName: string) => string | number | true | Iterable<React.ReactNode> | JSX.Element;
  selectedCategory: CategoryWithCount;
  setEditingCategory: React.Dispatch<React.SetStateAction<CategoryWithCount>>;
  setIsEditDialogOpen: React.Dispatch<React.SetStateAction<boolean>>;
  setViewDialogOpen: React.Dispatch<React.SetStateAction<boolean>>;
  viewDialogOpen: boolean;
}

export default function CategoryDetailsDialog({ categories, getIconForCategory, selectedCategory, setEditingCategory, setIsEditDialogOpen, setViewDialogOpen, viewDialogOpen }: CategoryDetailsDialogProps) {
  return (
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
  );
}
