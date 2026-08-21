import { eq } from 'drizzle-orm';
import bcrypt from 'bcryptjs';
import { profiles } from '@pipelance/db';
import type { Database } from '@pipelance/db';
import { signToken } from '../lib/jwt.js';

const SALT_ROUNDS = 12;

export async function register(
  db: Database,
  data: { email: string; password: string; fullName: string },
) {
  const [existing] = await db.select({ id: profiles.id }).from(profiles).where(eq(profiles.email, data.email));
  if (existing) {
    throw Object.assign(new Error('Email already registered'), { statusCode: 409 });
  }

  const passwordHash = await bcrypt.hash(data.password, SALT_ROUNDS);

  const [profile] = await db
    .insert(profiles)
    .values({
      email: data.email,
      fullName: data.fullName,
      passwordHash,
    })
    .returning();

  const token = await signToken(profile.id);

  return {
    token,
    user: { id: profile.id, email: profile.email, fullName: profile.fullName },
  };
}

export async function login(
  db: Database,
  data: { email: string; password: string },
) {
  const [profile] = await db.select().from(profiles).where(eq(profiles.email, data.email));
  if (!profile || !profile.passwordHash) {
    throw Object.assign(new Error('Invalid email or password'), { statusCode: 401 });
  }

  const valid = await bcrypt.compare(data.password, profile.passwordHash);
  if (!valid) {
    throw Object.assign(new Error('Invalid email or password'), { statusCode: 401 });
  }

  const token = await signToken(profile.id);

  return {
    token,
    user: { id: profile.id, email: profile.email, fullName: profile.fullName },
  };
}

export async function getMe(db: Database, userId: string) {
  const [profile] = await db.select().from(profiles).where(eq(profiles.id, userId));
  if (!profile) {
    throw Object.assign(new Error('Profile not found'), { statusCode: 404 });
  }
  return { id: profile.id, email: profile.email, fullName: profile.fullName, serviceType: profile.serviceType ?? null };
}
