import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Download, Search, MoreHorizontal, Eye, Trash2, Check } from 'lucide-react';
import { format } from 'date-fns/format';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { toast } from '@/hooks/use-toast';
import { Skeleton } from '@/components/ui/skeleton';
import ConfirmDialog from '@/components/ui/confirm-dialog';

import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from 'lucide-react';

import { ADMIN_API_URL } from '@/lib/config';

// Generate dummy leads for testing pagination
const generateDummyLeads = (): Lead[] => {
  const names = ['John Doe', 'Jane Smith', 'Bob Johnson', 'Alice Brown', 'Charlie Wilson', 'Diana Davis', 'Edward Miller', 'Fiona Garcia', 'George Rodriguez', 'Helen Martinez'];
  const cities = ['Mumbai', 'Delhi', 'Bangalore', 'Chennai', 'Kolkata', 'Pune', 'Ahmedabad', 'Jaipur', 'Surat', 'Hyderabad'];
  const companies = ['ABC Corp', 'XYZ Ltd', 'Tech Solutions', 'Global Services', 'Innovate Inc', 'Digital Systems', 'Modern Tech', 'Future Labs', 'Smart Solutions', 'Next Gen'];
  const statuses = ['new', 'contacted', 'converted', 'lost'] as const;

  const leads: Lead[] = [];
  for (let i = 1; i <= 200; i++) {
    const nameIndex = (i - 1) % names.length;
    const cityIndex = (i - 1) % cities.length;
    const companyIndex = (i - 1) % companies.length;
    const statusIndex = (i - 1) % statuses.length;

    leads.push({
      id: `lead-${i}`,
      name: names[nameIndex],
      mobile: `+91${9000000000 + i}`,
      email: `${names[nameIndex].toLowerCase().replace(' ', '.')}@example.com`,
      city: cities[cityIndex],
      company: companies[companyIndex],
      source: i % 3 === 0 ? 'website' : i % 3 === 1 ? 'social' : 'direct',
      status: statuses[statusIndex],
      notes: i % 5 === 0 ? `Follow up required for lead ${i}` : null,
      createdAt: new Date(Date.now() - (i * 24 * 60 * 60 * 1000)).toISOString(), // Different dates
    });
  }
  return leads;
};

interface Lead {
  id: string;
  name: string;
  mobile: string;
  email: string | null;
  city: string | null;
  company: string | null;
  source: string | null;
  status: string | null;
  notes: string | null;
  createdAt: string;
}

export default function AdminLeads() {
  const dropdownItemClass = 'focus:bg-accent focus:text-white data-[highlighted]:bg-accent data-[highlighted]:text-white';
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [dateSort, setDateSort] = useState<string>('desc'); // 'desc' for newest first, 'asc' for oldest first
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
  const [notes, setNotes] = useState('');
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(50); // 50 items per page
  const queryClient = useQueryClient();
  const openConfirm = (id: string) => setConfirmId(id);
  const closeConfirm = () => setConfirmId(null);

  const { data: leadsData, isLoading } = useQuery({
    queryKey: ['admin-leads', search, statusFilter, dateSort, currentPage, pageSize],
    queryFn: async () => {
      // For testing pagination with dummy data
      // const dummyLeads = generateDummyLeads();

      const response = await fetch(`${ADMIN_API_URL}/leads?search=${search}&status=${statusFilter}&page=${currentPage}&limit=${pageSize}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
      });
      if (!response.ok) {
        throw new Error('Network response was not ok');
      }
      const leadsData = await response.json();

      const filteredLeads = leadsData.data.leads.filter(lead => {
        const matchesSearch = !search ||
          lead.name.toLowerCase().includes(search.toLowerCase()) ||
          lead.email?.toLowerCase().includes(search.toLowerCase()) ||
          lead.mobile.includes(search) ||
          lead.city?.toLowerCase().includes(search.toLowerCase()) ||
          lead.company?.toLowerCase().includes(search.toLowerCase());

        const matchesStatus = statusFilter === 'all' || lead.status === statusFilter;

        return matchesSearch && matchesStatus;
      });

      // Sort by date
      const sortedLeads = filteredLeads.sort((a, b) => {
        const dateA = new Date(a.createdAt).getTime();
        const dateB = new Date(b.createdAt).getTime();
        return dateSort === 'desc' ? dateB - dateA : dateA - dateB;
      });

      const startIndex = (currentPage - 1) * pageSize;
      const endIndex = startIndex + pageSize;
      const paginatedLeads = sortedLeads.slice(startIndex, endIndex);

      return {
        leads: paginatedLeads,
        pagination: {
          page: currentPage,
          limit: pageSize,
          total: sortedLeads.length,
          pages: Math.ceil(sortedLeads.length / pageSize),
        },
      };

      // Uncomment below for real API call when backend is ready
      /*
      const response = await fetch(`${ADMIN_API_URL}/leads?search=${search}&status=${statusFilter}&page=${currentPage}&limit=${pageSize}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
      });
      if (!response.ok) {
        throw new Error('Network response was not ok');
      }
      const data = await response.json();
      return data.data;
      */
    },
  });

  const updateStatusMutation = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      const response = await fetch(`${ADMIN_API_URL}/leads/${id}`, {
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
      queryClient.invalidateQueries({ queryKey: ['admin-leads'] });
      toast({ title: 'Status updated' });
    },
    onError: () => {
      toast({ title: 'Error updating status', variant: 'destructive' });
    },
  });

  const updateNotesMutation = useMutation({
    mutationFn: async ({ id, notes }: { id: string; notes: string }) => {
      const response = await fetch(`${ADMIN_API_URL}/leads/${id}`, {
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
      queryClient.invalidateQueries({ queryKey: ['admin-leads'] });
      setSelectedLead(null);
      toast({ title: 'Notes saved' });
    },
    onError: () => {
      toast({ title: 'Error saving notes', variant: 'destructive' });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const response = await fetch(`${ADMIN_API_URL}/leads/${id}`, {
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
      queryClient.invalidateQueries({ queryKey: ['admin-leads'] });
      toast({ title: 'Lead deleted' });
    },
    onError: () => {
      toast({ title: 'Error deleting lead', variant: 'destructive' });
    },
  });

  const handleExport = async () => {
    try {
      // Get all leads from API with current filters applied (no pagination)
      // Backend handles: search (name, email, mobile, city, company) and status filtering
      const response = await fetch(`${ADMIN_API_URL}/leads?search=${search}&status=${statusFilter}&page=1&limit=10000`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
      });

      if (!response.ok) {
        throw new Error('Network response was not ok');
      }

      const data = await response.json();
      let allLeads = data.data.leads;

      // Apply current sorting on the frontend since backend doesn't support sort parameter
      const sortedLeads = allLeads.sort((a, b) => {
        const dateA = new Date(a.createdAt).getTime();
        const dateB = new Date(b.createdAt).getTime();
        return dateSort === 'desc' ? dateB - dateA : dateA - dateB;
      });

      // Create CSV with proper formatting and escaping
      const headers = ['ID', 'Name', 'Mobile', 'Email', 'City', 'Company', 'Source', 'Status', 'Notes', 'Created At'];

      // Helper function to escape CSV values
      const escapeCSV = (value: string) => {
        if (value.includes(',') || value.includes('"') || value.includes('\n')) {
          return `"${value.replace(/"/g, '""')}"`;
        }
        return value;
      };

      const csvData = [
        headers.join(','),
        ...sortedLeads.map((lead: Lead) => [
          escapeCSV(lead.id),
          escapeCSV(lead.name),
          escapeCSV(lead.mobile),
          escapeCSV(lead.email || ''),
          escapeCSV(lead.city || ''),
          escapeCSV(lead.company || ''),
          escapeCSV(lead.source || 'direct'),
          escapeCSV(lead.status || 'new'),
          escapeCSV(lead.notes || ''),
          escapeCSV(format(new Date(lead.createdAt), 'yyyy-MM-dd HH:mm:ss'))
        ].join(','))
      ].join('\n');

      // Create blob with CSV MIME type
      const blob = new Blob([csvData], {
        type: 'text/csv;charset=utf-8;'
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `leads-${format(new Date(), 'yyyy-MM-dd')}.csv`;
      a.click();
      URL.revokeObjectURL(url);

      toast({ title: 'CSV export successful' });
    } catch (err) {
      console.error('Export error:', err);
      toast({ title: 'Export failed', variant: 'destructive' });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Leads</h1>
          <p className="text-muted-foreground">Manage your lead submissions</p>
        </div>
        <Button onClick={handleExport}>
          <Download className="w-4 h-4 mr-2" />
          Export CSV
        </Button>
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-col lg:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search leads..."
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setCurrentPage(1); // Reset to first page when searching
                }}
                className="pl-10"
              />
            </div>
            <div className="flex gap-2">
              <Select value={statusFilter} onValueChange={(value) => {
                setStatusFilter(value);
                setCurrentPage(1); // Reset to first page when filtering
              }}>
                <SelectTrigger className="w-[140px]">
                  <SelectValue placeholder="Filter by status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all" className={dropdownItemClass}>All Status</SelectItem>
                  <SelectItem value="new" className={dropdownItemClass}>New</SelectItem>
                  <SelectItem value="contacted" className={dropdownItemClass}>Contacted</SelectItem>
                  <SelectItem value="converted" className={dropdownItemClass}>Converted</SelectItem>
                  <SelectItem value="lost" className={dropdownItemClass}>Lost</SelectItem>
                </SelectContent>
              </Select>
              <Select value={dateSort} onValueChange={(value) => {
                setDateSort(value);
                setCurrentPage(1); // Reset to first page when sorting
              }}>
                <SelectTrigger className="w-[140px]">
                  <SelectValue placeholder="Sort by date" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="desc" className={dropdownItemClass}>Newest First</SelectItem>
                  <SelectItem value="asc" className={dropdownItemClass}>Oldest First</SelectItem>
                </SelectContent>
              </Select>
              <Select value={pageSize.toString()} onValueChange={(value) => {
                setPageSize(parseInt(value));
                setCurrentPage(1); // Reset to first page when changing page size
              }}>
                <SelectTrigger className="w-[100px]">
                  <SelectValue placeholder="Page size" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="25" className={dropdownItemClass}>25</SelectItem>
                  <SelectItem value="50" className={dropdownItemClass}>50</SelectItem>
                  <SelectItem value="100" className={dropdownItemClass}>100</SelectItem>
                </SelectContent>
              </Select>
            </div>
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
                    <TableHead>Mobile</TableHead>
                    <TableHead>City</TableHead>
                    <TableHead>Company</TableHead>
                    <TableHead>Source</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead className="w-[50px]"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {leadsData?.leads?.map((lead) => (
                    <TableRow key={lead.id}>
                      <TableCell className="font-medium">{lead.name}</TableCell>
                      <TableCell>{lead.mobile}</TableCell>
                      <TableCell>{lead.city || '-'}</TableCell>
                      <TableCell>{lead.company || '-'}</TableCell>
                      <TableCell>
                        <span className="text-xs bg-muted px-2 py-1 rounded">
                          {lead.source || 'direct'}
                        </span>
                      </TableCell>
                      <TableCell>
                        <Select
                          value={lead.status || 'new'}
                          onValueChange={(value) => updateStatusMutation.mutate({ id: lead.id, status: value })}
                        >
                          <SelectTrigger className="w-[120px] h-8">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="new" className={dropdownItemClass}>New</SelectItem>
                            <SelectItem value="contacted" className={dropdownItemClass}>Contacted</SelectItem>
                            <SelectItem value="converted" className={dropdownItemClass}>Converted</SelectItem>
                            <SelectItem value="lost" className={dropdownItemClass}>Lost</SelectItem>
                          </SelectContent>
                        </Select>
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {format(new Date(lead.createdAt), 'MMM d, yyyy')}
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
                              setSelectedLead(lead);
                              setNotes(lead.notes || '');
                            }}>
                              <Eye className="w-4 h-4 mr-2" />
                              View / Notes
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              className={`text-destructive ${dropdownItemClass}`}
                              onClick={() => openConfirm(lead.id)}
                            >
                              <Trash2 className="w-4 h-4 mr-2" />
                              Delete
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))}
                  {!leadsData?.leads?.length && (
                    <TableRow>
                      <TableCell colSpan={8} className="text-center py-8 text-muted-foreground">
                        No leads found
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Pagination */}
      {leadsData?.pagination && leadsData.pagination.pages > 1 && (
        <div className="flex items-center justify-between">
          <div className="text-sm text-muted-foreground">
            Showing {leadsData.leads.length > 0 ? ((currentPage - 1) * pageSize) + 1 : 0} to {Math.min(currentPage * pageSize, leadsData.pagination.total)} of {leadsData.pagination.total} leads
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage(1)}
              disabled={currentPage === 1}
            >
              <ChevronsLeft className="w-4 h-4" />
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage(currentPage - 1)}
              disabled={currentPage === 1}
            >
              <ChevronLeft className="w-4 h-4" />
            </Button>
            <span className="text-sm">
              Page {currentPage} of {leadsData.pagination.pages}
            </span>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage(currentPage + 1)}
              disabled={currentPage === leadsData.pagination.pages}
            >
              <ChevronRight className="w-4 h-4" />
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage(leadsData.pagination.pages)}
              disabled={currentPage === leadsData.pagination.pages}
            >
              <ChevronsRight className="w-4 h-4" />
            </Button>
          </div>
        </div>
      )}

      {/* Lead Details Dialog */}
      <Dialog open={!!selectedLead} onOpenChange={() => setSelectedLead(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Lead Details</DialogTitle>
            <DialogDescription>View and add notes for this lead</DialogDescription>
          </DialogHeader>
          {selectedLead && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-muted-foreground">Name</Label>
                  <p className="font-medium">{selectedLead.name}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Mobile</Label>
                  <p className="font-medium">{selectedLead.mobile}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Email</Label>
                  <p className="font-medium">{selectedLead.email || '-'}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground">City</Label>
                  <p className="font-medium">{selectedLead.city || '-'}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Company</Label>
                  <p className="font-medium">{selectedLead.company || '-'}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Source</Label>
                  <p className="font-medium">{selectedLead.source || 'direct'}</p>
                </div>
              </div>
              <div>
                <Label htmlFor="notes">Notes</Label>
                <Textarea
                  id="notes"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Add notes about this lead..."
                  rows={4}
                />
              </div>
              <Button
                onClick={() => updateNotesMutation.mutate({ id: selectedLead.id, notes })}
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
        title="Delete lead?"
        description="This will permanently remove the lead."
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
