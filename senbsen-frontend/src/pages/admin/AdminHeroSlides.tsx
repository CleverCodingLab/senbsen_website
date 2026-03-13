import { useEffect, useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, Edit, Trash2, ChevronUp, ChevronDown, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { toast } from '@/hooks/use-toast';
import { Skeleton } from '@/components/ui/skeleton';
import { ADMIN_API_URL } from '@/lib/config';

type HeroSlideType = 'image' | 'video';

export interface HeroSlide {
  id: string;
  type: HeroSlideType;
  title?: string;
  subtitle?: string;
  cta: string;
  ctaLink: string;
  videoUrl?: string;
  mobileVideoUrl?: string;
  imageUrl?: string;
  mobileImgUrl?: string;
  isActive?: boolean;
  displayOrder?: number;
}

const newSlide = (): HeroSlide => ({
  id: crypto.randomUUID(),
  type: 'image',
  title: '',
  subtitle: '',
  cta: 'Explore Products',
  ctaLink: '/products',
  imageUrl: '',
  mobileImgUrl: '',
  isActive: true,
  displayOrder: 0,
});

function normalizeSlides(value: unknown): HeroSlide[] {
  if (!Array.isArray(value)) return [];
  return value
    .map<HeroSlide>((slide: unknown, idx: number) => {
      const s = slide && typeof slide === 'object' ? (slide as Record<string, unknown>) : {};
      const slideType: HeroSlideType = s.type === 'video' ? 'video' : 'image';
      return {
        id: String(s.id ?? idx + 1),
        type: slideType,
        title: typeof s.title === 'string' ? s.title : '',
        subtitle: typeof s.subtitle === 'string' ? s.subtitle : '',
        cta: typeof s.cta === 'string' ? s.cta : 'Explore Products',
        ctaLink: typeof s.ctaLink === 'string' ? s.ctaLink : '/products',
        videoUrl: typeof s.videoUrl === 'string' ? s.videoUrl : undefined,
        mobileVideoUrl: typeof s.mobileVideoUrl === 'string' ? s.mobileVideoUrl : undefined,
        imageUrl: typeof s.imageUrl === 'string' ? s.imageUrl : undefined,
        mobileImgUrl: typeof s.mobileImgUrl === 'string' ? s.mobileImgUrl : undefined,
        isActive: typeof s.isActive === 'boolean' ? s.isActive : true,
        displayOrder: Number.isFinite(Number(s.displayOrder)) ? Number(s.displayOrder) : idx,
      };
    })
    .sort((a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0));
}

export default function AdminHeroSlides() {
  const queryClient = useQueryClient();
  const [slides, setSlides] = useState<HeroSlide[]>([]);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<HeroSlide | null>(null);
  const [desktopImageFile, setDesktopImageFile] = useState<File | null>(null);
  const [desktopImagePreview, setDesktopImagePreview] = useState<string | null>(null);
  const [mobileImageFile, setMobileImageFile] = useState<File | null>(null);
  const [mobileImagePreview, setMobileImagePreview] = useState<string | null>(null);
  const [desktopVideoFile, setDesktopVideoFile] = useState<File | null>(null);
  const [desktopVideoFileName, setDesktopVideoFileName] = useState<string | null>(null);
  const [mobileVideoFile, setMobileVideoFile] = useState<File | null>(null);
  const [mobileVideoFileName, setMobileVideoFileName] = useState<string | null>(null);
  const dropdownItemClass = 'hover:bg-accent hover:!text-white focus:bg-accent focus:!text-white data-[highlighted]:bg-accent data-[highlighted]:!text-white';
  const dropdownMenuItemClass = 'hover:bg-accent hover:!text-white focus:bg-accent focus:!text-white data-[highlighted]:bg-accent data-[highlighted]:!text-white';

  const { data, isLoading } = useQuery({
    queryKey: ['admin-settings-hero-slides'],
    queryFn: async () => {
      const res = await fetch(`${ADMIN_API_URL}/settings`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
      });
      if (!res.ok) throw new Error('Failed to fetch');
      const json = await res.json();
      return json.data || {};
    },
  });

  useEffect(() => {
    const settingsData = data && typeof data === 'object' ? (data as Record<string, unknown>) : {};
    setSlides(normalizeSlides(settingsData.hero_slides));
    setDesktopImageFile(null);
    setDesktopImagePreview(null);
    setMobileImageFile(null);
    setMobileImagePreview(null);
    setDesktopVideoFile(null);
    setDesktopVideoFileName(null);
    setMobileVideoFile(null);
    setMobileVideoFileName(null);
  }, [data]);

  const uploadImage = async (file: File): Promise<string> => {
    const formData = new FormData();
    formData.append('image', file);

    const res = await fetch(`${ADMIN_API_URL}/uploads/image`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${localStorage.getItem('token')}`,
      },
      body: formData,
    });

    type UploadResponse = { error?: string; url?: string; data?: { url?: string } };
    let json: UploadResponse | null = null;
    try {
      json = (await res.json()) as UploadResponse;
    } catch {
      // ignore json parse error
    }

    if (!res.ok || !json) {
      const message = json?.error || 'Failed to upload image';
      throw new Error(message);
    }

    const rawUrl = json.data?.url || json.url;
    const fileName = String(rawUrl || '').split('/').pop()?.split('?')[0];
    if (!fileName) return rawUrl;
    const apiOrigin = new URL(ADMIN_API_URL).origin;
    return `${apiOrigin}/storage/uploads/products/${encodeURIComponent(fileName)}`;
  };

  const uploadVideo = async (file: File): Promise<string> => {
    const formData = new FormData();
    formData.append('video', file);

    const res = await fetch(`${ADMIN_API_URL}/uploads/video`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${localStorage.getItem('token')}`,
      },
      body: formData,
    });

    type UploadResponse = { error?: string; url?: string; data?: { url?: string } };
    let json: UploadResponse | null = null;
    try {
      json = (await res.json()) as UploadResponse;
    } catch {
      // ignore json parse error
    }

    if (!res.ok || !json) {
      const message = json?.error || 'Failed to upload video';
      throw new Error(message);
    }

    const rawUrl = json.data?.url || json.url;
    const fileName = String(rawUrl || '').split('/').pop()?.split('?')[0];
    if (!fileName) return rawUrl;
    const apiOrigin = new URL(ADMIN_API_URL).origin;
    return `${apiOrigin}/storage/uploads/products/videos/${encodeURIComponent(fileName)}`;
  };

  const activeSlides = useMemo(() => slides.filter((s) => s.isActive !== false), [slides]);

  const saveMutation = useMutation({
    mutationFn: async (next: HeroSlide[]) => {
      const payload = next
        .map((s, idx) => ({ ...s, displayOrder: idx }))
        .map(({ displayOrder, ...rest }) => ({ ...rest, displayOrder }));
      const res = await fetch(`${ADMIN_API_URL}/settings`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
        body: JSON.stringify({ hero_slides: payload }),
      });
      if (!res.ok) throw new Error('Failed to save');
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-settings-hero-slides'] });
    },
  });

  const persistSlides = async (next: HeroSlide[], successTitle: string) => {
    const normalized = next.map((slide, idx) => ({ ...slide, displayOrder: idx }));
    setSlides(normalized);

    try {
      await saveMutation.mutateAsync(normalized);
      toast({ title: successTitle });
      return true;
    } catch (e) {
      toast({
        title: 'Error',
        description: (e as Error).message || 'Failed to save',
        variant: 'destructive',
      });
      queryClient.invalidateQueries({ queryKey: ['admin-settings-hero-slides'] });
      return false;
    }
  };

  const openCreate = () => {
    setEditing(newSlide());
    setDesktopImageFile(null);
    setDesktopImagePreview(null);
    setMobileImageFile(null);
    setMobileImagePreview(null);
    setDesktopVideoFile(null);
    setDesktopVideoFileName(null);
    setMobileVideoFile(null);
    setMobileVideoFileName(null);
    setDialogOpen(true);
  };

  const openEdit = (slide: HeroSlide) => {
    setEditing({ ...slide });
    setDesktopImageFile(null);
    setDesktopImagePreview(slide.imageUrl ?? null);
    setMobileImageFile(null);
    setMobileImagePreview(slide.mobileImgUrl ?? null);
    setDesktopVideoFile(null);
    setDesktopVideoFileName(null);
    setMobileVideoFile(null);
    setMobileVideoFileName(null);
    setDialogOpen(true);
  };

  const move = async (idx: number, dir: -1 | 1) => {
    const next = [...slides];
    const target = idx + dir;
    if (target < 0 || target >= next.length) return;
    const tmp = next[idx];
    next[idx] = next[target];
    next[target] = tmp;
    await persistSlides(next, 'Slide order updated');
  };

  const remove = async (id: string) => {
    const next = slides.filter((s) => s.id !== id);
    await persistSlides(next, 'Slide removed');
  };

  const upsert = async (slide: HeroSlide) => {
    const idx = slides.findIndex((s) => s.id === slide.id);
    const next = idx === -1 ? [...slides, slide] : slides.map((s) => (s.id === slide.id ? slide : s));
    return persistSlides(next, idx === -1 ? 'Slide added' : 'Slide updated');
  };

  if (isLoading) return <Skeleton className="h-96 w-full" />;

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Hero Slides</h1>
          <p className="text-muted-foreground">Manage the home page hero banners (images/videos).</p>
        </div>
        <div className="flex gap-2">
          <Button className={dropdownMenuItemClass} onClick={openCreate} disabled={saveMutation.isPending}>
            <Plus className="w-4 h-4 mr-2" />
            Add Slide
          </Button>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Slides</CardTitle>
          <CardDescription>
            Changes are saved immediately. Active slides shown on the home page: {activeSlides.length}.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {slides.length === 0 ? (
            <div className="text-sm text-muted-foreground">No slides yet. Click “Add Slide”.</div>
          ) : (
            <div className="space-y-2">
              {slides.map((s, idx) => (
                <div key={s.id} className="flex flex-col md:flex-row md:items-center gap-3 border rounded-lg p-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-xs px-2 py-0.5 rounded bg-muted text-muted-foreground uppercase">
                        {s.type}
                      </span>
                      <span className="font-medium truncate">
                        {s.title || '(no title)'}
                      </span>
                      {s.isActive === false && (
                        <span className="text-xs px-2 py-0.5 rounded bg-destructive/10 text-destructive">
                          inactive
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-muted-foreground truncate">
                      {s.subtitle || ''}
                    </div>
                    <div className="text-xs text-muted-foreground truncate">CTA: {s.cta} -&gt; {s.ctaLink}</div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="ghost"
                      size="icon"
                      className={`h-7 w-7 ${dropdownMenuItemClass}`}
                      onClick={() => void move(idx, -1)}
                      disabled={idx === 0 || saveMutation.isPending}
                    >
                      <ChevronUp className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className={`h-7 w-7 ${dropdownMenuItemClass}`}
                      onClick={() => void move(idx, 1)}
                      disabled={idx === slides.length - 1 || saveMutation.isPending}
                    >
                      <ChevronDown className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className={dropdownMenuItemClass}
                      onClick={() => openEdit(s)}
                      disabled={saveMutation.isPending}
                    >
                      <Edit className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className={`text-destructive ${dropdownMenuItemClass}`}
                      onClick={() => void remove(s.id)}
                      disabled={saveMutation.isPending}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={dialogOpen} onOpenChange={(v) => { setDialogOpen(v); if (!v) setEditing(null); }}>
        <DialogContent className="max-w-xl max-h-[88vh] overflow-y-auto p-5">
          <DialogHeader>
            <DialogTitle>{editing ? 'Edit Slide' : 'Slide'}</DialogTitle>
            <DialogDescription>Provide desktop + mobile media URLs for best results.</DialogDescription>
          </DialogHeader>

          {editing && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Type</Label>
                  <Select
                    value={editing.type}
                    onValueChange={(v) => {
                      const nextType = v as HeroSlideType;
                      setEditing({
                        ...editing,
                        type: nextType,
                        ...(nextType === 'image'
                          ? { videoUrl: '', mobileVideoUrl: '' }
                          : { imageUrl: '', mobileImgUrl: '' }),
                      });
                      setDesktopImageFile(null);
                      setDesktopImagePreview(null);
                      setMobileImageFile(null);
                      setMobileImagePreview(null);
                      setDesktopVideoFile(null);
                      setDesktopVideoFileName(null);
                      setMobileVideoFile(null);
                      setMobileVideoFileName(null);
                    }}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="image" className={dropdownItemClass}>Image</SelectItem>
                      <SelectItem value="video" className={dropdownItemClass}>Video</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex items-center justify-between border rounded-lg px-3 py-2">
                  <div>
                    <div className="text-sm font-medium">Active</div>
                    <div className="text-xs text-muted-foreground">Show on home page</div>
                  </div>
                  <Switch
                    checked={editing.isActive !== false}
                    onCheckedChange={(checked) => setEditing({ ...editing, isActive: checked })}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Title</Label>
                  <Input value={editing.title ?? ''} onChange={(e) => setEditing({ ...editing, title: e.target.value })} />
                </div>
                <div className="space-y-2">
                  <Label>Subtitle</Label>
                  <Input value={editing.subtitle ?? ''} onChange={(e) => setEditing({ ...editing, subtitle: e.target.value })} />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>CTA Text</Label>
                  <Input value={editing.cta} onChange={(e) => setEditing({ ...editing, cta: e.target.value })} />
                </div>
                <div className="space-y-2">
                  <Label>CTA Link</Label>
                  <Input value={editing.ctaLink} onChange={(e) => setEditing({ ...editing, ctaLink: e.target.value })} />
                </div>
              </div>

              {editing.type === 'image' ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Desktop Image URL</Label>
                    <Input
                      value={editing.imageUrl ?? ''}
                      onChange={(e) => setEditing({ ...editing, imageUrl: e.target.value })}
                      placeholder="https://senbsen.in/storage/uploads/desktop-hero.jpg"
                    />
                    <div className="mt-2 space-y-2">
                      <Label htmlFor="desktopImageFile" className="text-xs text-muted-foreground">
                        Or upload image
                      </Label>
                      <Input
                        id="desktopImageFile"
                        type="file"
                        accept="image/*"
                        className="cursor-pointer file:cursor-pointer"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (!file) {
                            setDesktopImageFile(null);
                            setDesktopImagePreview(null);
                            return;
                          }
                          setDesktopImageFile(file);
                          setDesktopImagePreview(URL.createObjectURL(file));
                        }}
                      />
                      {(desktopImagePreview || editing.imageUrl) && (
                        <img
                          src={desktopImagePreview || editing.imageUrl || ''}
                          alt="Desktop hero preview"
                          className="mt-2 h-24 w-32 rounded object-cover border"
                        />
                      )}
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label>Mobile Image URL</Label>
                    <Input
                      value={editing.mobileImgUrl ?? ''}
                      onChange={(e) => setEditing({ ...editing, mobileImgUrl: e.target.value })}
                      placeholder="https://senbsen.in/storage/uploads/mobile-hero.jpg"
                    />
                    <div className="mt-2 space-y-2">
                      <Label htmlFor="mobileImageFile" className="text-xs text-muted-foreground">
                        Or upload image
                      </Label>
                      <Input
                        id="mobileImageFile"
                        type="file"
                        accept="image/*"
                        className="cursor-pointer file:cursor-pointer"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (!file) {
                            setMobileImageFile(null);
                            setMobileImagePreview(null);
                            return;
                          }
                          setMobileImageFile(file);
                          setMobileImagePreview(URL.createObjectURL(file));
                        }}
                      />
                      {(mobileImagePreview || editing.mobileImgUrl) && (
                        <img
                          src={mobileImagePreview || editing.mobileImgUrl || ''}
                          alt="Mobile hero preview"
                          className="mt-2 h-24 w-32 rounded object-cover border"
                        />
                      )}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Desktop Video URL</Label>
                    <Input
                      value={editing.videoUrl ?? ''}
                      onChange={(e) => setEditing({ ...editing, videoUrl: e.target.value })}
                      placeholder="https://senbsen.in/storage/uploads/products/videos/hero-desktop.mp4"
                    />
                    <div className="mt-2 space-y-2">
                      <Label htmlFor="desktopVideoFile" className="text-xs text-muted-foreground">
                        Or upload video
                      </Label>
                      <Input
                        id="desktopVideoFile"
                        type="file"
                        accept="video/*"
                        className="cursor-pointer file:cursor-pointer"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (!file) {
                            setDesktopVideoFile(null);
                            setDesktopVideoFileName(null);
                            return;
                          }
                          setDesktopVideoFile(file);
                          setDesktopVideoFileName(file.name);
                        }}
                      />
                      {(desktopVideoFileName || editing.videoUrl) && (
                        <p className="mt-1 max-w-full truncate text-xs text-muted-foreground" title={desktopVideoFileName || editing.videoUrl || ''}>
                          {desktopVideoFileName || editing.videoUrl}
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label>Mobile Video URL</Label>
                    <Input
                      value={editing.mobileVideoUrl ?? ''}
                      onChange={(e) => setEditing({ ...editing, mobileVideoUrl: e.target.value })}
                      placeholder="https://senbsen.in/storage/uploads/products/videos/hero-mobile.mp4"
                    />
                    <div className="mt-2 space-y-2">
                      <Label htmlFor="mobileVideoFile" className="text-xs text-muted-foreground">
                        Or upload video
                      </Label>
                      <Input
                        id="mobileVideoFile"
                        type="file"
                        accept="video/*"
                        className="cursor-pointer file:cursor-pointer"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (!file) {
                            setMobileVideoFile(null);
                            setMobileVideoFileName(null);
                            return;
                          }
                          setMobileVideoFile(file);
                          setMobileVideoFileName(file.name);
                        }}
                      />
                      {(mobileVideoFileName || editing.mobileVideoUrl) && (
                        <p className="mt-1 max-w-full truncate text-xs text-muted-foreground" title={mobileVideoFileName || editing.mobileVideoUrl || ''}>
                          {mobileVideoFileName || editing.mobileVideoUrl}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              )}

              <div className="flex justify-end gap-2 pt-2">
                <Button
                  variant="outline"
                  className={dropdownMenuItemClass}
                  onClick={() => setDialogOpen(false)}
                  disabled={saveMutation.isPending}
                >
                  Cancel
                </Button>
                <Button
                  disabled={saveMutation.isPending}
                  onClick={() => {
                    const persist = async () => {
                      let updated = { ...editing };
                      try {
                        if (editing.type === 'image') {
                          if (desktopImageFile) {
                            const url = await uploadImage(desktopImageFile);
                            updated = { ...updated, imageUrl: url };
                          }
                          if (mobileImageFile) {
                            const url = await uploadImage(mobileImageFile);
                            updated = { ...updated, mobileImgUrl: url };
                          }
                          updated = {
                            ...updated,
                            videoUrl: '',
                            mobileVideoUrl: '',
                          };
                        } else {
                          if (desktopVideoFile) {
                            const url = await uploadVideo(desktopVideoFile);
                            updated = { ...updated, videoUrl: url };
                          }
                          if (mobileVideoFile) {
                            const url = await uploadVideo(mobileVideoFile);
                            updated = { ...updated, mobileVideoUrl: url };
                          }
                          updated = {
                            ...updated,
                            imageUrl: '',
                            mobileImgUrl: '',
                          };
                        }
                      } catch (e) {
                        toast({
                          title: 'Upload error',
                          description: (e as Error).message,
                          variant: 'destructive',
                        });
                        return;
                      }
                      const ok = await upsert(updated);
                      if (ok) {
                        setDialogOpen(false);
                      }
                    };
                    void persist();
                  }}
                >
                  {saveMutation.isPending ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    'Save Slide'
                  )}
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
