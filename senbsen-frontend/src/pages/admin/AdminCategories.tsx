import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Search, MoreHorizontal, Edit, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { toast } from '@/hooks/use-toast';
import { Skeleton } from '@/components/ui/skeleton';
import ConfirmDialog from '@/components/ui/confirm-dialog';
import { ADMIN_API_URL } from '@/lib/config';

interface Category {
  id: string;
  name: string;
  slug: string;
  description?: string | null;
  displayOrder?: number | null;
  _count?: { products: number };
}

export default function AdminCategories() {
  const dropdownItemClass = 'hover:bg-accent hover:!text-white focus:bg-accent focus:!text-white data-[highlighted]:bg-accent data-[highlighted]:!text-white';
  const dropdownMenuItemClass = 'hover:bg-accent hover:!text-white focus:bg-accent focus:!text-white data-[highlighted]:bg-accent data-[highlighted]:!text-white';
  const [search, setSearch] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Partial<Category> | null>(null);
  const [isSlugManuallyEdited, setIsSlugManuallyEdited] = useState(false);
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const queryClient = useQueryClient();
  const openConfirm = (id: string) => setConfirmId(id);
  const closeConfirm = () => setConfirmId(null);

  const slugify = (value: string) =>
    value
      .toLowerCase()
      .trim()
      .replace(/\s+/g, '-')
      .replace(/[^a-z0-9-]/g, '')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '');

  const { data: categories = [], isLoading } = useQuery({
    queryKey: ['admin-categories', search],
    queryFn: async () => {
      const res = await fetch(`${ADMIN_API_URL}/categories`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
      });
      if (!res.ok) throw new Error('Failed to fetch');
      const json = await res.json();
      return json.data || [];
    },
  });

  const filteredCategories = categories.filter(
    (c: Category) =>
      !search ||
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.slug.toLowerCase().includes(search.toLowerCase())
  );
  const getNextDisplayOrder = () => {
    const maxOrder = categories.reduce((max: number, c: Category) => {
      const order = typeof c.displayOrder === 'number' ? c.displayOrder : 0;
      return Math.max(max, order);
    }, -1);
    return maxOrder + 1;
  };

  const saveMutation = useMutation({
    mutationFn: async (cat: Partial<Category>) => {
      const method = cat.id ? 'PUT' : 'POST';
      const url = cat.id ? `${ADMIN_API_URL}/categories/${cat.id}` : `${ADMIN_API_URL}/categories`;
      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
        body: JSON.stringify({
          name: cat.name,
          slug: cat.slug || cat.name?.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, ''),
          description: cat.description || '',
          displayOrder: cat.displayOrder ?? 0,
        }),
      });
      if (!res.ok) throw new Error('Failed to save');
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-categories'] });
      setIsDialogOpen(false);
      setEditingCategory(null);
      toast({ title: editingCategory?.id ? 'Category updated' : 'Category created' });
    },
    onError: (e: Error) => toast({ title: 'Error', description: e.message, variant: 'destructive' }),
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await fetch(`${ADMIN_API_URL}/categories/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
      });
      if (!res.ok) throw new Error('Failed to delete');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-categories'] });
      toast({ title: 'Category deleted' });
    },
    onError: (e: Error) => toast({ title: 'Error', description: e.message, variant: 'destructive' }),
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCategory?.name) return;
    saveMutation.mutate(editingCategory);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Categories</h1>
          <p className="text-muted-foreground">Manage product categories</p>
        </div>
        <Button
          onClick={() => {
            setEditingCategory({ name: '', slug: '', description: '', displayOrder: getNextDisplayOrder() });
            setIsSlugManuallyEdited(false);
            setIsDialogOpen(true);
          }}
        >
          <Plus className="w-4 h-4 mr-2" />
          Add Category
        </Button>
      </div>

      <Card>
        <CardHeader>
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search categories..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10"
            />
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <Skeleton className="h-32 w-full" />
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="h-9 px-3">Name</TableHead>
                  <TableHead className="h-9 px-3">Slug</TableHead>
                  <TableHead className="h-9 px-3">Products</TableHead>
                  <TableHead className="h-9 w-[50px] px-2" />
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredCategories.map((cat: Category) => (
                  <TableRow key={cat.id}>
                    <TableCell className="px-3 py-2 font-medium">{cat.name}</TableCell>
                    <TableCell className="px-3 py-2 text-muted-foreground">{cat.slug}</TableCell>
                    <TableCell className="px-3 py-2">{cat._count?.products ?? 0}</TableCell>
                    <TableCell className="px-2 py-1">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-muted-foreground hover:bg-accent hover:text-white data-[state=open]:bg-accent data-[state=open]:text-white"
                          >
                            <MoreHorizontal className="w-4 h-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem
                            className={dropdownItemClass}
                            onClick={() => {
                              setEditingCategory(cat);
                              setIsSlugManuallyEdited(true);
                              setIsDialogOpen(true);
                            }}
                          >
                            <Edit className="w-4 h-4 mr-2" />
                            Edit
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            className={`text-destructive ${dropdownItemClass}`}
                            onClick={() => openConfirm(cat.id)}
                          >
                            <Trash2 className="w-4 h-4 mr-2" />
                            Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
                {filteredCategories.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={4} className="px-3 py-6 text-center text-muted-foreground">
                      No categories found
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingCategory?.id ? 'Edit Category' : 'Add Category'}</DialogTitle>
            <DialogDescription>Category details</DialogDescription>
          </DialogHeader>
          {editingCategory && (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label htmlFor="name">Name *</Label>
                <Input
                  id="name"
                  value={editingCategory.name || ''}
                  onChange={(e) => {
                    const nextName = e.target.value;
                    setEditingCategory({
                      ...editingCategory,
                      name: nextName,
                      slug: isSlugManuallyEdited ? editingCategory.slug : slugify(nextName),
                    });
                  }}
                  required
                />
              </div>
              <div>
                <Label htmlFor="slug">Slug</Label>
                <Input
                  id="slug"
                  value={editingCategory.slug || ''}
                  onChange={(e) => {
                    setIsSlugManuallyEdited(true);
                    setEditingCategory({ ...editingCategory, slug: slugify(e.target.value) });
                  }}
                />
              </div>
              <div>
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={editingCategory.description || ''}
                  onChange={(e) => setEditingCategory({ ...editingCategory, description: e.target.value })}
                  rows={2}
                />
              </div>
              <div>
                <Label htmlFor="displayOrder">Display Order</Label>
                <Input
                  id="displayOrder"
                  type="number"
                  value={editingCategory.displayOrder ?? 0}
                  onChange={(e) =>
                    setEditingCategory({ ...editingCategory, displayOrder: parseInt(e.target.value) || 0 })
                  }
                />
              </div>
              <div className="flex justify-end gap-2">
                <Button className={dropdownMenuItemClass} type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={saveMutation.isPending} className="bg-accent hover:bg-accent/90">
                  {saveMutation.isPending ? 'Saving...' : 'Save'}
                </Button>
              </div>
            </form>
          )}
        </DialogContent>
      </Dialog>
      <ConfirmDialog
        open={!!confirmId}
        title="Delete category?"
        description="This will permanently remove the category."
        onCancel={closeConfirm}
        onConfirm={() => {
          if (confirmId) {
            deleteMutation.mutate(confirmId);
          }
          closeConfirm();
        }}
      />
    </div>
  );
}
