type Fbq = (command: string, eventName: string, params?: Record<string, unknown>, options?: { eventID?: string }) => void;

declare global {
  interface Window {
    fbq?: Fbq;
  }
}

function getEventId() {
  const cryptoObj = globalThis.crypto as Crypto | undefined;
  if (cryptoObj?.randomUUID) return cryptoObj.randomUUID();
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function hasSent(eventId: string) {
  try {
    return sessionStorage.getItem(`meta:lead:${eventId}`) === '1';
  } catch {
    return false;
  }
}

function markSent(eventId: string) {
  try {
    sessionStorage.setItem(`meta:lead:${eventId}`, '1');
  } catch {
    // ignore
  }
}

/**
 * Track a lead conversion via Meta Pixel (client-side).
 * Safe no-op if Pixel is not present.
 *
 * Dedupe: eventID is generated and stored in sessionStorage to prevent repeats
 * if the caller accidentally retries in the same session.
 */
export function trackLead(params?: { source?: string; value?: number; currency?: string }) {
  if (typeof window === 'undefined') return;
  if (typeof window.fbq !== 'function') return;

  const eventId = getEventId();
  if (hasSent(eventId)) return;

  markSent(eventId);
  window.fbq(
    'track',
    'Lead',
    {
      ...(params?.source ? { source: params.source } : {}),
      ...(typeof params?.value === 'number' ? { value: params.value } : {}),
      ...(params?.currency ? { currency: params.currency } : {}),
    },
    { eventID: eventId }
  );
}

