import { eq } from 'drizzle-orm';
import { profiles } from '@pipelance/db';
import type { Database } from '@pipelance/db';
import { PLANS } from '@pipelance/shared';

function omitPasswordHash<T extends Record<string, unknown>>(profile: T): Omit<T, 'passwordHash'> {
  const { passwordHash: _, ...rest } = profile;
  return rest;
}

export async function getProfile(db: Database, userId: string) {
  const [profile] = await db.select().from(profiles).where(eq(profiles.id, userId));
  if (!profile) throw Object.assign(new Error('Profile not found'), { statusCode: 404 });
  return omitPasswordHash(profile);
}

export async function updateProfile(db: Database, userId: string, data: Record<string, unknown>) {
  const updateData: Record<string, unknown> = { updatedAt: new Date() };

  const allowed = ['fullName', 'avatarUrl', 'serviceType', 'avgHourlyRate', 'avgProjectRate', 'currency', 'timezone', 'aiProvider', 'aiTone'];
  for (const key of allowed) {
    if (data[key] !== undefined) {
      if (key === 'avgHourlyRate' || key === 'avgProjectRate') {
        updateData[key] = data[key] ? String(data[key]) : null;
      } else {
        updateData[key] = data[key];
      }
    }
  }

  const [profile] = await db.update(profiles).set(updateData)
    .where(eq(profiles.id, userId))
    .returning();
  if (!profile) throw Object.assign(new Error('Profile not found'), { statusCode: 404 });
  return omitPasswordHash(profile);
}

export async function getProfileUsage(db: Database, userId: string) {
  const [profile] = await db.select({
    plan: profiles.plan,
    aiFollowupCountToday: profiles.aiFollowupCountToday,
    aiProposalCountMonth: profiles.aiProposalCountMonth,
    trialEndsAt: profiles.trialEndsAt,
  }).from(profiles).where(eq(profiles.id, userId));

  if (!profile) throw Object.assign(new Error('Profile not found'), { statusCode: 404 });

  const planDef = PLANS[profile.plan ?? 'trial'];
  return {
    ...profile,
    limits: planDef?.limits ?? null,
  };
}
