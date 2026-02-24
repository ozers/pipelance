export function Spinner({ className = '' }: { className?: string }) {
  return (
    <div className={`h-8 w-8 animate-spin rounded-full border-2 border-primary-500 border-t-transparent ${className}`} />
  );
}

export function PageSpinner() {
  return (
    <div className="flex items-center justify-center h-64">
      <Spinner />
    </div>
  );
}
