const variants: Record<string, string> = {
  default: 'bg-surface-800 text-surface-300',
  lead: 'bg-blue-500/10 text-blue-400',
  contacted: 'bg-yellow-500/10 text-yellow-400',
  proposal: 'bg-purple-500/10 text-purple-400',
  active: 'bg-green-500/10 text-green-400',
  completed: 'bg-surface-500/10 text-surface-400',
  // Proposal status variants
  draft: 'bg-surface-700/50 text-surface-300',
  sent: 'bg-blue-500/10 text-blue-400',
  viewed: 'bg-yellow-500/10 text-yellow-400',
  accepted: 'bg-green-500/10 text-green-400',
  declined: 'bg-red-500/10 text-red-400',
};

export function Badge({ children, variant = 'default' }: { children: React.ReactNode; variant?: string }) {
  return (
    <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${variants[variant] ?? variants.default}`}>
      {children}
    </span>
  );
}
