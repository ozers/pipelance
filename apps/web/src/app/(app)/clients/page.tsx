'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useClients, useCreateClient } from '@/hooks/use-clients';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Modal } from '@/components/ui/modal';
import { PageSpinner } from '@/components/ui/spinner';
import { EmptyState } from '@/components/ui/empty-state';
import type { CreateClientInput } from '@pipelance/shared';

export default function ClientsPage() {
  const { data: clients, isLoading } = useClients();
  const createClient = useCreateClient();
  const [showAdd, setShowAdd] = useState(false);
  const [search, setSearch] = useState('');

  const filteredClients = clients?.filter((c) =>
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    c.company?.toLowerCase().includes(search.toLowerCase()) ||
    c.email?.toLowerCase().includes(search.toLowerCase())
  );

  const handleAdd = (data: CreateClientInput) => {
    createClient.mutate(data, { onSuccess: () => setShowAdd(false) });
  };

  if (isLoading) return <PageSpinner />;

  return (
    <div>
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Clients</h1>
        <Button onClick={() => setShowAdd(true)}>Add Client</Button>
      </div>

      {clients && clients.length > 0 && (
        <div className="mt-4">
          <Input
            placeholder="Search clients..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="max-w-xs"
          />
        </div>
      )}

      {!filteredClients?.length ? (
        <EmptyState
          icon="◎"
          title={search ? 'No matching clients' : 'No clients yet'}
          description={search ? 'Try a different search term.' : 'Add your first client to get started.'}
          actionLabel={search ? undefined : 'Add Client'}
          onAction={search ? undefined : () => setShowAdd(true)}
        />
      ) : (
        <>
          {/* Desktop table */}
          <div className="mt-4 hidden md:block overflow-hidden rounded-xl border border-surface-800">
            <table className="w-full">
              <thead className="bg-surface-900">
                <tr>
                  <th className="px-4 py-3 text-left text-sm font-medium text-surface-400">Name</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-surface-400">Company</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-surface-400">Stage</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-surface-400">Revenue</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-800">
                {filteredClients.map((client) => (
                  <tr key={client.id} className="hover:bg-surface-900/50 cursor-pointer">
                    <td className="px-4 py-3">
                      <Link href={`/clients/${client.id}`} className="font-medium hover:text-primary-400 transition">
                        {client.name}
                      </Link>
                    </td>
                    <td className="px-4 py-3 text-surface-400">{client.company ?? '—'}</td>
                    <td className="px-4 py-3">
                      <Badge variant={client.stage}>{client.stage}</Badge>
                    </td>
                    <td className="px-4 py-3 text-accent-400">${Number(client.totalRevenue ?? 0).toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile card list */}
          <div className="mt-4 space-y-2 md:hidden">
            {filteredClients.map((client) => (
              <Link
                key={client.id}
                href={`/clients/${client.id}`}
                className="flex items-center justify-between rounded-xl border border-surface-800 bg-surface-900 p-3 hover:border-surface-700 transition"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <p className="font-medium text-sm truncate">{client.name}</p>
                    {client.company && <span className="text-xs text-surface-500 truncate hidden sm:inline">· {client.company}</span>}
                  </div>
                  {client.totalRevenue > 0 && (
                    <p className="text-xs text-accent-400 mt-0.5">${Number(client.totalRevenue).toLocaleString()}</p>
                  )}
                </div>
                <Badge variant={client.stage}>{client.stage}</Badge>
              </Link>
            ))}
          </div>
        </>
      )}

      <AddClientModal
        open={showAdd}
        onClose={() => setShowAdd(false)}
        onSubmit={handleAdd}
        isLoading={createClient.isPending}
      />
    </div>
  );
}

function AddClientModal({
  open,
  onClose,
  onSubmit,
  isLoading,
}: {
  open: boolean;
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
    };
    onSubmit(data);
  };

  return (
    <Modal open={open} onClose={onClose} title="Add Client">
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
