'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useClients, useUpdateClientStage, useCreateClient } from '@/hooks/use-clients';
import { PIPELINE_STAGES } from '@pipelance/shared';
import type { Client, PipelineStage, CreateClientInput } from '@pipelance/shared';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Modal } from '@/components/ui/modal';
import { PageSpinner } from '@/components/ui/spinner';

const stageColors: Record<PipelineStage, string> = {
  lead: 'border-t-blue-500',
  contacted: 'border-t-yellow-500',
  proposal: 'border-t-purple-500',
  active: 'border-t-green-500',
  completed: 'border-t-surface-500',
  archived: 'border-t-surface-700',
};

export default function PipelinePage() {
  const { data: clients = [], isLoading } = useClients();
  const updateStage = useUpdateClientStage();
  const createClient = useCreateClient();
  const [draggedClient, setDraggedClient] = useState<Client | null>(null);
  const [addModalStage, setAddModalStage] = useState<PipelineStage | null>(null);
  const [expandedStages, setExpandedStages] = useState<Set<string>>(new Set());

  const clientsByStage = PIPELINE_STAGES.reduce<Record<string, Client[]>>((acc, stage) => {
    acc[stage.value] = clients.filter((c) => c.stage === stage.value);
    return acc;
  }, {});

  const toggleStage = (stage: string) => {
    setExpandedStages((prev) => {
      const next = new Set(prev);
      if (next.has(stage)) next.delete(stage);
      else next.add(stage);
      return next;
    });
  };

  const handleDragStart = (e: React.DragEvent, client: Client) => {
    setDraggedClient(client);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleDrop = (e: React.DragEvent, targetStage: PipelineStage) => {
    e.preventDefault();
    if (draggedClient && draggedClient.stage !== targetStage) {
      updateStage.mutate({ id: draggedClient.id, stage: targetStage });
    }
    setDraggedClient(null);
  };

  const handleAddClient = (data: CreateClientInput) => {
    createClient.mutate(data, { onSuccess: () => setAddModalStage(null) });
  };

  if (isLoading) return <PageSpinner />;

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between flex-shrink-0">
        <div>
          <h1 className="text-2xl font-bold">Pipeline</h1>
          <p className="mt-1 text-sm text-surface-400">{clients.length} client{clients.length !== 1 ? 's' : ''}</p>
        </div>
      </div>

      {/* Desktop kanban — fills remaining height */}
      <div className="mt-4 hidden xl:flex gap-3 flex-1 min-h-0">
        {PIPELINE_STAGES.map((stage) => {
          const stageClients = clientsByStage[stage.value] ?? [];
          return (
            <div
              key={stage.value}
              className={`flex-1 flex flex-col rounded-xl border border-surface-800 bg-surface-900/50 border-t-2 ${stageColors[stage.value as PipelineStage]}`}
              onDragOver={handleDragOver}
              onDrop={(e) => handleDrop(e, stage.value as PipelineStage)}
            >
              <div className="flex items-center justify-between p-3 border-b border-surface-800 flex-shrink-0">
                <div className="flex items-center gap-2 min-w-0">
                  <h3 className="text-sm font-semibold truncate">{stage.label}</h3>
                  <span className={`rounded-full px-1.5 py-0.5 text-xs font-medium ${
                    stageClients.length > 0 ? 'bg-surface-800 text-surface-200' : 'text-surface-600'
                  }`}>
                    {stageClients.length}
                  </span>
                </div>
                <button
                  onClick={() => setAddModalStage(stage.value as PipelineStage)}
                  className="text-surface-500 hover:text-white transition text-lg leading-none flex-shrink-0"
                  title={`Add client to ${stage.label}`}
                >
                  +
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-2 space-y-2">
                {stageClients.map((client) => (
                  <PipelineCard key={client.id} client={client} onDragStart={handleDragStart} />
                ))}
                {stageClients.length === 0 && (
                  <div className="flex items-center justify-center h-full text-xs text-surface-600">
                    Drop here
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Mobile + tablet: accordion */}
      <div className="mt-4 space-y-2 xl:hidden flex-1">
        {PIPELINE_STAGES.map((stage) => {
          const stageClients = clientsByStage[stage.value] ?? [];
          const isExpanded = expandedStages.has(stage.value);
          return (
            <div key={stage.value} className={`rounded-xl border border-surface-800 bg-surface-900/50 border-t-2 ${stageColors[stage.value as PipelineStage]}`}>
              <button
                onClick={() => toggleStage(stage.value)}
                className="flex items-center justify-between w-full p-3 text-left"
              >
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-semibold">{stage.label}</h3>
                  <span className={`rounded-full px-1.5 py-0.5 text-xs font-medium ${
                    stageClients.length > 0 ? 'bg-surface-800 text-surface-200' : 'text-surface-600'
                  }`}>
                    {stageClients.length}
                  </span>
                </div>
                <span className={`text-surface-500 transition-transform duration-200 ${isExpanded ? 'rotate-180' : ''}`}>▾</span>
              </button>
              {isExpanded && (
                <div className="px-3 pb-3 space-y-2">
                  {stageClients.length === 0 ? (
                    <p className="text-xs text-surface-500 text-center py-4">No clients in this stage</p>
                  ) : (
                    stageClients.map((client) => (
                      <Link
                        key={client.id}
                        href={`/clients/${client.id}`}
                        className="flex items-center justify-between rounded-lg border border-surface-800 bg-surface-950 p-3 hover:border-surface-700 transition"
                      >
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-medium truncate">{client.name}</p>
                          {client.company && (
                            <p className="text-xs text-surface-500 truncate">{client.company}</p>
                          )}
                        </div>
                        <div className="flex items-center gap-2 flex-shrink-0 ml-3">
                          {client.totalRevenue > 0 && (
                            <span className="text-xs text-accent-400">${client.totalRevenue.toLocaleString()}</span>
                          )}
                        </div>
                      </Link>
                    ))
                  )}
                  <button
                    onClick={() => setAddModalStage(stage.value as PipelineStage)}
                    className="w-full rounded-lg border border-dashed border-surface-700 py-2 text-xs text-surface-500 hover:text-white hover:border-surface-500 transition"
                  >
                    + Add client
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>

      <AddClientModal
        open={addModalStage !== null}
        stage={addModalStage}
        onClose={() => setAddModalStage(null)}
        onSubmit={handleAddClient}
        isLoading={createClient.isPending}
      />
    </div>
  );
}

function PipelineCard({ client, onDragStart }: { client: Client; onDragStart: (e: React.DragEvent, c: Client) => void }) {
  return (
    <Link
      href={`/clients/${client.id}`}
      draggable
      onDragStart={(e) => onDragStart(e, client)}
      className="block rounded-lg border border-surface-800 bg-surface-950 p-3 cursor-grab active:cursor-grabbing hover:border-surface-700 transition"
    >
      <p className="text-sm font-medium truncate">{client.name}</p>
      {client.company && (
        <p className="mt-0.5 text-xs text-surface-500 truncate">{client.company}</p>
      )}
      <div className="mt-2 flex items-center justify-between">
        {client.totalRevenue > 0 && (
          <span className="text-xs text-accent-400">${client.totalRevenue.toLocaleString()}</span>
        )}
        {client.tags?.length > 0 && (
          <div className="flex gap-1">
            {client.tags.slice(0, 2).map((tag) => (
              <Badge key={tag}>{tag}</Badge>
            ))}
          </div>
        )}
      </div>
    </Link>
  );
}

function AddClientModal({
  open,
  stage,
  onClose,
  onSubmit,
  isLoading,
}: {
  open: boolean;
  stage: PipelineStage | null;
  onClose: () => void;
  onSubmit: (data: CreateClientInput) => void;
  isLoading: boolean;
}) {
  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const data: CreateClientInput = {
      name: form.get('name') as string,
      email: (form.get('email') as string) || undefined,
      company: (form.get('company') as string) || undefined,
      phone: (form.get('phone') as string) || undefined,
      stage: stage ?? 'lead',
    };
    onSubmit(data);
  };

  return (
    <Modal open={open} onClose={onClose} title={`Add Client — ${stage ?? 'lead'}`}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm text-surface-400 mb-1">Name *</label>
          <Input name="name" required />
        </div>
        <div>
          <label className="block text-sm text-surface-400 mb-1">Email</label>
          <Input name="email" type="email" />
        </div>
        <div>
          <label className="block text-sm text-surface-400 mb-1">Company</label>
          <Input name="company" />
        </div>
        <div>
          <label className="block text-sm text-surface-400 mb-1">Phone</label>
          <Input name="phone" />
        </div>
        <div className="flex flex-col-reverse sm:flex-row justify-end gap-2 pt-2">
          <Button type="button" variant="ghost" onClick={onClose}>Cancel</Button>
          <Button type="submit" disabled={isLoading}>
            {isLoading ? 'Adding...' : 'Add Client'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
