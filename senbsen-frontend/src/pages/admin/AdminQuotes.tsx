import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Download, Search, MoreHorizontal, Eye, Trash2, Check } from 'lucide-react';
import { format } from 'date-fns/format';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { toast } from '@/hooks/use-toast';
import { Skeleton } from '@/components/ui/skeleton';
import ConfirmDialog from '@/components/ui/confirm-dialog';

import { ADMIN_API_URL } from '@/lib/config';

interface QuoteRequest {
  id: string;
  name: string;
  email: string;
  phone: string;
  message: string | null;
  productId: string | null;
  status: string | null;
  notes: string | null;
  createdAt: string;
}

export default function AdminQuotes() {
  const dropdownItemClass = 'hover:bg-accent hover:!text-white focus:bg-accent focus:!text-white data-[highlighted]:bg-accent data-[highlighted]:!text-white';
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [selectedQuote, setSelectedQuote] = useState<QuoteRequest | null>(null);
  const [notes, setNotes] = useState('');
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const queryClient = useQueryClient();
  const openConfirm = (id: string) => setConfirmId(id);
  const closeConfirm = () => setConfirmId(null);

  const { data: quotesData, isLoading } = useQuery({
    queryKey: ['admin-quotes', search, statusFilter],
    queryFn: async () => {
      const response = await fetch(`${ADMIN_API_URL}/quotes?search=${search}&status=${statusFilter}`, {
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

  const updateStatusMutation = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      const response = await fetch(`${ADMIN_API_URL}/quotes/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
        body: JSON.stringify({ status }),
      });
      if (!response.ok) {
        throw new Error('Network response was not ok');
      }
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-quotes'] });
      toast({ title: 'Status updated' });
    },
    onError: () => {
      toast({ title: 'Error updating status', variant: 'destructive' });
    },
  });

  const updateNotesMutation = useMutation({
    mutationFn: async ({ id, notes }: { id: string; notes: string }) => {
      const response = await fetch(`${ADMIN_API_URL}/quotes/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
        body: JSON.stringify({ notes }),
      });
      if (!response.ok) {
        throw new Error('Network response was not ok');
      }
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-quotes'] });
      setSelectedQuote(null);
      toast({ title: 'Notes saved' });
    },
    onError: () => {
      toast({ title: 'Error saving notes', variant: 'destructive' });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const response = await fetch(`${ADMIN_API_URL}/quotes/${id}`, {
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
      queryClient.invalidateQueries({ queryKey: ['admin-quotes'] });
      toast({ title: 'Quote request deleted' });
    },
    onError: () => {
      toast({ title: 'Error deleting quote request', variant: 'destructive' });
    },
  });

  const handleExport = async () => {
    try {
      const response = await fetch(`${ADMIN_API_URL}/export-data`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        }
      });

      if (!response.ok) {
        throw new Error('Network response was not ok');
      }

      const data = await response.json();
      const quotes = data.data?.quotes ?? [];

      // Create Excel-compatible CSV with proper formatting
      const headers = ['ID', 'Name', 'Email', 'Phone', 'Message', 'Product ID', 'Status', 'Notes', 'Created At'];
      const csvData = [
        headers.join(','),
        ...quotes.map((quote: any) => [
          `"${quote.id}"`,
          `"${quote.name}"`,
          `"${quote.email}"`,
          `"${quote.phone}"`,
          `"${quote.message ? quote.message.replace(/"/g, '""') : ''}"`, // Escape quotes in message
          `"${quote.productId || ''}"`,
          `"${quote.status || 'new'}"`,
          `"${quote.notes || ''}"`,
          `"${quote.createdAt}"`
        ].join(','))
      ].join('\n');

      // Create blob with Excel MIME type
      const blob = new Blob([csvData], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `quotes-${format(new Date(), 'yyyy-MM-dd')}.xlsx`;
      a.click();
      URL.revokeObjectURL(url);

      toast({ title: 'Excel export successful' });
    } catch (err) {
      console.error('Export error:', err);
      toast({ title: 'Export failed', variant: 'destructive' });
    }
  };


  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Quote Requests</h1>
          <p className="text-muted-foreground">Manage quote submissions</p>
        </div>
        <Button onClick={handleExport}>
          <Download className="w-4 h-4 mr-2" />
          Export Excel
        </Button>
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search quotes..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all" className={dropdownItemClass}>All Status</SelectItem>
                <SelectItem value="new" className={dropdownItemClass}>New</SelectItem>
                <SelectItem value="quoted" className={dropdownItemClass}>Quoted</SelectItem>
                <SelectItem value="won" className={dropdownItemClass}>Won</SelectItem>
                <SelectItem value="lost" className={dropdownItemClass}>Lost</SelectItem>
              </SelectContent>
            </Select>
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
                    <TableHead>Name</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Phone</TableHead>
                    <TableHead>Message</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead className="w-[50px]"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {quotesData?.quotes?.map((quote) => (
                    <TableRow key={quote.id}>
                      <TableCell className="font-medium">{quote.name}</TableCell>
                      <TableCell>{quote.email}</TableCell>
                      <TableCell>{quote.phone}</TableCell>
                      <TableCell className="max-w-[200px] truncate">
                        {quote.message || '-'}
                      </TableCell>
                      <TableCell>
                        <Select
                          value={quote.status || 'new'}
                          onValueChange={(value) => updateStatusMutation.mutate({ id: quote.id, status: value })}
                        >
                          <SelectTrigger className="w-[120px] h-8">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="new" className={dropdownItemClass}>New</SelectItem>
                            <SelectItem value="quoted" className={dropdownItemClass}>Quoted</SelectItem>
                            <SelectItem value="won" className={dropdownItemClass}>Won</SelectItem>
                            <SelectItem value="lost" className={dropdownItemClass}>Lost</SelectItem>
                          </SelectContent>
                        </Select>
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {format(new Date(quote.createdAt), 'MMM d, yyyy')}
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
                            <DropdownMenuItem className={dropdownItemClass} onClick={() => {
                              setSelectedQuote(quote);
                              setNotes(quote.notes || '');
                            }}>
                              <Eye className="w-4 h-4 mr-2" />
                              View / Notes
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              className={`text-destructive ${dropdownItemClass}`}
                              onClick={() => openConfirm(quote.id)}
                            >
                              <Trash2 className="w-4 h-4 mr-2" />
                              Delete
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))}
                  {!quotesData?.quotes?.length && (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                        No quote requests found
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Quote Details Dialog */}
      <Dialog open={!!selectedQuote} onOpenChange={() => setSelectedQuote(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Quote Request Details</DialogTitle>
            <DialogDescription>View and add notes</DialogDescription>
          </DialogHeader>
          {selectedQuote && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-muted-foreground">Name</Label>
                  <p className="font-medium">{selectedQuote.name}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Phone</Label>
                  <p className="font-medium">{selectedQuote.phone}</p>
                </div>
                <div className="col-span-2">
                  <Label className="text-muted-foreground">Email</Label>
                  <p className="font-medium">{selectedQuote.email}</p>
                </div>
                {selectedQuote.message && (
                  <div className="col-span-2">
                    <Label className="text-muted-foreground">Message</Label>
                    <p className="font-medium">{selectedQuote.message}</p>
                  </div>
                )}
              </div>
              <div>
                <Label htmlFor="notes">Notes</Label>
                <Textarea
                  id="notes"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Add notes..."
                  rows={4}
                />
              </div>
              <Button
                onClick={() => updateNotesMutation.mutate({ id: selectedQuote.id, notes })}
                disabled={updateNotesMutation.isPending}
              >
                <Check className="w-4 h-4 mr-2" />
                Save Notes
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
      <ConfirmDialog
        open={!!confirmId}
        title="Delete quote request?"
        description="This will permanently remove the quote request."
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
