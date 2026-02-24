'use client';

import { useProfile } from '@/hooks/use-profile';
import { PLANS } from '@pipelance/shared';
import { api } from '@/lib/api';
import { Button } from '@/components/ui/button';

export default function BillingPage() {
  const { data: profile } = useProfile();
  const currentPlan = PLANS[profile?.plan ?? 'trial'];

  const handleUpgrade = async (priceId: string) => {
    const { url } = await api.post<{ url: string }>('/billing/checkout', { priceId });
    if (url) window.location.href = url;
  };

  const handleManage = async () => {
    const { url } = await api.get<{ url: string }>('/billing/portal');
    if (url) window.location.href = url;
  };

  return (
    <div>
      <h1 className="text-2xl font-bold">Billing</h1>
      <p className="mt-2 text-surface-400">
        Current plan: <span className="font-medium text-white capitalize">{currentPlan?.displayName ?? 'Trial'}</span>
      </p>
      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        {Object.values(PLANS).map((plan) => (
          <div key={plan.name} className={`rounded-xl border p-4 lg:p-6 ${plan.name === profile?.plan ? 'border-primary-500 bg-primary-500/5' : 'border-surface-800 bg-surface-900'}`}>
            <h3 className="text-lg font-bold">{plan.displayName}</h3>
            <p className="mt-1 text-3xl font-bold">${plan.price}<span className="text-sm text-surface-400">/mo</span></p>
            <ul className="mt-4 space-y-2 text-sm text-surface-400">
              <li>Clients: {plan.limits.maxClients ?? 'Unlimited'}</li>
              <li>AI Follow-ups/day: {plan.limits.maxFollowupsPerDay ?? 'Unlimited'}</li>
              <li>AI Proposals/mo: {plan.limits.maxProposalsPerMonth ?? 'Unlimited'}</li>
            </ul>
            {plan.name !== 'trial' && plan.name !== profile?.plan && (
              <Button
                onClick={() => handleUpgrade(plan.name === 'starter' ? process.env.NEXT_PUBLIC_STRIPE_STARTER_PRICE_ID! : process.env.NEXT_PUBLIC_STRIPE_PRO_PRICE_ID!)}
                className="mt-4 w-full"
              >
                Upgrade
              </Button>
            )}
          </div>
        ))}
      </div>
      {profile?.stripeSubscriptionId && (
        <button onClick={handleManage} className="mt-6 text-sm text-surface-400 underline hover:text-white transition">
          Manage subscription
        </button>
      )}
    </div>
  );
}
