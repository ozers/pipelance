export function Card({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={`rounded-xl border border-surface-800 bg-surface-900 p-4 lg:p-6 ${className}`}>
      {children}
    </div>
  );
}
