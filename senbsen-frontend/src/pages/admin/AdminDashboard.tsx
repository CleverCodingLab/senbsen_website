import { useQuery } from '@tanstack/react-query';
import { Users, FileText, MessageSquare, Package, TrendingUp, Clock } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { format } from 'date-fns/format';
import { useAuth } from '@/hooks/useAuth';
import { useNavigate } from 'react-router-dom';
import { useEffect } from 'react';

// Helper function to safely format dates
const formatDate = (dateString: string) => {
  try {
    const date = new Date(dateString);
    // Check if date is valid
    if (isNaN(date.getTime())) {
      return 'Invalid date';
    }
    return format(date, 'MMM d, h:mm a');
  } catch (error) {
    return 'Invalid date';
  }
};

import { ADMIN_API_URL } from '@/lib/config';

interface DashboardStats {
  leads: number;
  quotes: number;
  contacts: number;
  products: number;
  newLeadsToday: number;
  pendingQuotes: number;
}

export default function AdminDashboard() {
  const { signOut } = useAuth();
  const navigate = useNavigate();

  const { data: stats, isLoading } = useQuery({
    queryKey: ['admin-dashboard-stats'],
    queryFn: async (): Promise<DashboardStats> => {
      const response = await fetch(`${ADMIN_API_URL}/dashboard/stats`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
      });
      if (response.status === 401) {
        // Token is invalid, sign out and redirect
        signOut();
        navigate('/admin/login');
        throw new Error('Unauthorized');
      }
      if (!response.ok) {
        throw new Error('Network response was not ok');
      }
      const data = await response.json();
      return data.data; // The API returns { success: true, data: stats }
    },
  });

  const { data: recentLeads } = useQuery({
    queryKey: ['admin-recent-leads'],
    queryFn: async () => {
      const response = await fetch(`${ADMIN_API_URL}/dashboard/recent-leads`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
      });
      if (response.status === 401) {
        signOut();
        navigate('/admin/login');
        throw new Error('Unauthorized');
      }
      if (!response.ok) {
        throw new Error('Network response was not ok');
      }
      const data = await response.json();
      return data.data; // The API returns { success: true, data: leads }
    },
  });

  const { data: recentQuotes } = useQuery({
    queryKey: ['admin-recent-quotes'],
    queryFn: async () => {
      const response = await fetch(`${ADMIN_API_URL}/dashboard/recent-quotes`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
      });
      if (response.status === 401) {
        signOut();
        navigate('/admin/login');
        throw new Error('Unauthorized');
      }
      if (!response.ok) {
        throw new Error('Network response was not ok');
      }
      const data = await response.json();
      return data.data; // The API returns { success: true, data: quotes }
    },
  });


  const statCards = [
    { label: 'Total Leads', value: stats?.leads, icon: Users, color: 'text-blue-500' },
    { label: 'Quote Requests', value: stats?.quotes, icon: FileText, color: 'text-green-500' },
    { label: 'Contact Enquiries', value: stats?.contacts, icon: MessageSquare, color: 'text-purple-500' },
    { label: 'Products', value: stats?.products, icon: Package, color: 'text-orange-500' },
    { label: 'New Leads Today', value: stats?.newLeadsToday, icon: TrendingUp, color: 'text-emerald-500' },
    { label: 'Pending Quotes', value: stats?.pendingQuotes, icon: Clock, color: 'text-amber-500' },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground">Overview of your business metrics</p>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {statCards.map((stat) => (
          <Card key={stat.label}>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {stat.label}
              </CardTitle>
              <stat.icon className={`w-5 h-5 ${stat.color}`} />
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <Skeleton className="h-8 w-20" />
              ) : (
                <div className="text-3xl font-bold">{stat.value}</div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Recent Activity */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Recent Leads */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Leads</CardTitle>
            <CardDescription>Latest lead submissions</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentLeads?.map((lead) => (
                <div key={lead.id} className="flex items-center justify-between border-b pb-3 last:border-0">
                  <div>
                    <p className="font-medium">{lead.name}</p>
                    <p className="text-sm text-muted-foreground">{lead.mobile}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-muted-foreground">
                      {formatDate(lead.createdAt)}
                    </p>
                    <span className={`inline-flex text-xs px-2 py-0.5 rounded-full ${lead.status === 'new' ? 'bg-blue-100 text-blue-700' :
                      lead.status === 'contacted' ? 'bg-yellow-100 text-yellow-700' :
                        'bg-green-100 text-green-700'
                      }`}>
                      {lead.status || 'new'}
                    </span>
                  </div>
                </div>
              ))}
              {!recentLeads?.length && (
                <p className="text-muted-foreground text-center py-4">No leads yet</p>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Recent Quotes */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Quote Requests</CardTitle>
            <CardDescription>Latest quote submissions</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentQuotes?.map((quote) => (
                <div key={quote.id} className="flex items-center justify-between border-b pb-3 last:border-0">
                  <div>
                    <p className="font-medium">{quote.name}</p>
                    <p className="text-sm text-muted-foreground">{quote.email}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-muted-foreground">
                      {formatDate(quote.createdAt)}
                    </p>
                    <span className={`inline-flex text-xs px-2 py-0.5 rounded-full ${quote.status === 'new' ? 'bg-blue-100 text-blue-700' :
                      quote.status === 'quoted' ? 'bg-purple-100 text-purple-700' :
                        'bg-green-100 text-green-700'
                      }`}>
                      {quote.status || 'new'}
                    </span>
                  </div>
                </div>
              ))}
              {!recentQuotes?.length && (
                <p className="text-muted-foreground text-center py-4">No quote requests yet</p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
