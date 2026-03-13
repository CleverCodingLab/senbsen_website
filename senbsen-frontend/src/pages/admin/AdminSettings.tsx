import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Save, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { toast } from '@/hooks/use-toast';
import { Skeleton } from '@/components/ui/skeleton';
import { ADMIN_API_URL } from '@/lib/config';

interface ContactInfo {
  phones: string[];
  emails: string[];
  address: string;
  workingHours: string;
  mapEmbedUrl: string;
}

interface SocialLinks {
  youtube: string;
  facebook: string;
  instagram: string;
  x: string;
  linkedin: string;
}

export default function AdminSettings() {
  const queryClient = useQueryClient();
  const [contactInfo, setContactInfo] = useState<ContactInfo>({
    phones: ['', ''],
    emails: [''],
    address: '',
    workingHours: '',
    mapEmbedUrl: '',
  });
  const [socialLinks, setSocialLinks] = useState<SocialLinks>({
    youtube: '',
    facebook: '',
    instagram: '',
    x: '',
    linkedin: '',
  });

  const { data: settings, isLoading } = useQuery({
    queryKey: ['admin-settings'],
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
    if (settings?.contact_info) {
      const c = settings.contact_info as ContactInfo;
      setContactInfo({
        phones: Array.isArray(c.phones) ? c.phones : ['', ''],
        emails: Array.isArray(c.emails) ? c.emails : [''],
        address: c.address || '',
        workingHours: c.workingHours || c.working_hours || '',
        mapEmbedUrl: c.mapEmbedUrl || c.map_embed_url || '',
      });
    }
    if (settings?.social_links) {
      const s = settings.social_links as SocialLinks;
      setSocialLinks({
        youtube: s.youtube || '',
        facebook: s.facebook || '',
        instagram: s.instagram || '',
        x: s.x || '',
        linkedin: s.linkedin || '',
      });
    }
  }, [settings]);

  const saveMutation = useMutation({
    mutationFn: async () => {
      const res = await fetch(`${ADMIN_API_URL}/settings`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
        body: JSON.stringify({
          contact_info: contactInfo,
          social_links: socialLinks,
        }),
      });
      if (!res.ok) throw new Error('Failed to save');
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-settings'] });
      toast({ title: 'Settings saved' });
    },
    onError: (e: Error) => toast({ title: 'Error', description: e.message, variant: 'destructive' }),
  });

  if (isLoading) {
    return <Skeleton className="h-96 w-full" />;
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
        <p className="text-muted-foreground">Manage website contact info and social links</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Contact Information</CardTitle>
          <CardDescription>Displayed on Contact page and Footer</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label>Phone Numbers (comma-separated)</Label>
            <Input
              value={contactInfo.phones.join(', ')}
              onChange={(e) =>
                setContactInfo({
                  ...contactInfo,
                  phones: e.target.value.split(',').map((s) => s.trim()).filter(Boolean),
                })
              }
              placeholder="+91 98765 43210, +91 98765 43211"
            />
          </div>
          <div>
            <Label>Emails (comma-separated)</Label>
            <Input
              value={contactInfo.emails.join(', ')}
              onChange={(e) =>
                setContactInfo({
                  ...contactInfo,
                  emails: e.target.value.split(',').map((s) => s.trim()).filter(Boolean),
                })
              }
              placeholder="info@example.com"
            />
          </div>
          <div>
            <Label>Address</Label>
            <Textarea
              value={contactInfo.address}
              onChange={(e) => setContactInfo({ ...contactInfo, address: e.target.value })}
              rows={2}
            />
          </div>
          <div>
            <Label>Working Hours</Label>
            <Input
              value={contactInfo.workingHours}
              onChange={(e) => setContactInfo({ ...contactInfo, workingHours: e.target.value })}
              placeholder="Monday - Saturday: 9:00 AM - 6:00 PM"
            />
          </div>
          <div>
            <Label>Google Map Embed URL</Label>
            <Textarea
              value={contactInfo.mapEmbedUrl}
              onChange={(e) => setContactInfo({ ...contactInfo, mapEmbedUrl: e.target.value })}
              rows={3}
              placeholder="https://www.google.com/maps/embed?pb=..."
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Social Links</CardTitle>
          <CardDescription>Links displayed in Footer and Navbar</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {(['youtube', 'facebook', 'instagram', 'x', 'linkedin'] as const).map((key) => (
            <div key={key}>
              <Label className="capitalize">{key === 'x' ? 'X (Twitter)' : key}</Label>
              <Input
                value={socialLinks[key]}
                onChange={(e) => setSocialLinks({ ...socialLinks, [key]: e.target.value })}
                placeholder={`https://${key}.com/...`}
              />
            </div>
          ))}
        </CardContent>
      </Card>

      <Button onClick={() => saveMutation.mutate()} disabled={saveMutation.isPending}>
        {saveMutation.isPending ? (
          <>
            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            Saving...
          </>
        ) : (
          <>
            <Save className="w-4 h-4 mr-2" />
            Save Settings
          </>
        )}
      </Button>
    </div>
  );
}
