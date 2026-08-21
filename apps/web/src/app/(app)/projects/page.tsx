'use client';

import { useState } from 'react';
import { useProjects, useCreateProject, useDeleteProject, useUpdateProject } from '@/hooks/use-projects';
import { useClients } from '@/hooks/use-clients';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input, Select, Textarea } from '@/components/ui/input';
import { Modal } from '@/components/ui/modal';
import { PageSpinner } from '@/components/ui/spinner';
import { EmptyState } from '@/components/ui/empty-state';
import type { CreateProjectInput, ProjectStatus } from '@pipelance/shared';

const statusColors: Record<string, string> = {
  active: 'bg-green-500/10 text-green-400',
  completed: 'bg-surface-500/10 text-surface-400',
  paused: 'bg-yellow-500/10 text-yellow-400',
  cancelled: 'bg-red-500/10 text-red-400',
};

export default function ProjectsPage() {
  const { data: projects = [], isLoading } = useProjects();
  const { data: clients = [] } = useClients();
  const createProject = useCreateProject();
  const deleteProject = useDeleteProject();
  const updateProject = useUpdateProject();
  const [showAdd, setShowAdd] = useState(false);
  const [search, setSearch] = useState('');

  const clientMap = Object.fromEntries(clients.map((c) => [c.id, c]));

  const filteredProjects = projects.filter((p) =>
    p.title.toLowerCase().includes(search.toLowerCase()) ||
    clientMap[p.clientId]?.name?.toLowerCase().includes(search.toLowerCase())
  );

  const handleAdd = (data: CreateProjectInput) => {
    createProject.mutate(data, { onSuccess: () => setShowAdd(false) });
  };

  const handleStatusChange = (id: string, status: ProjectStatus) => {
    updateProject.mutate({ id, data: { status } });
  };

  if (isLoading) return <PageSpinner />;

  return (
    <div>
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Projects</h1>
        <Button onClick={() => setShowAdd(true)}>New Project</Button>
      </div>

      {projects.length > 0 && (
        <div className="mt-4">
          <Input
            placeholder="Search projects..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="max-w-xs"
          />
        </div>
      )}

      {filteredProjects.length === 0 ? (
        <EmptyState
          icon="▣"
          title={search ? 'No matching projects' : 'No projects yet'}
          description={search ? 'Try a different search term.' : 'Create your first project to start tracking work.'}
          actionLabel={search ? undefined : 'New Project'}
          onAction={search ? undefined : () => setShowAdd(true)}
        />
      ) : (
        <>
          {/* Desktop table */}
          <div className="mt-4 hidden md:block overflow-hidden rounded-xl border border-surface-800">
            <table className="w-full">
              <thead className="bg-surface-900">
                <tr>
                  <th className="px-4 py-3 text-left text-sm font-medium text-surface-400">Title</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-surface-400">Client</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-surface-400">Status</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-surface-400">Value</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-surface-400">Type</th>
                  <th className="px-4 py-3 text-right text-sm font-medium text-surface-400">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-800">
                {filteredProjects.map((project) => (
                  <tr key={project.id} className="hover:bg-surface-900/50">
                    <td className="px-4 py-3 font-medium">{project.title}</td>
                    <td className="px-4 py-3 text-surface-400">
                      {clientMap[project.clientId]?.name ?? '—'}
                    </td>
                    <td className="px-4 py-3">
                      <select
                        value={project.status}
                        onChange={(e) => handleStatusChange(project.id, e.target.value as ProjectStatus)}
                        className={`rounded-full px-2.5 py-0.5 text-xs font-medium border-0 focus:outline-none cursor-pointer ${statusColors[project.status] ?? statusColors.active}`}
                      >
                        <option value="active">Active</option>
                        <option value="paused">Paused</option>
                        <option value="completed">Completed</option>
                        <option value="cancelled">Cancelled</option>
                      </select>
                    </td>
                    <td className="px-4 py-3 text-accent-400">
                      {project.value ? `$${Number(project.value).toLocaleString()}` : '—'}
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-xs text-surface-500 capitalize">{project.pricingType}</span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        onClick={() => deleteProject.mutate(project.id)}
                        className="text-xs text-red-400 hover:text-red-300 transition"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile card list */}
          <div className="mt-4 space-y-2 md:hidden">
            {filteredProjects.map((project) => (
              <div key={project.id} className="rounded-xl border border-surface-800 bg-surface-900 p-3">
                <div className="flex items-center justify-between">
                  <p className="font-medium text-sm truncate">{project.title}</p>
                  <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${statusColors[project.status] ?? statusColors.active}`}>
                    {project.status}
                  </span>
                </div>
                <p className="text-xs text-surface-500 mt-0.5">{clientMap[project.clientId]?.name ?? '—'}</p>
                <div className="flex items-center justify-between mt-2">
                  {project.value ? (
                    <span className="text-xs text-accent-400">${Number(project.value).toLocaleString()}</span>
                  ) : (
                    <span className="text-xs text-surface-500">—</span>
                  )}
                  <span className="text-xs text-surface-500 capitalize">{project.pricingType}</span>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      <AddProjectModal
        open={showAdd}
        clients={clients}
        onClose={() => setShowAdd(false)}
        onSubmit={handleAdd}
        isLoading={createProject.isPending}
      />
    </div>
  );
}

function AddProjectModal({
  open,
  clients,
  onClose,
  onSubmit,
  isLoading,
}: {
  open: boolean;
  clients: { id: string; name: string }[];
  onClose: () => void;
  onSubmit: (data: CreateProjectInput) => void;
  isLoading: boolean;
}) {
  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const data: CreateProjectInput = {
      clientId: form.get('clientId') as string,
      title: form.get('title') as string,
      description: (form.get('description') as string) || undefined,
      value: form.get('value') ? Number(form.get('value')) : undefined,
      pricingType: (form.get('pricingType') as CreateProjectInput['pricingType']) || 'fixed',
    };
    onSubmit(data);
  };

  return (
    <Modal open={open} onClose={onClose} title="New Project">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm text-surface-400 mb-1">Client *</label>
          <Select name="clientId" required>
            <option value="">Select a client</option>
            {clients.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </Select>
        </div>
        <div>
          <label className="block text-sm text-surface-400 mb-1">Title *</label>
          <Input name="title" required />
        </div>
        <div>
          <label className="block text-sm text-surface-400 mb-1">Description</label>
          <Textarea name="description" rows={3} />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm text-surface-400 mb-1">Value ($)</label>
            <Input name="value" type="number" min="0" step="0.01" />
          </div>
          <div>
            <label className="block text-sm text-surface-400 mb-1">Pricing Type</label>
            <Select name="pricingType">
              <option value="fixed">Fixed</option>
              <option value="hourly">Hourly</option>
              <option value="retainer">Retainer</option>
            </Select>
          </div>
        </div>
        <div className="flex flex-col-reverse sm:flex-row justify-end gap-2 pt-2">
          <Button type="button" variant="ghost" onClick={onClose}>Cancel</Button>
          <Button type="submit" disabled={isLoading}>
            {isLoading ? 'Creating...' : 'Create Project'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
