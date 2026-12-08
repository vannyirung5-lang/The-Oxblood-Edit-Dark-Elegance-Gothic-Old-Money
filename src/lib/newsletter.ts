export type NewsletterMarket = 'US' | 'UK';

interface SubscribePayload {
  email: string;
  market: NewsletterMarket;
  source: string;
  archetype?: string | null;
}

interface SubscribeResponse {
  ok: boolean;
  already?: boolean;
  error?: string;
}

function getSessionId(): string {
  const key = 'oxblood_session_id';
  const existing = localStorage.getItem(key);

  if (existing) return existing;

  const created = crypto.randomUUID();
  localStorage.setItem(key, created);
  return created;
}

export async function subscribeToNewsletter(
  payload: SubscribePayload
): Promise<SubscribeResponse> {
  const response = await fetch('/api/subscribe', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      email: payload.email.trim().toLowerCase(),
      market: payload.market,
      source: payload.source,
      archetype: payload.archetype || null,
      consent: true,
      sessionId: getSessionId()
    })
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.error || 'The request failed. Please try again.'
    );
  }

  return data;
}
