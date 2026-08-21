'use client';

import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { useClients } from '@/hooks/use-clients';
import { useProfileUsage } from '@/hooks/use-profile';
import { PIPELINE_STAGES } from '@pipelance/shared';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { PageSpinner } from '@/components/ui/spinner';
import Link from 'next/link';

interface SilentClient {
  id: string;
  name: string;
  company: string | null;
  stage: string;
  daysSilent: number;
  urgency: 'low' | 'medium' | 'high';
}

function useSilentClients() {
  return useQuery<SilentClient[]>({
    queryKey: ['dashboard', 'silent-clients'],
    queryFn: () => api.get('/dashboard/silent-clients'),
  });
}

interface DashboardStats {
  totalRevenue: number;
  activeProjects: number;
  activeProjectsValue: number;
  totalClients: number;
  pipelineClients: number;
  pendingActions: number;
}

function useDashboardStats() {
  return useQuery<DashboardStats>({
    queryKey: ['dashboard', 'stats'],
    queryFn: () => api.get('/dashboard/stats'),
  });
}

const statCards = [
  { key: 'totalRevenue', label: 'Total Revenue', format: (v: number) => `$${v.toLocaleString()}`, color: 'text-accent-400' },
  { key: 'activeProjects', label: 'Active Projects', format: (v: number) => String(v), color: 'text-blue-400' },
  { key: 'pipelineClients', label: 'Pipeline Clients', format: (v: number) => String(v), color: 'text-purple-400' },
  { key: 'pendingActions', label: 'Pending Actions', format: (v: number) => String(v), color: 'text-primary-400' },
] as const;

export default function DashboardPage() {
  const { data: stats, isLoading: statsLoading } = useDashboardStats();
  const { data: clients = [], isLoading: clientsLoading } = useClients();
  const { data: usage } = useProfileUsage();
  const { data: silentClients = [] } = useSilentClients();

  const recentClients = clients.slice(0, 5);

  const stageBreakdown = PIPELINE_STAGES.map((stage) => ({
    ...stage,
    count: clients.filter((c) => c.stage === stage.value).length,
  }));

  if (statsLoading && clientsLoading) return <PageSpinner />;

  return (
    <div>
      <h1 className="text-2xl font-bold">Dashboard</h1>
      <p className="mt-1 text-sm text-surface-400">Your revenue overview at a glance.</p>

      <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {statCards.map((stat) => (
          <Card key={stat.key}>
            <p className="text-xs sm:text-sm text-surface-400">{stat.label}</p>
            {statsLoading ? (
              <div className="mt-2 h-9 w-20 animate-pulse rounded bg-surface-800" />
            ) : (
              <p className={`mt-2 text-xl sm:text-3xl font-bold ${stat.color}`}>
                {stat.format(stats?.[stat.key as keyof DashboardStats] as number ?? 0)}
              </p>
            )}
          </Card>
        ))}
      </div>

      {/* AI Usage Card */}
      {usage && (
        <Card className="mt-6">
          <h2 className="font-semibold mb-4">AI Usage</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <p className="text-xs text-surface-400 mb-1">Follow-ups today</p>
              {usage.limits?.maxFollowupsPerDay == null ? (
                <p className="text-sm font-medium">{usage.aiFollowupCountToday} used &middot; Unlimited</p>
              ) : (
                <>
                  <p className="text-sm font-medium">{usage.aiFollowupCountToday} / {usage.limits.maxFollowupsPerDay}</p>
                  <div className="mt-1 h-2 w-full rounded-full bg-surface-800 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-primary-500 transition-all"
                      style={{ width: `${Math.min(100, (usage.aiFollowupCountToday / usage.limits.maxFollowupsPerDay) * 100)}%` }}
                    />
                  </div>
                </>
              )}
            </div>
            <div>
              <p className="text-xs text-surface-400 mb-1">Proposals this month</p>
              {usage.limits?.maxProposalsPerMonth == null ? (
                <p className="text-sm font-medium">{usage.aiProposalCountMonth} used &middot; Unlimited</p>
              ) : (
                <>
                  <p className="text-sm font-medium">{usage.aiProposalCountMonth} / {usage.limits.maxProposalsPerMonth}</p>
                  <div className="mt-1 h-2 w-full rounded-full bg-surface-800 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-accent-500 transition-all"
                      style={{ width: `${Math.min(100, (usage.aiProposalCountMonth / usage.limits.maxProposalsPerMonth) * 100)}%` }}
                    />
                  </div>
                </>
              )}
            </div>
          </div>
        </Card>
      )}

      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Pipeline Breakdown */}
        <Card>
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold">Pipeline Breakdown</h2>
            <Link href="/pipeline" className="text-xs text-primary-400 hover:text-primary-300 transition">
              View board →
            </Link>
          </div>
          <div className="space-y-3">
            {stageBreakdown.map((stage) => (
              <div key={stage.value} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Badge variant={stage.value}>{stage.label}</Badge>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-24 sm:w-32 h-2 rounded-full bg-surface-800 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-primary-500 transition-all"
                      style={{ width: `${clients.length > 0 ? (stage.count / clients.length) * 100 : 0}%` }}
                    />
                  </div>
                  <span className="text-sm text-surface-400 w-6 text-right">{stage.count}</span>
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Recent Clients */}
        <Card>
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold">Recent Clients</h2>
            <Link href="/clients" className="text-xs text-primary-400 hover:text-primary-300 transition">
              View all →
            </Link>
          </div>
          {clientsLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-10 animate-pulse rounded bg-surface-800" />
              ))}
            </div>
          ) : recentClients.length === 0 ? (
            <p className="text-sm text-surface-500">No clients yet. Add your first client from the Pipeline.</p>
          ) : (
            <div className="space-y-2">
              {recentClients.map((client) => (
                <Link
                  key={client.id}
                  href={`/clients/${client.id}`}
                  className="flex items-center justify-between rounded-lg p-2 hover:bg-surface-800/50 transition"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium truncate">{client.name}</p>
                    {client.company && <p className="text-xs text-surface-500 truncate">{client.company}</p>}
                  </div>
                  <Badge variant={client.stage}>{client.stage}</Badge>
                </Link>
              ))}
            </div>
          )}
        </Card>
      </div>

      {/* Clients Going Silent */}
      <Card className="mt-6">
        <h2 className="font-semibold mb-4">Clients Going Silent</h2>
        {silentClients.length === 0 ? (
          <p className="text-sm text-surface-500">All caught up — no silent clients.</p>
        ) : (
          <div className="space-y-2">
            {silentClients.slice(0, 8).map((sc) => (
              <Link
                key={sc.id}
                href={`/clients/${sc.id}`}
                className="flex items-center justify-between rounded-lg p-2 hover:bg-surface-800/50 transition"
              >
                <div className="min-w-0">
                  <p className="text-sm font-medium truncate">{sc.name}</p>
                  {sc.company && <p className="text-xs text-surface-500 truncate">{sc.company}</p>}
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-xs text-surface-400">{sc.daysSilent}d silent</span>
                  <span className={`inline-block w-2 h-2 rounded-full ${
                    sc.urgency === 'high' ? 'bg-red-500' : sc.urgency === 'medium' ? 'bg-yellow-500' : 'bg-surface-500'
                  }`} />
                </div>
              </Link>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
