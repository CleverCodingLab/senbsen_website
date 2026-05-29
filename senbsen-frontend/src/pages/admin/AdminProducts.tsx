import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Search, MoreHorizontal, Edit, Trash2, Eye, EyeOff, RotateCcw } from 'lucide-react';
import { format } from 'date-fns/format';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from '@/hooks/use-toast';
import { Skeleton } from '@/components/ui/skeleton';
import ConfirmDialog from '@/components/ui/confirm-dialog';
import { RichTextEditor } from '@/components/admin/RichTextEditor';

import { ADMIN_API_URL } from '@/lib/config';

interface Product {
  id: string;
  name: string;
  slug: string;
  shortDescription: string | null;
  fullDescription: string | null;
  imageUrl: string | null;
  images?: string[] | null;
  pdfUrl?: string | null;
  videoUrl?: string | null;
  features?: string[] | null;
  categoryId: string | null;
  isActive: boolean | null;
  isFeatured: boolean | null;
  displayOrder: number | null;
  createdAt: string;
}

interface Category {
  id: string;
  name: string;
}

const emptyProduct = {
  name: '',
  slug: '',
  shortDescription: '',
  fullDescription: '',
  imageUrl: '',
  images: [] as string[],
  pdfUrl: '',
  videoUrl: '',
  features: [] as string[],
  categoryId: '',
  isActive: true,
  isFeatured: false,
  displayOrder: 0,
};

export default function AdminProducts() {
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [createdSort, setCreatedSort] = useState<'none' | 'asc' | 'desc'>('none');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Partial<Product> | null>(null);
  const [isSlugManuallyEdited, setIsSlugManuallyEdited] = useState(false);
  const [featuresText, setFeaturesText] = useState('');
  const [mainImageFile, setMainImageFile] = useState<File | null>(null);
  const [mainImagePreview, setMainImagePreview] = useState<string | null>(null);
  const [thumbFiles, setThumbFiles] = useState<File[]>([]);
  const [thumbPreviews, setThumbPreviews] = useState<string[]>([]);
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [pdfFileName, setPdfFileName] = useState<string | null>(null);
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const queryClient = useQueryClient();
  const dropdownItemClass = 'hover:bg-accent hover:!text-white focus:bg-accent focus:!text-white data-[highlighted]:bg-accent data-[highlighted]:!text-white';
  const dropdownMenuItemClass = 'hover:bg-accent hover:!text-white focus:bg-accent focus:!text-white data-[highlighted]:bg-accent data-[highlighted]:!text-white';
  const openConfirm = (id: string) => setConfirmId(id);
  const closeConfirm = () => setConfirmId(null);

  const getFileNameFromUrl = (value?: string | null) => {
    if (!value) return '';
    try {
      const parsed = new URL(value);
      const last = parsed.pathname.split('/').pop();
      return decodeURIComponent(last || value);
    } catch {
      const last = value.split('/').pop();
      return decodeURIComponent(last || value);
    }
  };
  const slugify = (value: string) =>
    value
      .toLowerCase()
      .trim()
      .replace(/\s+/g, '-')
      .replace(/[^a-z0-9-]/g, '')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '');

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

  const uploadPdf = async (file: File): Promise<string> => {
    const formData = new FormData();
    formData.append('file', file);

    const res = await fetch(`${ADMIN_API_URL}/uploads/products/pdf`, {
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
      const message = json?.error || 'Failed to upload PDF';
      throw new Error(message);
    }

    return json.data?.url || json.url;
  };

  const { data: productsData, isLoading } = useQuery({
    queryKey: ['admin-products', search],
    queryFn: async () => {
      const response = await fetch(`${ADMIN_API_URL}/products?search=${search}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
      });
      if (!response.ok) {
        throw new Error('Network response was not ok');
      }
      const data = await response.json();
      // Transform API response to camelCase
      const transformedProducts = data.data.products.map((product: any) => ({
        ...product,
        imageUrl: product.imageUrl ?? product.image_url,
        images: product.images ?? [],
        pdfUrl: product.pdfUrl ?? product.pdf_url ?? null,
        videoUrl: product.videoUrl ?? product.video_url ?? null,
        features: product.features ?? [],
        categoryId: product.categoryId ?? product.category_id,
        isActive: product.isActive ?? product.is_active,
        isFeatured: product.isFeatured ?? product.is_featured,
        displayOrder: product.displayOrder ?? product.display_order,
        createdAt: product.createdAt,
      }));
      return {
        ...data.data,
        products: transformedProducts,
      };
    },
  });

  const { data: categories } = useQuery({
    queryKey: ['admin-categories-list'],
    queryFn: async () => {
      const response = await fetch(`${ADMIN_API_URL}/products/categories/list`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
      });
      if (!response.ok) {
        throw new Error('Network response was not ok');
      }
      const data = await response.json();
      return data.data;
    },
  });

  const filteredProducts = (productsData?.products || [])
    .filter((product: Product) => {
      if (categoryFilter !== 'all' && product.categoryId !== categoryFilter) return false;
      return true;
    })
    .sort((a: Product, b: Product) => {
      if (createdSort === 'none') return 0;
      const at = new Date(a.createdAt).getTime();
      const bt = new Date(b.createdAt).getTime();
      return createdSort === 'asc' ? at - bt : bt - at;
    });

  const saveMutation = useMutation({
    mutationFn: async (product: Partial<Product>) => {
      const method = product.id ? 'PUT' : 'POST';
      const url = product.id ? `${ADMIN_API_URL}/products/${product.id}` : `${ADMIN_API_URL}/products`;

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
        body: JSON.stringify(product),
      });

      if (!response.ok) {
        throw new Error('Network response was not ok');
      }
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-products'] });
      setIsDialogOpen(false);
      setEditingProduct(null);
      toast({ title: editingProduct?.id ? 'Product updated' : 'Product created' });
    },
    onError: (err: Error) => {
      toast({ title: 'Error saving product', description: err.message, variant: 'destructive' });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const response = await fetch(`${ADMIN_API_URL}/products/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
      });
      if (!response.ok) {
        throw new Error('Network response was not ok');
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-products'] });
      toast({ title: 'Product deleted' });
    },
    onError: () => {
      toast({ title: 'Error deleting product', variant: 'destructive' });
    },
  });

  const toggleActiveMutation = useMutation({
    mutationFn: async ({ id, isActive }: { id: string; isActive: boolean }) => {
      const response = await fetch(`${ADMIN_API_URL}/products/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
        body: JSON.stringify({ is_active: isActive }),
      });
      if (!response.ok) {
        throw new Error('Network response was not ok');
      }
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-products'] });
      toast({ title: 'Product visibility updated' });
    },
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct) return;

    try {
      // Auto-generate slug if not provided
      const slug =
        editingProduct.slug ||
        editingProduct.name
          ?.toLowerCase()
          .replace(/\s+/g, '-')
          .replace(/[^a-z0-9-]/g, '');

      let images: string[] = Array.isArray(editingProduct.images)
        ? [...editingProduct.images]
        : editingProduct.images
          ? String(editingProduct.images)
            .split('\n')
            .map((s) => s.trim())
            .filter(Boolean)
          : [];

      // If new thumbnail files selected, upload them (max 4) and use those URLs
      if (thumbFiles.length) {
        const uploadedThumbUrls: string[] = [];
        for (const file of thumbFiles.slice(0, 4)) {
          const url = await uploadImage(file);
          uploadedThumbUrls.push(url);
        }
        images = uploadedThumbUrls;
      }

      let imageUrl: string | null =
        editingProduct.imageUrl || (images.length ? images[0] : null);

      // If a new main image file is selected, upload and override imageUrl
      if (mainImageFile) {
        imageUrl = await uploadImage(mainImageFile);
      }

      let pdfUrl: string | null = editingProduct.pdfUrl || null;
      if (pdfFile) {
        pdfUrl = await uploadPdf(pdfFile);
      }

      const features = featuresText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean);

      const productToSave = {
        ...editingProduct,
        slug,
        categoryId: editingProduct.categoryId || null,
        imageUrl,
        images,
        pdfUrl,
        videoUrl: editingProduct.videoUrl || null,
        features,
        isActive: editingProduct.isActive,
        isFeatured: editingProduct.isFeatured,
        displayOrder: editingProduct.displayOrder || 0,
      };

      saveMutation.mutate(productToSave);
    } catch (err) {
      toast({
        title: 'Error uploading images',
        description: (err as Error).message,
        variant: 'destructive',
      });
    }
  };

  const openNewProductDialog = () => {
    setEditingProduct(emptyProduct);
    setIsSlugManuallyEdited(false);
    setFeaturesText('');
    setMainImageFile(null);
    setMainImagePreview(null);
    setThumbFiles([]);
    setThumbPreviews([]);
    setPdfFile(null);
    setPdfFileName(null);
    setIsDialogOpen(true);
  };

  const openEditDialog = (product: Product) => {
    setEditingProduct({
      ...product,
      images: product.images ?? (product.imageUrl ? [product.imageUrl] : []),
      features: product.features ?? [],
    });
    setIsSlugManuallyEdited(true);
    setFeaturesText((product.features || []).join('\n'));
    setMainImageFile(null);
    setMainImagePreview(null);
    setThumbFiles([]);
    setThumbPreviews([]);
    setPdfFile(null);
    setPdfFileName(null);
    setIsDialogOpen(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Products</h1>
          <p className="text-muted-foreground">Manage your product catalog</p>
        </div>
        <Button onClick={openNewProductDialog}>
          <Plus className="w-4 h-4 mr-2" />
          Add Product
        </Button>
      </div>

      <Card>
        <CardHeader>
          <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
            <div className="relative md:col-span-2">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search products..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={categoryFilter} onValueChange={setCategoryFilter}>
              <SelectTrigger className="h-10">
                <SelectValue placeholder="All Categories" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all" className={dropdownItemClass}>All Categories</SelectItem>
                {categories?.map((cat) => (
                  <SelectItem key={cat.id} value={cat.id} className={dropdownItemClass}>
                    {cat.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={createdSort} onValueChange={(v) => setCreatedSort(v as 'none' | 'asc' | 'desc')}>
              <SelectTrigger className="h-10">
                <SelectValue placeholder="Date: Default" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none" className={dropdownItemClass}>Date: Default</SelectItem>
                <SelectItem value="desc" className={dropdownItemClass}>Date: Newest first</SelectItem>
                <SelectItem value="asc" className={dropdownItemClass}>Date: Oldest first</SelectItem>
              </SelectContent>
            </Select>
            <button
              type="button"
              aria-label="Reset filters"
              title="Reset filters"
              className="h-10 w-10 inline-flex items-center justify-center rounded-md border border-input bg-background text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
              onClick={() => {
                setSearch('');
                setCategoryFilter('all');
                setCreatedSort('none');
              }}
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-4">
              {[...Array(5)].map((_, i) => (
                <Skeleton key={i} className="h-12 w-full" />
              ))}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Product</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Featured</TableHead>
                    <TableHead>Order</TableHead>
                    <TableHead>Created</TableHead>
                    <TableHead className="w-[50px]"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredProducts.map((product) => (
                    <TableRow key={product.id}>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          {product.imageUrl && (
                            <img
                              src={product.imageUrl}
                              alt={product.name}
                              className="w-10 h-10 object-cover rounded"
                            />
                          )}
                          <div>
                            <p className="font-medium">{product.name}</p>
                            <p className="text-sm text-muted-foreground">{product.slug}</p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        {categories?.find(c => c.id === product.categoryId)?.name || '-'}
                      </TableCell>
                      <TableCell>
                        <span className={`inline-flex text-xs px-2 py-1 rounded-full ${product.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'
                          }`}>
                          {product.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </TableCell>
                      <TableCell>
                        {product.isFeatured && (
                          <span className="text-xs bg-amber-100 text-amber-700 px-2 py-1 rounded-full">
                            Featured
                          </span>
                        )}
                      </TableCell>
                      <TableCell>{product.displayOrder || 0}</TableCell>
                      <TableCell className="text-muted-foreground">
                        {format(new Date(product.createdAt), 'MMM d, yyyy')}
                      </TableCell>
                      <TableCell>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="text-muted-foreground hover:bg-accent hover:text-white data-[state=open]:bg-accent data-[state=open]:text-white"
                            >
                              <MoreHorizontal className="w-4 h-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem className={dropdownMenuItemClass} onClick={() => openEditDialog(product)}>
                              <Edit className="w-4 h-4 mr-2" />
                              Edit
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              className={dropdownMenuItemClass}
                              onClick={() => toggleActiveMutation.mutate({
                                id: product.id,
                                isActive: !product.isActive
                              })}
                            >
                              {product.isActive ? (
                                <>
                                  <EyeOff className="w-4 h-4 mr-2" />
                                  Deactivate
                                </>
                              ) : (
                                <>
                                  <Eye className="w-4 h-4 mr-2" />
                                  Activate
                                </>
                              )}
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              className={`text-destructive ${dropdownMenuItemClass}`}
                              onClick={() => openConfirm(product.id)}
                            >
                              <Trash2 className="w-4 h-4 mr-2" />
                              Delete
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))}
                  {!filteredProducts.length && (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                        No products found
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Product Form Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingProduct?.id ? 'Edit Product' : 'Add Product'}</DialogTitle>
            <DialogDescription>Fill in the product details</DialogDescription>
          </DialogHeader>
          {editingProduct && (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2 sm:col-span-1">
                  <Label htmlFor="name">Name *</Label>
                  <Input
                    id="name"
                    value={editingProduct.name || ''}
                    onChange={(e) => {
                      const nextName = e.target.value;
                      setEditingProduct({
                        ...editingProduct,
                        name: nextName,
                        slug: isSlugManuallyEdited ? editingProduct.slug : slugify(nextName),
                      });
                    }}
                    required
                  />
                </div>
                <div className="col-span-2 sm:col-span-1">
                  <Label htmlFor="slug">Slug</Label>
                  <Input
                    id="slug"
                    value={editingProduct.slug || ''}
                    onChange={(e) => {
                      setIsSlugManuallyEdited(true);
                      setEditingProduct({ ...editingProduct, slug: slugify(e.target.value) });
                    }}
                    placeholder="auto-generated if empty"
                  />
                </div>
                <div className="col-span-2">
                  <Label htmlFor="shortDescription">Short Description</Label>
                  <Textarea
                    id="shortDescription"
                    value={editingProduct.shortDescription || ''}
                    onChange={(e) => setEditingProduct({ ...editingProduct, shortDescription: e.target.value })}
                    rows={2}
                  />
                </div>
                <div className="col-span-2">
                  <Label htmlFor="fullDescription">Full Description</Label>
                  <p className="text-xs text-muted-foreground mb-2">
                    Use the toolbar for bold, italic, bullet lists, and numbered lists.
                  </p>
                  <RichTextEditor
                    id="fullDescription"
                    value={editingProduct.fullDescription || ''}
                    onChange={(html) =>
                      setEditingProduct({ ...editingProduct, fullDescription: html })
                    }
                    placeholder="Describe the product. Use lists and formatting as needed."
                  />
                </div>
                <div className="col-span-2 sm:col-span-1">
                  <Label htmlFor="imageUrl">Main Image URL</Label>
                  <Input
                    id="imageUrl"
                    value={editingProduct.imageUrl || ''}
                    onChange={(e) => setEditingProduct({ ...editingProduct, imageUrl: e.target.value })}
                    placeholder="Primary product image"
                  />
                  <div className="mt-2 space-y-2">
                    <Label htmlFor="mainImageFile" className="text-xs text-muted-foreground">
                      Or upload main image
                    </Label>
                    <Input
                      id="mainImageFile"
                      type="file"
                      accept="image/*"
                      className="cursor-pointer file:cursor-pointer"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (!file) {
                          setMainImageFile(null);
                          setMainImagePreview(null);
                          return;
                        }
                        setMainImageFile(file);
                        setMainImagePreview(URL.createObjectURL(file));
                      }}
                    />
                    {(mainImagePreview || editingProduct.imageUrl) && (
                      <img
                        src={mainImagePreview || (editingProduct.imageUrl as string)}
                        alt="Main preview"
                        className="mt-2 h-24 w-24 rounded object-cover border"
                      />
                    )}
                  </div>
                </div>
                <div className="col-span-2 sm:col-span-1">
                  <Label htmlFor="pdfUrl">PDF Brochure URL</Label>
                  <Input
                    id="pdfUrl"
                    value={editingProduct.pdfUrl || ''}
                    onChange={(e) => setEditingProduct({ ...editingProduct, pdfUrl: e.target.value })}
                    placeholder="Link to product brochure"
                  />
                  <div className="mt-2 space-y-2">
                    <Label htmlFor="pdfFile" className="text-xs text-muted-foreground">
                      Or upload brochure PDF
                    </Label>
                    <Input
                      id="pdfFile"
                      type="file"
                      accept="application/pdf"
                      className="cursor-pointer file:cursor-pointer"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (!file) {
                          setPdfFile(null);
                          setPdfFileName(null);
                          return;
                        }
                        setPdfFile(file);
                        setPdfFileName(file.name);
                      }}
                    />
                    {(pdfFileName || editingProduct.pdfUrl) && (
                      <p
                        className="mt-1 max-w-full truncate text-xs text-muted-foreground"
                        title={pdfFileName || editingProduct.pdfUrl || ''}
                      >
                        {pdfFileName || getFileNameFromUrl(editingProduct.pdfUrl)}
                      </p>
                    )}
                  </div>
                </div>
                <div className="col-span-2 sm:col-span-1">
                  <Label htmlFor="videoUrl">Video URL (YouTube embed)</Label>
                  <Input
                    id="videoUrl"
                    value={editingProduct.videoUrl || ''}
                    onChange={(e) => setEditingProduct({ ...editingProduct, videoUrl: e.target.value })}
                    placeholder="https://www.youtube.com/embed/..."
                  />
                </div>
                <div className="col-span-2">
                  <Label htmlFor="images">Thumbnail image URLs (one per line, max 4)</Label>
                  <Textarea
                    id="images"
                    value={(editingProduct.images || []).join('\n')}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        images: e.target.value.split('\n'),
                      })
                    }
                    rows={2}
                    placeholder="One thumbnail URL per line (max 4)"
                  />
                  <div className="mt-2 space-y-2">
                    <Label htmlFor="thumbFiles" className="text-xs text-muted-foreground">
                      Or upload up to 4 thumbnail images
                    </Label>
                    <Input
                      id="thumbFiles"
                      type="file"
                      accept="image/*"
                      multiple
                      className="cursor-pointer file:cursor-pointer"
                      onChange={(e) => {
                        const files = Array.from(e.target.files || []).slice(0, 4);
                        setThumbFiles(files);
                        setThumbPreviews(files.map((file) => URL.createObjectURL(file)));
                      }}
                    />
                    {!!thumbPreviews.length && (
                      <div className="mt-2 flex flex-wrap gap-2">
                        {thumbPreviews.map((src, idx) => (
                          <img
                            key={idx}
                            src={src}
                            alt={`Thumbnail ${idx + 1}`}
                            className="h-16 w-16 rounded object-cover border"
                          />
                        ))}
                      </div>
                    )}
                  </div>
                </div>
                <div className="col-span-2">
                  <Label htmlFor="features">Features (one per line)</Label>
                  <Textarea
                    id="features"
                    value={featuresText}
                    onChange={(e) => setFeaturesText(e.target.value)}
                    rows={4}
                    placeholder="One feature per line"
                  />
                </div>
                <div className="col-span-2 sm:col-span-1">
                  <Label htmlFor="category">Category</Label>
                  <Select
                    value={editingProduct.categoryId || ''}
                    onValueChange={(value) => setEditingProduct({ ...editingProduct, categoryId: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent>
                      {categories?.map((cat) => (
                        <SelectItem key={cat.id} value={cat.id} className={dropdownItemClass}>
                          {cat.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="col-span-2 sm:col-span-1">
                  <Label htmlFor="displayOrder">Display Order</Label>
                  <Input
                    id="displayOrder"
                    type="number"
                    value={editingProduct.displayOrder || 0}
                    onChange={(e) => setEditingProduct({ ...editingProduct, displayOrder: parseInt(e.target.value) || 0 })}
                  />
                </div>
                <div className="col-span-2 flex gap-6">
                  <div className="flex items-center gap-2">
                    <Switch
                      id="isActive"
                      checked={editingProduct.isActive ?? true}
                      onCheckedChange={(checked) => setEditingProduct({ ...editingProduct, isActive: checked })}
                    />
                    <Label htmlFor="isActive">Active</Label>
                  </div>
                  <div className="flex items-center gap-2">
                    <Switch
                      id="isFeatured"
                      checked={editingProduct.isFeatured ?? false}
                      onCheckedChange={(checked) => setEditingProduct({ ...editingProduct, isFeatured: checked })}
                    />
                    <Label htmlFor="isFeatured">Featured</Label>
                  </div>
                </div>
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
        title="Delete product?"
        description="This will permanently remove the product."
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
