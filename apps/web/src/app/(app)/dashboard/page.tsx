'use client';

import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { useClients } from '@/hooks/use-clients';
import { PIPELINE_STAGES } from '@pipelance/shared';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { PageSpinner } from '@/components/ui/spinner';
import Link from 'next/link';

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
    </div>
  );
}
