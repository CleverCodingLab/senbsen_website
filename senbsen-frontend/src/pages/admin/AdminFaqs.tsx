import { useEffect, useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, Edit, Trash2, ChevronUp, ChevronDown, Loader2, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { toast } from '@/hooks/use-toast';
import { Skeleton } from '@/components/ui/skeleton';
import ConfirmDialog from '@/components/ui/confirm-dialog';
import { ADMIN_API_URL } from '@/lib/config';

interface FAQ {
  id: string;
  question: string;
  answer: string;
  displayOrder: number;
  isActive: boolean;
}

const createFaqDraft = (nextOrder: number): FAQ => ({
  id: crypto.randomUUID(),
  question: '',
  answer: '',
  displayOrder: nextOrder,
  isActive: true,
});

function normalizeFaqs(value: unknown): FAQ[] {
  if (!Array.isArray(value)) return [];
  return value
    .map((faq: unknown, idx: number) => {
      const item = faq && typeof faq === 'object' ? (faq as Record<string, unknown>) : {};
      return {
        id: String(item.id ?? crypto.randomUUID()),
        question: String(item.question ?? ''),
        answer: String(item.answer ?? ''),
        displayOrder: Number.isFinite(Number(item.displayOrder)) ? Number(item.displayOrder) : idx,
        isActive: typeof item.isActive === 'boolean' ? item.isActive : true,
      };
    })
    .sort((a, b) => a.displayOrder - b.displayOrder);
}

export default function AdminFaqs() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [faqs, setFaqs] = useState<FAQ[]>([]);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingFaq, setEditingFaq] = useState<FAQ | null>(null);
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const actionButtonClass =
    'hover:bg-accent hover:!text-white focus:bg-accent focus:!text-white data-[highlighted]:bg-accent data-[highlighted]:!text-white';
  const openConfirm = (id: string) => setConfirmId(id);
  const closeConfirm = () => setConfirmId(null);

  const { data, isLoading } = useQuery({
    queryKey: ['admin-faqs'],
    queryFn: async () => {
      const res = await fetch(`${ADMIN_API_URL}/faqs`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
      });
      if (!res.ok) throw new Error('Failed to fetch FAQs');
      const json = await res.json();
      return json.data || [];
    },
  });

  useEffect(() => {
    setFaqs(normalizeFaqs(data));
  }, [data]);

  const filteredFaqs = useMemo(
    () =>
      faqs.filter(
        (faq) =>
          !search ||
          faq.question.toLowerCase().includes(search.toLowerCase()) ||
          faq.answer.toLowerCase().includes(search.toLowerCase())
      ),
    [faqs, search]
  );

  const activeCount = useMemo(() => faqs.filter((faq) => faq.isActive).length, [faqs]);

  const reorderMutation = useMutation({
    mutationFn: async (nextFaqs: FAQ[]) => {
      await Promise.all(
        nextFaqs.map((faq, index) =>
          fetch(`${ADMIN_API_URL}/faqs/${faq.id}`, {
            method: 'PUT',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${localStorage.getItem('token')}`,
            },
            body: JSON.stringify({
              displayOrder: index,
              isActive: faq.isActive,
            }),
          }).then((res) => {
            if (!res.ok) throw new Error('Failed to reorder FAQs');
          })
        )
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-faqs'] });
    },
  });

  const saveMutation = useMutation({
    mutationFn: async (faq: FAQ) => {
      const method = data && faqs.some((item) => item.id === faq.id) ? 'PUT' : 'POST';
      const url = method === 'PUT' ? `${ADMIN_API_URL}/faqs/${faq.id}` : `${ADMIN_API_URL}/faqs`;
      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
        body: JSON.stringify({
          question: faq.question,
          answer: faq.answer,
          displayOrder: faq.displayOrder,
          isActive: faq.isActive,
        }),
      });
      if (!res.ok) throw new Error('Failed to save FAQ');
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-faqs'] });
      setIsDialogOpen(false);
      setEditingFaq(null);
      toast({ title: editingFaq && faqs.some((item) => item.id === editingFaq.id) ? 'FAQ updated' : 'FAQ created' });
    },
    onError: (e: Error) => toast({ title: 'Error', description: e.message, variant: 'destructive' }),
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await fetch(`${ADMIN_API_URL}/faqs/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
      });
      if (!res.ok) throw new Error('Failed to delete FAQ');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-faqs'] });
      toast({ title: 'FAQ deleted' });
    },
    onError: (e: Error) => toast({ title: 'Error', description: e.message, variant: 'destructive' }),
  });

  const persistOrder = async (nextFaqs: FAQ[], successTitle: string) => {
    const normalized = nextFaqs.map((faq, index) => ({ ...faq, displayOrder: index }));
    setFaqs(normalized);
    try {
      await reorderMutation.mutateAsync(normalized);
      toast({ title: successTitle });
      return true;
    } catch (error) {
      queryClient.invalidateQueries({ queryKey: ['admin-faqs'] });
      toast({
        title: 'Error',
        description: (error as Error).message || 'Failed to update FAQ order',
        variant: 'destructive',
      });
      return false;
    }
  };

  const openCreate = () => {
    setEditingFaq(createFaqDraft(faqs.length));
    setIsDialogOpen(true);
  };

  const openEdit = (faq: FAQ) => {
    setEditingFaq({ ...faq });
    setIsDialogOpen(true);
  };

  const move = async (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= faqs.length) return;
    const next = [...faqs];
    const current = next[index];
    next[index] = next[target];
    next[target] = current;
    await persistOrder(next, 'FAQ order updated');
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteMutation.mutateAsync(id);
      const next = faqs.filter((faq) => faq.id !== id).map((faq, index) => ({ ...faq, displayOrder: index }));
      setFaqs(next);
      await reorderMutation.mutateAsync(next);
    } catch {
      // error toast is handled by mutations
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingFaq?.question || !editingFaq?.answer) return;
    await saveMutation.mutateAsync(editingFaq);
  };

  if (isLoading) {
    return <Skeleton className="h-96 w-full" />;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">FAQs</h1>
          <p className="text-muted-foreground">
            Manage FAQ content and display order. Active FAQs visible on the frontend: {activeCount}.
          </p>
        </div>
        <Button onClick={openCreate} disabled={saveMutation.isPending || reorderMutation.isPending}>
          <Plus className="w-4 h-4 mr-2" />
          Add FAQ
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>FAQ List</CardTitle>
          <CardDescription>Use the arrow buttons to control the display order on the frontend.</CardDescription>
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search FAQs..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10"
            />
          </div>
        </CardHeader>
        <CardContent>
          {filteredFaqs.length === 0 ? (
            <p className="text-center py-8 text-muted-foreground">No FAQs found</p>
          ) : (
            <div className="space-y-3">
              {filteredFaqs.map((faq) => {
                const actualIndex = faqs.findIndex((item) => item.id === faq.id);
                return (
                  <div key={faq.id} className="flex items-start justify-between gap-3 p-4 rounded-lg border">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="font-medium">{faq.question}</p>
                        {!faq.isActive && (
                          <span className="text-xs px-2 py-0.5 rounded bg-destructive/10 text-destructive">
                            inactive
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-muted-foreground mt-1 line-clamp-2">{faq.answer}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button
                        variant="ghost"
                        size="icon"
                        className={`h-7 w-7 ${actionButtonClass}`}
                        onClick={() => void move(actualIndex, -1)}
                        disabled={actualIndex <= 0 || reorderMutation.isPending || saveMutation.isPending}
                      >
                        <ChevronUp className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className={`h-7 w-7 ${actionButtonClass}`}
                        onClick={() => void move(actualIndex, 1)}
                        disabled={actualIndex === faqs.length - 1 || reorderMutation.isPending || saveMutation.isPending}
                      >
                        <ChevronDown className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className={actionButtonClass}
                        onClick={() => openEdit(faq)}
                        disabled={saveMutation.isPending}
                      >
                        <Edit className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className={`text-destructive ${actionButtonClass}`}
                              onClick={() => openConfirm(faq.id)}
                              disabled={deleteMutation.isPending || reorderMutation.isPending}
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog
        open={isDialogOpen}
        onOpenChange={(open) => {
          setIsDialogOpen(open);
          if (!open) setEditingFaq(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingFaq && faqs.some((item) => item.id === editingFaq.id) ? 'Edit FAQ' : 'Add FAQ'}</DialogTitle>
            <DialogDescription>FAQ details and visibility settings.</DialogDescription>
          </DialogHeader>
          {editingFaq && (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="flex items-center justify-between border rounded-lg px-3 py-2">
                <div>
                  <div className="text-sm font-medium">Active</div>
                  <div className="text-xs text-muted-foreground">Show this FAQ on the frontend</div>
                </div>
                <Switch
                  checked={editingFaq.isActive}
                  onCheckedChange={(checked) => setEditingFaq({ ...editingFaq, isActive: checked })}
                />
              </div>
              <div>
                <Label htmlFor="question">Question *</Label>
                <Input
                  id="question"
                  value={editingFaq.question}
                  onChange={(e) => setEditingFaq({ ...editingFaq, question: e.target.value })}
                  required
                />
              </div>
              <div>
                <Label htmlFor="answer">Answer *</Label>
                <Textarea
                  id="answer"
                  value={editingFaq.answer}
                  onChange={(e) => setEditingFaq({ ...editingFaq, answer: e.target.value })}
                  rows={4}
                  required
                />
              </div>
              <div>
                <Label htmlFor="displayOrder">Display Order</Label>
                <Input
                  id="displayOrder"
                  type="number"
                  min={0}
                  value={editingFaq.displayOrder}
                  onChange={(e) =>
                    setEditingFaq({
                      ...editingFaq,
                      displayOrder: Number.isFinite(Number(e.target.value)) ? Number(e.target.value) : 0,
                    })
                  }
                />
              </div>
              <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={saveMutation.isPending}
                  className="bg-accent hover:bg-accent/90"
                >
                  {saveMutation.isPending ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    'Save FAQ'
                  )}
                </Button>
              </div>
            </form>
          )}
        </DialogContent>
      </Dialog>
      <ConfirmDialog
        open={!!confirmId}
        title="Delete FAQ?"
        description="This will permanently remove the FAQ."
        onCancel={closeConfirm}
        onConfirm={() => {
          if (confirmId) {
            void handleDelete(confirmId);
          }
          closeConfirm();
        }}
      />
    </div>
  );
}
