import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowUpRight, CheckCircle, PhoneCall } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useEffect } from 'react';
import { Seo } from '@/components/seo/Seo';
import { NOINDEX_SEO } from '@/config/pageSeo';

function useQueryParam(name: string) {
  const location = useLocation();
  const params = new URLSearchParams(location.search);
  return params.get(name);
}

type ThankYouCopy = {
  pill: string;
  title: string;
  description: string;
  nextSteps: string[];
};

function getThankYouCopy(source: string | null): ThankYouCopy {
  switch (source) {
    case 'quote':
      return {
        pill: '🎉 Quote request submitted',
        title: 'Thanks! Your quote request is in.',
        description:
          'Our team will review your requirement and contact you shortly with pricing, specs, and the best-fit options.',
        nextSteps: [
          '✅ We review your requirement',
          '📲 We contact you on phone/WhatsApp',
          '🧾 We share a tailored quotation',
        ],
      };
    case 'final_cta':
      return {
        pill: '✅ Details received',
        title: 'Awesome — we got your details!',
        description:
          'You’re one step closer to scaling production. Our team will reach out shortly with machine details and guidance.',
        nextSteps: [
          '🔎 We match the right machine for your needs',
          '📲 We connect with you on phone/WhatsApp',
          '📄 You get brochures/specs + next steps',
        ],
      };
    case 'promotional_popup':
      return {
        pill: '✨ Request submitted',
        title: 'Done! We’ll send you the details.',
        description:
          'Thanks for your interest. Our team will contact you shortly and share the machine details you requested.',
        nextSteps: [
          '📦 You’ll receive machine details',
          '📲 We contact you on phone/WhatsApp',
          '🤝 We help you with best-fit recommendations',
        ],
      };
    default:
      return {
        pill: '🎉 Request submitted successfully',
        title: 'Thank you!',
        description:
          'We’ve received your details. Our team will contact you shortly to help you with the best machine options.',
        nextSteps: [
          '✅ Our team reviews your requirement',
          '📲 We contact you on phone/WhatsApp',
          '🧾 We share specs, pricing, and a tailored quotation',
        ],
      };
  }
}

export default function ThankYou() {
  const source = useQueryParam('source');
  const copy = getThankYouCopy(source);
  const navigate = useNavigate();

  useEffect(() => {
    // Guard: only allow Thank You page after a successful submit redirect.
    // Prevents users from opening /thank-you directly and inflating analytics.
    try {
      const raw = sessionStorage.getItem('thankyou:allow');
      if (!raw) {
        navigate('/', { replace: true });
        return;
      }
      const parsed = JSON.parse(raw) as { source?: string; ts?: number } | null;
      const ts = parsed?.ts ?? 0;
      const allowedSource = parsed?.source ?? '';
      const isExpired = !ts || Date.now() - ts > 2 * 60 * 1000; // 2 minutes
      const isSourceMatch = !!source && allowedSource === source;

      if (isExpired || !isSourceMatch) {
        sessionStorage.removeItem('thankyou:allow');
        navigate('/', { replace: true });
        return;
      }

      // NOTE:
      // In React 18 dev StrictMode, effects run twice (mount/unmount/mount).
      // If we "consume" the key here, the second mount would immediately redirect.
      // We keep the key and rely on short expiry instead.
    } catch {
      navigate('/', { replace: true });
    }
  }, [navigate, source]);

  return (
    <div className="relative min-h-[calc(100vh-6rem)] overflow-hidden px-4 py-14">
      <Seo {...NOINDEX_SEO.thankYou} />
      {/* Background */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -top-32 left-1/2 h-72 w-72 -translate-x-1/2 rounded-full bg-[#f06a32]/25 blur-3xl" />
        <div className="absolute -bottom-40 right-0 h-80 w-80 rounded-full bg-primary/15 blur-3xl" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(240,106,50,0.10),transparent_55%)]" />
      </div>

      <div className="relative mx-auto w-full max-w-2xl">
        <div className="rounded-3xl border bg-card/95 p-7 shadow-xl shadow-black/5 backdrop-blur sm:p-10">
          <div className="flex flex-col items-center text-center">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border bg-background/70 px-4 py-2 text-sm text-muted-foreground">
              <span>{copy.pill}</span>
            </div>

            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-success/10">
              <CheckCircle className="h-9 w-9 text-success" />
            </div>

            <h1 className="font-display text-3xl font-bold tracking-tight text-foreground sm:text-4xl">{copy.title}</h1>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-muted-foreground sm:text-base">
              {copy.description}
            </p>

            {/* {source ? (
              <p className="mt-4 text-xs text-muted-foreground">
                Ref: <span className="font-medium text-foreground">{source}</span>
              </p>
            ) : null} */}

            <div className="mt-8 grid w-full gap-3 sm:grid-cols-2">
              <Button asChild className="h-12 rounded-2xl">
                <Link to="/products/">
                  Explore products 🚀 <ArrowUpRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
              <Button asChild variant="outline" className="h-12 rounded-2xl hover:text-white disabled:opacity-70 disabled:cursor-not-allowed">
                <Link to="/contact/">
                  Talk to us <PhoneCall className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            </div>

            <div className="mt-6 w-full rounded-2xl border bg-background/60 p-4 text-left">
              <p className="text-sm font-medium text-foreground">What happens next?</p>
              <ul className="mt-2 space-y-1.5 text-sm text-muted-foreground">
                {copy.nextSteps.map((step) => (
                  <li key={step}>{step}</li>
                ))}
              </ul>
            </div>

            <div className="mt-7 text-sm text-muted-foreground">
              Want to go back?{' '}
              <Link to="/" className="font-medium text-foreground underline underline-offset-4">
                Home 🏠
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

