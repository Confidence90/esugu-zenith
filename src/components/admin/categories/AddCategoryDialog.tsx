import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Plus } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import type { CategoryWithCount } from '@/types/categories';

interface AddCategoryDialogProps {
  categories: CategoryWithCount[];
  handleAddCategory: () => Promise<void>;
  isAddDialogOpen: boolean;
  newCategory: { name: string; description: string; parent: number | null; };
  setIsAddDialogOpen: React.Dispatch<React.SetStateAction<boolean>>;
  setNewCategory: React.Dispatch<React.SetStateAction<{ name: string; description: string; parent: number | null; }>>;
}

export default function AddCategoryDialog({ categories, handleAddCategory, isAddDialogOpen, newCategory, setIsAddDialogOpen, setNewCategory }: AddCategoryDialogProps) {
  return (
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
  );
}
