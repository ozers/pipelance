'use client';

import { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useClient, useUpdateClient, useDeleteClient } from '@/hooks/use-clients';
import { useGenerateFollowUp } from '@/hooks/use-ai';
import { useToast } from '@/components/ui/toast';
import { PIPELINE_STAGES } from '@pipelance/shared';
import type { PipelineStage } from '@pipelance/shared';
import { api } from '@/lib/api';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input, Select } from '@/components/ui/input';
import { Modal } from '@/components/ui/modal';
import { PageSpinner } from '@/components/ui/spinner';

interface ClientNote {
  id: string;
  content: string;
  type: string;
  createdAt: string;
}

export default function ClientDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const queryClient = useQueryClient();
  const { data: client, isLoading } = useClient(id);
  const updateClient = useUpdateClient();
  const deleteClient = useDeleteClient();
  const generateFollowUp = useGenerateFollowUp();
  const { toast } = useToast();
  const [showEdit, setShowEdit] = useState(false);
  const [showDelete, setShowDelete] = useState(false);
  const [noteContent, setNoteContent] = useState('');
  const [followUpText, setFollowUpText] = useState('');

  const { data: notes = [] } = useQuery<ClientNote[]>({
    queryKey: ['clients', id, 'notes'],
    queryFn: () => api.get(`/clients/${id}/notes`),
    enabled: !!id,
  });

  const latestAiNote = notes.find((n) => n.type === 'ai_followup');

  const addNote = useMutation({
    mutationFn: (content: string) => api.post(`/clients/${id}/notes`, { content, type: 'manual' }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['clients', id, 'notes'] });
      queryClient.invalidateQueries({ queryKey: ['clients', id] });
      setNoteContent('');
      toast('Note added');
    },
  });

  const handleDelete = () => {
    deleteClient.mutate(id, { onSuccess: () => router.push('/clients') });
  };

  const handleStageChange = (stage: PipelineStage) => {
    updateClient.mutate({ id, data: { stage } });
  };

  if (isLoading) return <PageSpinner />;

  if (!client) {
    return <div className="text-center text-surface-400 mt-8">Client not found.</div>;
  }

  return (
    <div>
      <button onClick={() => router.push('/clients')} className="text-sm text-surface-400 hover:text-white transition mb-4">
        ← Back to clients
      </button>

      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">{client.name}</h1>
          {client.company && <p className="text-surface-400">{client.company}</p>}
        </div>
        <div className="flex gap-2">
          <Button variant="secondary" size="sm" onClick={() => setShowEdit(true)}>Edit</Button>
          <Button variant="danger" size="sm" onClick={() => setShowDelete(true)}>Delete</Button>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Info */}
        <Card className="lg:col-span-1">
          <h2 className="font-semibold mb-4">Details</h2>
          <dl className="space-y-3 text-sm">
            <div>
              <dt className="text-surface-500">Stage</dt>
              <dd className="mt-1">
                <Select
                  value={client.stage}
                  onChange={(e) => handleStageChange(e.target.value as PipelineStage)}
                  className="w-auto"
                >
                  {PIPELINE_STAGES.map((s) => (
                    <option key={s.value} value={s.value}>{s.label}</option>
                  ))}
                </Select>
              </dd>
            </div>
            {client.email && (
              <div>
                <dt className="text-surface-500">Email</dt>
                <dd className="mt-1">{client.email}</dd>
              </div>
            )}
            {client.phone && (
              <div>
                <dt className="text-surface-500">Phone</dt>
                <dd className="mt-1">{client.phone}</dd>
              </div>
            )}
            {client.industry && (
              <div>
                <dt className="text-surface-500">Industry</dt>
                <dd className="mt-1">{client.industry}</dd>
              </div>
            )}
            <div>
              <dt className="text-surface-500">Total Revenue</dt>
              <dd className="mt-1 text-accent-400 font-medium">${Number(client.totalRevenue ?? 0).toLocaleString()}</dd>
            </div>
            <div>
              <dt className="text-surface-500">Tone</dt>
              <dd className="mt-1 capitalize">{client.tone}</dd>
            </div>
            {client.tags?.length > 0 && (
              <div>
                <dt className="text-surface-500">Tags</dt>
                <dd className="mt-1 flex flex-wrap gap-1">
                  {client.tags.map((tag) => (
                    <Badge key={tag}>{tag}</Badge>
                  ))}
                </dd>
              </div>
            )}
          </dl>
        </Card>

        {/* Notes + AI */}
        <Card className="lg:col-span-2 space-y-6">
          {/* AI Follow-up */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-semibold">AI Follow-up</h2>
              <Button
                size="sm"
                variant="secondary"
                disabled={generateFollowUp.isPending}
                onClick={() => {
                  generateFollowUp.mutate(id, {
                    onSuccess: (data) => {
                      setFollowUpText(data.message);
                      // Refresh notes — backend auto-saves AI follow-ups
                      queryClient.invalidateQueries({ queryKey: ['clients', id, 'notes'] });
                    },
                  });
                }}
              >
                {generateFollowUp.isPending ? 'Generating...' : 'Generate Message'}
              </Button>
            </div>
            {generateFollowUp.isError && (
              <p className="text-sm text-red-400">{generateFollowUp.error.message}</p>
            )}
            {followUpText && (
              <div className="rounded-lg border border-primary-500/30 bg-primary-500/5 p-4">
                <p className="text-sm whitespace-pre-wrap">{followUpText}</p>
                <div className="mt-3 flex items-center gap-3">
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => {
                      navigator.clipboard.writeText(followUpText);
                      toast('Copied to clipboard');
                    }}
                  >
                    Copy
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => setFollowUpText('')}
                  >
                    Dismiss
                  </Button>
                  <span className="text-xs text-surface-500">Auto-saved to notes</span>
                </div>
              </div>
            )}
            {!followUpText && !generateFollowUp.isPending && latestAiNote && (
              <div className="rounded-lg border border-surface-800 bg-surface-900/50 p-4">
                <p className="text-xs text-surface-500 mb-2">Last generated ({new Date(latestAiNote.createdAt).toLocaleDateString()})</p>
                <p className="text-sm whitespace-pre-wrap">{latestAiNote.content}</p>
                <Button
                  size="sm"
                  variant="ghost"
                  className="mt-2"
                  onClick={() => {
                    navigator.clipboard.writeText(latestAiNote.content);
                    toast('Copied to clipboard');
                  }}
                >
                  Copy
                </Button>
              </div>
            )}
            {!followUpText && !generateFollowUp.isPending && !latestAiNote && (
              <p className="text-xs text-surface-500">Generate an AI follow-up message based on this client&apos;s context, stage, and conversation history.</p>
            )}
          </div>

          <div className="border-t border-surface-800" />

          {/* Notes */}
          <div>
          <h2 className="font-semibold mb-4">Notes ({notes.length})</h2>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (noteContent.trim()) addNote.mutate(noteContent.trim());
            }}
            className="flex gap-2 mb-4"
          >
            <Input
              value={noteContent}
              onChange={(e) => setNoteContent(e.target.value)}
              placeholder="Add a note..."
              className="flex-1"
            />
            <Button
              type="submit"
              disabled={!noteContent.trim() || addNote.isPending}
              size="sm"
            >
              Add
            </Button>
          </form>

          {notes.length === 0 ? (
            <p className="text-sm text-surface-500">No notes yet.</p>
          ) : (
            <div className="space-y-3 max-h-96 overflow-y-auto">
              {notes.map((note) => (
                <div key={note.id} className={`rounded-lg border p-3 ${
                  note.type === 'ai_followup' ? 'border-primary-500/20 bg-primary-500/5' : 'border-surface-800'
                }`}>
                  <p className="text-sm whitespace-pre-wrap">{note.content}</p>
                  <div className="mt-2 flex items-center gap-2 text-xs text-surface-500">
                    <Badge variant={note.type === 'ai_followup' ? 'sent' : undefined}>{note.type === 'ai_followup' ? 'AI Follow-up' : note.type}</Badge>
                    <span>{new Date(note.createdAt).toLocaleDateString()}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
          </div>
        </Card>
      </div>

      {/* Edit Modal */}
      <EditClientModal
        open={showEdit}
        client={client}
        onClose={() => setShowEdit(false)}
        onSubmit={(data) => {
          updateClient.mutate({ id, data }, { onSuccess: () => setShowEdit(false) });
        }}
        isLoading={updateClient.isPending}
      />

      {/* Delete Confirm */}
      <Modal open={showDelete} onClose={() => setShowDelete(false)} title="Delete Client">
        <p className="text-sm text-surface-400">
          Are you sure you want to delete <strong className="text-white">{client.name}</strong>? This action cannot be undone.
        </p>
        <div className="flex flex-col-reverse sm:flex-row justify-end gap-2 mt-6">
          <Button variant="ghost" onClick={() => setShowDelete(false)}>Cancel</Button>
          <Button variant="danger" onClick={handleDelete} disabled={deleteClient.isPending}>
            {deleteClient.isPending ? 'Deleting...' : 'Delete'}
          </Button>
        </div>
      </Modal>
    </div>
  );
}

function EditClientModal({
  open,
  client,
  onClose,
  onSubmit,
  isLoading,
}: {
  open: boolean;
  client: { name: string; email: string | null; company: string | null; phone: string | null; industry: string | null };
  onClose: () => void;
  onSubmit: (data: Record<string, string | undefined>) => void;
  isLoading: boolean;
}) {
  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    onSubmit({
      name: form.get('name') as string,
      email: (form.get('email') as string) || undefined,
      company: (form.get('company') as string) || undefined,
      phone: (form.get('phone') as string) || undefined,
      industry: (form.get('industry') as string) || undefined,
    });
  };

  return (
    <Modal open={open} onClose={onClose} title="Edit Client">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm text-surface-400 mb-1">Name *</label>
          <Input name="name" required defaultValue={client.name} />
        </div>
        <div>
          <label className="block text-sm text-surface-400 mb-1">Email</label>
          <Input name="email" type="email" defaultValue={client.email ?? ''} />
        </div>
        <div>
          <label className="block text-sm text-surface-400 mb-1">Company</label>
          <Input name="company" defaultValue={client.company ?? ''} />
        </div>
        <div>
          <label className="block text-sm text-surface-400 mb-1">Phone</label>
          <Input name="phone" defaultValue={client.phone ?? ''} />
        </div>
        <div>
          <label className="block text-sm text-surface-400 mb-1">Industry</label>
          <Input name="industry" defaultValue={client.industry ?? ''} />
        </div>
        <div className="flex flex-col-reverse sm:flex-row justify-end gap-2 pt-2">
          <Button type="button" variant="ghost" onClick={onClose}>Cancel</Button>
          <Button type="submit" disabled={isLoading}>
            {isLoading ? 'Saving...' : 'Save'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
