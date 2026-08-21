import { sql } from 'drizzle-orm';
import type { Database } from '@pipelance/db';

let lastDailyReset: string | null = null;
let lastMonthlyReset: string | null = null;

function getUTCDateStr(): string {
  return new Date().toISOString().slice(0, 10);
}

function getUTCMonthStr(): string {
  return new Date().toISOString().slice(0, 7);
}

async function checkAndReset(db: Database) {
  const today = getUTCDateStr();
  const month = getUTCMonthStr();

  if (lastDailyReset !== today) {
    await db.execute(sql`UPDATE profiles SET ai_followup_count_today = 0`);
    lastDailyReset = today;
    console.log(`[counter-reset] Daily followup counters reset (${today})`);
  }

  if (lastMonthlyReset !== month) {
    await db.execute(sql`UPDATE profiles SET ai_proposal_count_month = 0`);
    lastMonthlyReset = month;
    console.log(`[counter-reset] Monthly proposal counters reset (${month})`);
  }
}

export function startCounterResetJobs(db: Database) {
  // Initialize to current period so we don't reset on startup
  lastDailyReset = getUTCDateStr();
  lastMonthlyReset = getUTCMonthStr();

  setInterval(() => {
    checkAndReset(db).catch((err) => {
      console.error('[counter-reset] Error:', err);
    });
  }, 60_000);

  console.log('[counter-reset] Jobs started (checking every 60s)');
}
