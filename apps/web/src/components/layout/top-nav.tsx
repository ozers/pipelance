'use client';

import { useAuthStore } from '@/stores/auth-store';

export function TopNav() {
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);

  return (
    <header className="flex h-16 items-center justify-between border-b border-surface-800 px-4 lg:px-6">
      <div className="lg:hidden">
        <span className="text-xl font-bold text-primary-500">Pipelance</span>
      </div>
      <div className="flex-1" />
      <div className="flex items-center gap-4">
        <span className="hidden sm:inline text-sm text-surface-400">{user?.email}</span>
        <button
          onClick={logout}
          className="text-sm text-surface-400 hover:text-white transition"
        >
          Sign out
        </button>
      </div>
    </header>
  );
}
