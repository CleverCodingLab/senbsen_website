import { useEffect, useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, Edit, Trash2, ChevronUp, ChevronDown, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { toast } from '@/hooks/use-toast';
import { Skeleton } from '@/components/ui/skeleton';
import { ADMIN_API_URL } from '@/lib/config';

export interface TeamMember {
  id: string;
  name: string;
  position: string;
  image: string;
  bio: string;
  experience: string;
  specialization: string;
  bgColor?: 'orange' | 'teal' | 'coral' | 'sky' | 'mint' | 'slate';
  socialLinks?: {
    linkedin?: string;
    twitter?: string;
  };
  isActive?: boolean;
  displayOrder?: number;
}

const newMember = (): TeamMember => ({
  id: crypto.randomUUID(),
  name: '',
  position: '',
  image: '',
  bio: '',
  experience: '',
  specialization: '',
  socialLinks: { linkedin: '', twitter: '' },
  isActive: true,
  displayOrder: 0,
});

function normalizeMembers(value: unknown): TeamMember[] {
  if (!Array.isArray(value)) return [];
  return value
    .map((member: unknown, idx: number) => {
      const m = member && typeof member === 'object' ? (member as Record<string, unknown>) : {};
      const socialLinks =
        m.socialLinks && typeof m.socialLinks === 'object'
          ? (m.socialLinks as Record<string, unknown>)
          : {};

      return {
        id: String(m.id ?? idx + 1),
        name: String(m.name ?? ''),
        position: String(m.position ?? ''),
        image: String(m.image ?? ''),
        bio: String(m.bio ?? ''),
        experience: String(m.experience ?? ''),
        specialization: String(m.specialization ?? ''),
        bgColor: (['orange', 'teal', 'coral', 'sky', 'mint', 'slate'].includes(String(m.bgColor))
          ? String(m.bgColor)
          : undefined) as TeamMember['bgColor'],
        socialLinks: {
          linkedin: typeof socialLinks.linkedin === 'string' ? socialLinks.linkedin : '',
          twitter: typeof socialLinks.twitter === 'string' ? socialLinks.twitter : '',
        },
        isActive: typeof m.isActive === 'boolean' ? m.isActive : true,
        displayOrder: Number.isFinite(Number(m.displayOrder)) ? Number(m.displayOrder) : idx,
      };
    })
    .sort((a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0));
}

export default function AdminTeamMembers() {
  const queryClient = useQueryClient();
  const [members, setMembers] = useState<TeamMember[]>([]);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<TeamMember | null>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const dropdownMenuItemClass = 'hover:bg-accent hover:!text-white focus:bg-accent focus:!text-white data-[highlighted]:bg-accent data-[highlighted]:!text-white';

  const { data, isLoading } = useQuery({
    queryKey: ['admin-settings-team-members'],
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
    setMembers(normalizeMembers(settingsData.team_members));
    setImageFile(null);
    setImagePreview(null);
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

  const activeCount = useMemo(() => members.filter((m) => m.isActive !== false).length, [members]);

  const saveMutation = useMutation({
    mutationFn: async (next: TeamMember[]) => {
      const payload = next
        .map((m, idx) => ({ ...m, displayOrder: idx }))
        .map(({ displayOrder, ...rest }) => ({ ...rest, displayOrder }));
      const res = await fetch(`${ADMIN_API_URL}/settings`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
        body: JSON.stringify({ team_members: payload }),
      });
      if (!res.ok) throw new Error('Failed to save');
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-settings-team-members'] });
    },
  });

  const persistMembers = async (next: TeamMember[], successTitle: string) => {
    const normalized = next.map((member, idx) => ({ ...member, displayOrder: idx }));
    setMembers(normalized);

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
      queryClient.invalidateQueries({ queryKey: ['admin-settings-team-members'] });
      return false;
    }
  };

  const openCreate = () => {
    setEditing(newMember());
    setImageFile(null);
    setImagePreview(null);
    setDialogOpen(true);
  };

  const openEdit = (m: TeamMember) => {
    setEditing({ ...m, socialLinks: { ...m.socialLinks } });
    setImageFile(null);
    setImagePreview(m.image || null);
    setDialogOpen(true);
  };

  const move = async (idx: number, dir: -1 | 1) => {
    const next = [...members];
    const target = idx + dir;
    if (target < 0 || target >= next.length) return;
    const tmp = next[idx];
    next[idx] = next[target];
    next[target] = tmp;
    await persistMembers(next, 'Member order updated');
  };

  const remove = async (id: string) => {
    const next = members.filter((m) => m.id !== id);
    await persistMembers(next, 'Member removed');
  };

  const upsert = async (member: TeamMember) => {
    const idx = members.findIndex((m) => m.id === member.id);
    const next = idx === -1 ? [...members, member] : members.map((m) => (m.id === member.id ? member : m));
    return persistMembers(next, idx === -1 ? 'Member added' : 'Member updated');
  };

  if (isLoading) return <Skeleton className="h-96 w-full" />;

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Team Members</h1>
          <p className="text-muted-foreground">Manage the team section content displayed on the home page.</p>
        </div>
        <div className="flex gap-2">
          <Button onClick={openCreate} disabled={saveMutation.isPending}>
            <Plus className="w-4 h-4 mr-2" />
            Add Member
          </Button>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Members</CardTitle>
          <CardDescription>
            Changes are saved immediately. Active members shown on the home page: {activeCount}.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {members.length === 0 ? (
            <div className="text-sm text-muted-foreground">No members yet. Click “Add Member”.</div>
          ) : (
            <div className="space-y-2">
              {members.map((m, idx) => (
                <div key={m.id} className="flex flex-col md:flex-row md:items-center gap-3 border rounded-lg p-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3">
                      {m.image ? (
                        <img
                          src={m.image}
                          alt={m.name || 'Team member'}
                          className="h-12 w-12 rounded-full object-cover border"
                        />
                      ) : (
                        <div className="h-12 w-12 rounded-full border bg-muted" />
                      )}
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-medium truncate">{m.name || '(no name)'}</span>
                          {m.isActive === false && (
                            <span className="text-xs px-2 py-0.5 rounded bg-destructive/10 text-destructive">
                              inactive
                            </span>
                          )}
                        </div>
                        <div className="text-xs text-muted-foreground truncate">{m.position}</div>
                        <div className="text-xs text-muted-foreground truncate">{m.image}</div>
                      </div>
                    </div>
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
                      disabled={idx === members.length - 1 || saveMutation.isPending}
                    >
                      <ChevronDown className="w-4 h-4" />
                    </Button>
                    <Button variant="ghost" size="icon" className={dropdownMenuItemClass} onClick={() => openEdit(m)} disabled={saveMutation.isPending}>
                      <Edit className="w-4 h-4" />
                    </Button>
                    <Button variant="ghost" size="icon" className={`text-destructive ${dropdownMenuItemClass}`} onClick={() => void remove(m.id)} disabled={saveMutation.isPending}>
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
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editing ? 'Edit Member' : 'Member'}</DialogTitle>
            <DialogDescription>Tip: use a hosted image URL or your uploads URL.</DialogDescription>
          </DialogHeader>

          {editing && (
            <div className="space-y-4">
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

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Name</Label>
                  <Input value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} />
                </div>
                <div className="space-y-2">
                  <Label>Position</Label>
                  <Input value={editing.position} onChange={(e) => setEditing({ ...editing, position: e.target.value })} />
                </div>
              </div>

              <div className="space-y-2">
                <Label>Image URL</Label>
                <Input
                  value={editing.image}
                  onChange={(e) => setEditing({ ...editing, image: e.target.value })}
                  placeholder="https://senbsen.in/storage/uploads/team-member.jpg"
                />
                <div className="mt-2 space-y-2">
                  <Label htmlFor="memberImageFile" className="text-xs text-muted-foreground">
                    Or upload image
                  </Label>
                  <Input
                    id="memberImageFile"
                    type="file"
                    accept="image/*"
                    className="cursor-pointer file:cursor-pointer"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (!file) {
                        setImageFile(null);
                        setImagePreview(null);
                        return;
                      }
                      setImageFile(file);
                      setImagePreview(URL.createObjectURL(file));
                    }}
                  />
                  {(imagePreview || editing.image) && (
                    <img
                      src={imagePreview || editing.image}
                      alt="Member preview"
                      className="mt-2 h-24 w-24 rounded-full object-cover border"
                    />
                  )}
                </div>
              </div>

              <div className="space-y-2">
                <Label>Bio</Label>
                <Textarea value={editing.bio} onChange={(e) => setEditing({ ...editing, bio: e.target.value })} rows={3} />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Experience</Label>
                  <Input value={editing.experience} onChange={(e) => setEditing({ ...editing, experience: e.target.value })} />
                </div>
                <div className="space-y-2">
                  <Label>Specialization</Label>
                  <Input value={editing.specialization} onChange={(e) => setEditing({ ...editing, specialization: e.target.value })} />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>LinkedIn</Label>
                  <Input
                    value={editing.socialLinks?.linkedin ?? ''}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        socialLinks: { ...(editing.socialLinks ?? {}), linkedin: e.target.value },
                      })
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label>Twitter / X</Label>
                  <Input
                    value={editing.socialLinks?.twitter ?? ''}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        socialLinks: { ...(editing.socialLinks ?? {}), twitter: e.target.value },
                      })
                    }
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <Button variant="outline" className={dropdownMenuItemClass} onClick={() => setDialogOpen(false)} disabled={saveMutation.isPending}>
                  Cancel
                </Button>
                <Button
                  disabled={saveMutation.isPending}
                  onClick={() => {
                    const persist = async () => {
                      let updated = { ...editing };
                      try {
                        if (imageFile) {
                          const url = await uploadImage(imageFile);
                          updated = { ...updated, image: url };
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
                  }} className="bg-accent hover:bg-accent/90"
                >
                  {saveMutation.isPending ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    'Save Member'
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
