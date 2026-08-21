import { eq } from 'drizzle-orm';
import { clients } from '@pipelance/db';
import type { Database } from '@pipelance/db';
import { SILENCE_THRESHOLDS } from '@pipelance/shared';

interface SilentClient {
  id: string;
  name: string;
  company: string | null;
  stage: string;
  lastContactAt: string | null;
  daysSilent: number;
  urgency: 'low' | 'medium' | 'high';
}

export async function getSilentClients(db: Database, userId: string): Promise<SilentClient[]> {
  const allClients = await db
    .select({
      id: clients.id,
      name: clients.name,
      company: clients.company,
      stage: clients.stage,
      lastContactAt: clients.lastContactAt,
      silenceThresholdDays: clients.silenceThresholdDays,
    })
    .from(clients)
    .where(eq(clients.userId, userId));

  const now = Date.now();
  const silent: SilentClient[] = [];

  for (const client of allClients) {
    const stage = client.stage ?? 'lead';
    const threshold = SILENCE_THRESHOLDS[stage];
    if (!threshold) continue;

    // Use per-client override if set, otherwise use global threshold
    const thresholdDays = client.silenceThresholdDays ?? threshold.days;

    const lastContact = client.lastContactAt ? new Date(client.lastContactAt).getTime() : 0;
    const daysSilent = Math.floor((now - lastContact) / (1000 * 60 * 60 * 24));

    if (daysSilent >= thresholdDays) {
      silent.push({
        id: client.id,
        name: client.name,
        company: client.company,
        stage,
        lastContactAt: client.lastContactAt?.toISOString() ?? null,
        daysSilent,
        urgency: threshold.urgency,
      });
    }
  }

  // Sort by urgency (high first), then by days silent (most first)
  const urgencyOrder = { high: 0, medium: 1, low: 2 };
  silent.sort((a, b) => urgencyOrder[a.urgency] - urgencyOrder[b.urgency] || b.daysSilent - a.daysSilent);

  return silent;
}
