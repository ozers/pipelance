import { eq } from 'drizzle-orm';
import { profiles } from '@pipelance/db';
import type { Database } from '@pipelance/db';
import { stripe } from '../lib/stripe.js';
import { env } from '../config/env.js';

export async function createCheckoutSession(db: Database, userId: string, priceId: string) {
  const [profile] = await db.select().from(profiles).where(eq(profiles.id, userId));
  if (!profile) throw Object.assign(new Error('Profile not found'), { statusCode: 404 });

  let customerId = profile.stripeCustomerId;
  if (!customerId) {
    const customer = await stripe.customers.create({
      email: profile.email,
      metadata: { userId },
    });
    customerId = customer.id;
    await db.update(profiles).set({ stripeCustomerId: customerId }).where(eq(profiles.id, userId));
  }

  const session = await stripe.checkout.sessions.create({
    customer: customerId,
    mode: 'subscription',
    line_items: [{ price: priceId, quantity: 1 }],
    success_url: `${env.FRONTEND_URL}/billing?success=true`,
    cancel_url: `${env.FRONTEND_URL}/billing?canceled=true`,
    metadata: { userId },
  });

  return { url: session.url };
}

export async function createPortalSession(db: Database, userId: string) {
  const [profile] = await db.select().from(profiles).where(eq(profiles.id, userId));
  if (!profile?.stripeCustomerId) {
    throw Object.assign(new Error('No billing account found'), { statusCode: 400 });
  }

  const session = await stripe.billingPortal.sessions.create({
    customer: profile.stripeCustomerId,
    return_url: `${env.FRONTEND_URL}/billing`,
  });

  return { url: session.url };
}

export async function handleWebhook(db: Database, rawBody: Buffer, signature: string) {
  const event = stripe.webhooks.constructEvent(rawBody, signature, env.STRIPE_WEBHOOK_SECRET);

  switch (event.type) {
    case 'customer.subscription.created':
    case 'customer.subscription.updated': {
      const subscription = event.data.object;
      const priceId = subscription.items.data[0]?.price.id;
      let plan = 'starter';
      if (priceId === env.STRIPE_PRO_PRICE_ID) plan = 'pro';

      await db.update(profiles).set({
        plan,
        stripeSubscriptionId: subscription.id,
        updatedAt: new Date(),
      }).where(eq(profiles.stripeCustomerId, subscription.customer as string));
      break;
    }
    case 'customer.subscription.deleted': {
      const subscription = event.data.object;
      await db.update(profiles).set({
        plan: 'trial',
        stripeSubscriptionId: null,
        updatedAt: new Date(),
      }).where(eq(profiles.stripeCustomerId, subscription.customer as string));
      break;
    }
  }
}
