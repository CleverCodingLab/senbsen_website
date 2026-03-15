import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Edit, Trash2, ChevronUp, ChevronDown, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from '@/hooks/use-toast';
import { Skeleton } from '@/components/ui/skeleton';
import ConfirmDialog from '@/components/ui/confirm-dialog';
import { ADMIN_API_URL } from '@/lib/config';

interface HomeProductItem {
  id: string;
  productId: string;
  routeSlug?: string | null;
  homeImageUrl: string | null;
  homeImages: string[] | null;
  displayOrder: number;
  product: {
    id: string;
    name: string;
    slug: string;
    category?: { name: string; slug: string } | null;
  };
}

interface ProductOption {
  id: string;
  name: string;
  slug: string;
  category?: { name: string } | null;
}

export default function AdminHomeProducts() {
  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [selectedProductId, setSelectedProductId] = useState('');
  const [routeSlug, setRouteSlug] = useState('');
  const [editingHomeProduct, setEditingHomeProduct] = useState<HomeProductItem | null>(null);
  const [homeImageUrl, setHomeImageUrl] = useState('');
  const [homeImageFile, setHomeImageFile] = useState<File | null>(null);
  const [homeImagePreview, setHomeImagePreview] = useState<string | null>(null);
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const queryClient = useQueryClient();
  const dropdownItemClass = 'hover:bg-accent hover:!text-white focus:bg-accent focus:!text-white data-[highlighted]:bg-accent data-[highlighted]:!text-white';
  const dropdownMenuItemClass = 'hover:bg-accent hover:!text-white focus:bg-accent focus:!text-white data-[highlighted]:bg-accent data-[highlighted]:!text-white';
  const openConfirm = (id: string) => setConfirmId(id);
  const closeConfirm = () => setConfirmId(null);
  const uploadImage = async (file: File): Promise<string> => {
    const formData = new FormData();
    formData.append('image', file);

    const res = await fetch(`${ADMIN_API_URL}/uploads/products/image`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${localStorage.getItem('token')}`,
      },
      body: formData,
    });

    let json: any = null;
    try {
      json = await res.json();
    } catch {
      // ignore json parse error
    }

    if (!res.ok || !json) {
      const message = json?.error || 'Failed to upload image';
      throw new Error(message);
    }

    return json.data?.url || json.url;
  };

  const { data: homeProducts = [], isLoading } = useQuery({
    queryKey: ['admin-home-products'],
    queryFn: async () => {
      const res = await fetch(`${ADMIN_API_URL}/home-products`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
      });
      if (!res.ok) throw new Error('Failed to fetch');
      const json = await res.json();
      return json.data || [];
    },
  });

  const { data: productsData } = useQuery({
    queryKey: ['admin-products-list'],
    queryFn: async () => {
      const res = await fetch(`${ADMIN_API_URL}/products?limit=100`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
      });
      if (!res.ok) throw new Error('Failed to fetch');
      const json = await res.json();
      const d = json.data;
      return (d?.products ?? (Array.isArray(d) ? d : [])) as ProductOption[];
    },
  });

  const products = (productsData || []) as ProductOption[];
  const homeProductIds = new Set(homeProducts.map((hp: HomeProductItem) => hp.productId));
  const availableProducts = products.filter((p) => !homeProductIds.has(p.id));

  const addMutation = useMutation({
    mutationFn: async () => {
      let finalUrl = homeImageUrl.trim() || '';

      if (homeImageFile) {
        finalUrl = await uploadImage(homeImageFile);
      }

      const res = await fetch(`${ADMIN_API_URL}/home-products`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
        body: JSON.stringify({
          productId: selectedProductId,
          routeSlug: routeSlug.trim() || undefined,
          homeImageUrl: finalUrl || undefined,
        }),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || 'Failed to add');
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-home-products'] });
      queryClient.invalidateQueries({ queryKey: ['public-home-products'] });
      setAddDialogOpen(false);
      setSelectedProductId('');
      setRouteSlug('');
      setHomeImageUrl('');
      setHomeImageFile(null);
      setHomeImagePreview(null);
      toast({ title: 'Product added to home' });
    },
    onError: (e: Error) => toast({ title: 'Error', description: e.message, variant: 'destructive' }),
  });

  const updateMutation = useMutation({
    mutationFn: async () => {
      if (!editingHomeProduct) return;
      let finalUrl = homeImageUrl.trim();

      if (homeImageFile) {
        finalUrl = await uploadImage(homeImageFile);
      }

      const res = await fetch(`${ADMIN_API_URL}/home-products/${editingHomeProduct.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
        body: JSON.stringify({
          productId: selectedProductId || editingHomeProduct.productId,
          routeSlug: routeSlug.trim() || null,
          homeImageUrl: finalUrl || null,
        }),
      });
      if (!res.ok) throw new Error('Failed to update');
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-home-products'] });
      queryClient.invalidateQueries({ queryKey: ['public-home-products'] });
      setEditDialogOpen(false);
      setEditingHomeProduct(null);
      setSelectedProductId('');
      setRouteSlug('');
      setHomeImageUrl('');
      setHomeImageFile(null);
      setHomeImagePreview(null);
      toast({ title: 'Home image updated' });
    },
    onError: (e: Error) => toast({ title: 'Error', description: e.message, variant: 'destructive' }),
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await fetch(`${ADMIN_API_URL}/home-products/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
      });
      if (!res.ok) throw new Error('Failed to remove');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-home-products'] });
      queryClient.invalidateQueries({ queryKey: ['public-home-products'] });
      toast({ title: 'Removed from home products' });
    },
    onError: (e: Error) => toast({ title: 'Error', description: e.message, variant: 'destructive' }),
  });

  const reorderMutation = useMutation({
    mutationFn: async (order: { id: string; displayOrder: number }[]) => {
      const res = await fetch(`${ADMIN_API_URL}/home-products/reorder`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
        body: JSON.stringify({ order }),
      });
      if (!res.ok) throw new Error('Failed to reorder');
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-home-products'] });
      queryClient.invalidateQueries({ queryKey: ['public-home-products'] });
      toast({ title: 'Order updated' });
    },
    onError: (e: Error) => toast({ title: 'Error', description: e.message, variant: 'destructive' }),
  });

  const openEdit = (hp: HomeProductItem) => {
    setEditingHomeProduct(hp);
    setSelectedProductId(hp.productId);
    setRouteSlug(hp.routeSlug || hp.product.slug || '');
    setHomeImageUrl(hp.homeImageUrl || '');
    setHomeImageFile(null);
    setHomeImagePreview(hp.homeImageUrl || null);
    setEditDialogOpen(true);
  };

  const handleReorder = (hp: HomeProductItem, dir: 'up' | 'down') => {
    const sorted = [...homeProducts].sort((a, b) => a.displayOrder - b.displayOrder);
    const curIdx = sorted.findIndex((s) => s.id === hp.id);
    if (dir === 'up' && curIdx <= 0) return;
    if (dir === 'down' && curIdx >= sorted.length - 1) return;
    const swapIdx = dir === 'up' ? curIdx - 1 : curIdx + 1;
    [sorted[curIdx], sorted[swapIdx]] = [sorted[swapIdx], sorted[curIdx]];
    const order = sorted.map((item, i) => ({ id: item.id, displayOrder: i }));
    reorderMutation.mutate(order);
  };

  const sortedHomeProducts = [...homeProducts].sort(
    (a: HomeProductItem, b: HomeProductItem) => a.displayOrder - b.displayOrder
  );

  if (isLoading) {
    return <Skeleton className="h-96 w-full" />;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Home Products</h1>
          <p className="text-muted-foreground">
            Products shown on the home page with custom home images (different from product detail page)
          </p>
        </div>
        <Button
          onClick={() => {
            setSelectedProductId('');
            setRouteSlug('');
            setHomeImageUrl('');
            setHomeImageFile(null);
            setHomeImagePreview(null);
            setAddDialogOpen(true);
          }}
          disabled={availableProducts.length === 0}
        >
          <Plus className="w-4 h-4 mr-2" />
          Add Product
        </Button>
      </div>

      <Card>
        <CardHeader>
          <p className="text-sm text-muted-foreground">
            {homeProducts.length} product(s) on home. Use home image URL for the home page display.
          </p>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-12">Order</TableHead>
                <TableHead>Product</TableHead>
                <TableHead>Route Slug</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Home Image</TableHead>
                <TableHead className="w-[140px]">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sortedHomeProducts.map((hp: HomeProductItem, idx) => (
                <TableRow key={hp.id}>
                  <TableCell>
                    <div className="flex items-center gap-0.5">
                      <Button
                        variant="ghost"
                        size="icon"
                        className={`h-7 w-7 ${dropdownMenuItemClass}`}
                        disabled={idx === 0}
                        onClick={() => handleReorder(hp, 'up')}
                      >
                        <ChevronUp className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className={`h-7 w-7 ${dropdownMenuItemClass}`}
                        disabled={idx === sortedHomeProducts.length - 1}
                        onClick={() => handleReorder(hp, 'down')}
                      >
                        <ChevronDown className="w-4 h-4" />
                      </Button>
                    </div>
                  </TableCell>
                  <TableCell className="font-medium">{hp.product.name}</TableCell>
                  <TableCell className="text-muted-foreground">{hp.routeSlug || hp.product.slug}</TableCell>
                  <TableCell className="text-muted-foreground">{hp.product.category?.name || '-'}</TableCell>
                  <TableCell>
                    {hp.homeImageUrl ? (
                      <img
                        src={hp.homeImageUrl}
                        alt={hp.product.name}
                        className="h-12 w-16 object-cover rounded border"
                      />
                    ) : (
                      <span className="text-muted-foreground text-sm">Uses product image</span>
                    )}
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-1">
                      <Button className={dropdownMenuItemClass} variant="ghost" size="icon" onClick={() => openEdit(hp)}>
                        <Edit className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className={`text-destructive ${dropdownMenuItemClass}`}
                        onClick={() => openConfirm(hp.id)}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
              {sortedHomeProducts.length === 0 && (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-12 text-muted-foreground">
                    No home products yet. Add products to display on the home page.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Add dialog */}
      <Dialog open={addDialogOpen} onOpenChange={setAddDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Product to Home</DialogTitle>
            <DialogDescription>Select a product and optionally set a custom home image URL</DialogDescription>
          </DialogHeader>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (selectedProductId) addMutation.mutate();
            }}
            className="space-y-4"
          >
            <div>
              <Label>Product *</Label>
              <Select value={selectedProductId} onValueChange={setSelectedProductId}>
                <SelectTrigger>
                  <SelectValue placeholder="Select product..." />
                </SelectTrigger>
                <SelectContent>
                  {availableProducts.map((p) => (
                    <SelectItem key={p.id} value={p.id} className={dropdownItemClass}>
                      {p.name} {p.category?.name ? `(${p.category.name})` : ''}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Route Slug (optional)</Label>
              <Input
                value={routeSlug}
                onChange={(e) => setRouteSlug(e.target.value)}
                placeholder="product-slug-for-home-route"
              />
              <p className="text-xs text-muted-foreground mt-1">
                If empty, selected product slug will be used.
              </p>
            </div>
            <div>
              <Label>Home Image URL (optional)</Label>
              <Input
                value={homeImageUrl}
                onChange={(e) => setHomeImageUrl(e.target.value)}
                placeholder="https://senbsen.in/storage/uploads/products/Product Home Page.jpg"
              />
              <p className="text-xs text-muted-foreground mt-1">
                Different from product page image. Used only on home section.
              </p>
              <div className="mt-2 space-y-2">
                <Label htmlFor="homeImageFile" className="text-xs text-muted-foreground">
                  Or upload image
                </Label>
                <Input
                  id="homeImageFile"
                  type="file"
                  accept="image/*"
                  className="cursor-pointer file:cursor-pointer"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (!file) {
                      setHomeImageFile(null);
                      setHomeImagePreview(null);
                      return;
                    }
                    setHomeImageFile(file);
                    setHomeImagePreview(URL.createObjectURL(file));
                  }}
                />
                {(homeImagePreview || homeImageUrl) && (
                  <img
                    src={homeImagePreview || homeImageUrl}
                    alt="Home preview"
                    className="mt-2 h-24 w-32 rounded object-cover border"
                  />
                )}
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <Button className={dropdownMenuItemClass} type="button" variant="outline" onClick={() => setAddDialogOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={!selectedProductId || addMutation.isPending} className="bg-accent hover:bg-accent/90">
                {addMutation.isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Adding...
                  </>
                ) : (
                  'Add'
                )}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Edit dialog */}
      <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Home Image</DialogTitle>
            <DialogDescription>
              {editingHomeProduct?.product.name} – Set custom image for home page display
            </DialogDescription>
          </DialogHeader>
          {editingHomeProduct && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                updateMutation.mutate();
              }}
              className="space-y-4"
            >
              <div>
                <Label>Linked Product</Label>
                <Select value={selectedProductId} onValueChange={setSelectedProductId}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select product..." />
                  </SelectTrigger>
                  <SelectContent>
                    {products.map((p) => (
                      <SelectItem key={p.id} value={p.id} className={dropdownItemClass}>
                        {p.name} {p.category?.name ? `(${p.category.name})` : ''}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Route Slug</Label>
                <Input
                  value={routeSlug}
                  onChange={(e) => setRouteSlug(e.target.value)}
                  placeholder="product-slug-for-home-route"
                />
              </div>
              <div>
                <Label>Home Image URL</Label>
                <Input
                  value={homeImageUrl}
                  onChange={(e) => setHomeImageUrl(e.target.value)}
                  placeholder="https://senbsen.in/storage/uploads/products/Product Home Page.jpg"
                />
                <div className="mt-2 space-y-2">
                  <Label htmlFor="editHomeImageFile" className="text-xs text-muted-foreground">
                    Or upload image
                  </Label>
                  <Input
                    id="editHomeImageFile"
                    type="file"
                    accept="image/*"
                    className="cursor-pointer file:cursor-pointer"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (!file) {
                        setHomeImageFile(null);
                        setHomeImagePreview(editingHomeProduct.homeImageUrl || null);
                        return;
                      }
                      setHomeImageFile(file);
                      setHomeImagePreview(URL.createObjectURL(file));
                    }}
                  />
                  {(homeImagePreview || editingHomeProduct.homeImageUrl) && (
                    <img
                      src={homeImagePreview || (editingHomeProduct.homeImageUrl as string)}
                      alt="Home preview"
                      className="mt-2 h-24 w-32 rounded object-cover border"
                    />
                  )}
                </div>
              </div>
              <div className="flex justify-end gap-2">
                <Button className={dropdownMenuItemClass} type="button" variant="outline" onClick={() => setEditDialogOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={updateMutation.isPending} className="bg-accent hover:bg-accent/90">
                  {updateMutation.isPending ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    'Save'
                  )}
                </Button>
              </div>
            </form>
          )}
        </DialogContent>
      </Dialog>
      <ConfirmDialog
        open={!!confirmId}
        title="Remove from home products?"
        description="This will remove the product from the home page list."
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
