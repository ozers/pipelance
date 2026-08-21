'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useCreateProposal } from '@/hooks/use-proposals';
import { useClients } from '@/hooks/use-clients';
import { useGenerateProposal } from '@/hooks/use-ai';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input, Select, Textarea } from '@/components/ui/input';
import type { ProposalContent, CreateProposalInput } from '@pipelance/shared';

export default function NewProposalPage() {
  const router = useRouter();
  const createProposal = useCreateProposal();
  const generateProposal = useGenerateProposal();
  const { data: clients = [] } = useClients();

  const [title, setTitle] = useState('');
  const [clientId, setClientId] = useState('');
  const [description, setDescription] = useState('');
  const [currency, setCurrency] = useState('USD');
  const [sections, setSections] = useState([{ title: '', body: '' }]);
  const [pricingItems, setPricingItems] = useState([{ description: '', amount: 0 }]);
  const [timeline, setTimeline] = useState('');
  const [terms, setTerms] = useState('');

  const totalValue = pricingItems.reduce((sum, item) => sum + (item.amount || 0), 0);

  const addSection = () => setSections([...sections, { title: '', body: '' }]);
  const removeSection = (i: number) => setSections(sections.filter((_, idx) => idx !== i));
  const updateSection = (i: number, field: 'title' | 'body', value: string) => {
    const updated = [...sections];
    updated[i] = { ...updated[i], [field]: value };
    setSections(updated);
  };

  const addPricingItem = () => setPricingItems([...pricingItems, { description: '', amount: 0 }]);
  const removePricingItem = (i: number) => setPricingItems(pricingItems.filter((_, idx) => idx !== i));
  const updatePricingItem = (i: number, field: 'description' | 'amount', value: string | number) => {
    const updated = [...pricingItems];
    updated[i] = { ...updated[i], [field]: value };
    setPricingItems(updated);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const content: ProposalContent = {
      sections: sections.filter((s) => s.title || s.body),
      pricing: {
        items: pricingItems.filter((p) => p.description),
        total: totalValue,
      },
      timeline: timeline || undefined,
      terms: terms || undefined,
    };

    const data: CreateProposalInput = {
      clientId,
      title,
      content,
      totalValue: totalValue || undefined,
      currency,
    };

    createProposal.mutate(data, {
      onSuccess: (proposal) => router.push(`/proposals/${proposal.id}`),
    });
  };

  return (
    <div>
      <button onClick={() => router.push('/proposals')} className="text-sm text-surface-400 hover:text-white transition mb-4">
        ← Back to proposals
      </button>

      <h1 className="text-2xl font-bold">New Proposal</h1>

      <form onSubmit={handleSubmit} className="mt-6 space-y-6 max-w-3xl">
        <Card>
          <h2 className="font-semibold mb-4">Details</h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm text-surface-400 mb-1">Title *</label>
              <Input value={title} onChange={(e) => setTitle(e.target.value)} required placeholder="e.g. Website Redesign Proposal" />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm text-surface-400 mb-1">Client *</label>
                <Select value={clientId} onChange={(e) => setClientId(e.target.value)} required>
                  <option value="">Select a client</option>
                  {clients.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </Select>
              </div>
              <div>
                <label className="block text-sm text-surface-400 mb-1">Currency</label>
                <Select value={currency} onChange={(e) => setCurrency(e.target.value)}>
                  <option value="USD">USD</option>
                  <option value="EUR">EUR</option>
                  <option value="GBP">GBP</option>
                  <option value="TRY">TRY</option>
                </Select>
              </div>
            </div>
            <div>
              <label className="block text-sm text-surface-400 mb-1">Project Description</label>
              <Textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Briefly describe the project — this helps AI generate better content"
                rows={2}
              />
            </div>
            <div>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                disabled={!clientId || !title || !description || generateProposal.isPending}
                onClick={() => {
                  generateProposal.mutate(
                    { clientId, title, description },
                    {
                      onSuccess: (data) => {
                        if (data.content.sections?.length) {
                          setSections(data.content.sections);
                        }
                        if (data.content.timeline) setTimeline(data.content.timeline);
                        if (data.content.terms) setTerms(data.content.terms);
                      },
                    },
                  );
                }}
              >
                {generateProposal.isPending ? 'AI is writing...' : 'Fill with AI'}
              </Button>
              {generateProposal.isError && (
                <p className="mt-1 text-xs text-red-400">{generateProposal.error.message}</p>
              )}
              <p className="mt-1 text-xs text-surface-500">Select a client, enter a title and description first. AI will generate sections, timeline, and terms.</p>
            </div>
          </div>
        </Card>

        <Card>
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold">Sections</h2>
            <Button type="button" variant="ghost" size="sm" onClick={addSection}>+ Add Section</Button>
          </div>
          <div className="space-y-4">
            {sections.map((section, i) => (
              <div key={i} className="rounded-lg border border-surface-800 p-3 space-y-2">
                <div className="flex items-center justify-between">
                  <Input
                    value={section.title}
                    onChange={(e) => updateSection(i, 'title', e.target.value)}
                    placeholder="Section title"
                    className="text-sm"
                  />
                  {sections.length > 1 && (
                    <button type="button" onClick={() => removeSection(i)} className="ml-2 text-red-400 hover:text-red-300 text-sm">
                      Remove
                    </button>
                  )}
                </div>
                <Textarea
                  value={section.body}
                  onChange={(e) => updateSection(i, 'body', e.target.value)}
                  placeholder="Section content..."
                  rows={3}
                />
              </div>
            ))}
          </div>
        </Card>

        <Card>
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold">Pricing</h2>
            <Button type="button" variant="ghost" size="sm" onClick={addPricingItem}>+ Add Item</Button>
          </div>
          <div className="space-y-3">
            {pricingItems.map((item, i) => (
              <div key={i} className="flex items-center gap-3">
                <Input
                  value={item.description}
                  onChange={(e) => updatePricingItem(i, 'description', e.target.value)}
                  placeholder="Line item description"
                  className="flex-1"
                />
                <Input
                  type="number"
                  min="0"
                  step="0.01"
                  value={item.amount || ''}
                  onChange={(e) => updatePricingItem(i, 'amount', Number(e.target.value))}
                  placeholder="0.00"
                  className="w-28"
                />
                {pricingItems.length > 1 && (
                  <button type="button" onClick={() => removePricingItem(i)} className="text-red-400 hover:text-red-300 text-sm">
                    ×
                  </button>
                )}
              </div>
            ))}
            <div className="flex justify-end pt-2 border-t border-surface-800">
              <p className="text-sm font-semibold">Total: <span className="text-accent-400">${totalValue.toLocaleString()}</span></p>
            </div>
          </div>
        </Card>

        <Card>
          <h2 className="font-semibold mb-4">Timeline & Terms</h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm text-surface-400 mb-1">Timeline</label>
              <Textarea value={timeline} onChange={(e) => setTimeline(e.target.value)} placeholder="e.g. 4-6 weeks from project kickoff" rows={2} />
            </div>
            <div>
              <label className="block text-sm text-surface-400 mb-1">Terms</label>
              <Textarea value={terms} onChange={(e) => setTerms(e.target.value)} placeholder="e.g. 50% upfront, 50% on completion" rows={2} />
            </div>
          </div>
        </Card>

        <div className="flex flex-col-reverse sm:flex-row gap-3">
          <Button type="button" variant="secondary" onClick={() => router.push('/proposals')}>Cancel</Button>
          <Button type="submit" disabled={createProposal.isPending}>
            {createProposal.isPending ? 'Creating...' : 'Create Proposal'}
          </Button>
        </div>
      </form>
    </div>
  );
}
