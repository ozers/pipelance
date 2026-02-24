'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { mobileTabItems, mobileMoreItems } from './nav-items';

export function MobileNav() {
  const pathname = usePathname();
  const [showMore, setShowMore] = useState(false);

  return (
    <>
      {/* More sheet overlay */}
      {showMore && (
        <div className="fixed inset-0 z-40 bg-black/50 lg:hidden" onClick={() => setShowMore(false)}>
          <div
            className="absolute bottom-20 left-4 right-4 rounded-xl border border-surface-800 bg-surface-950 p-2 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            {mobileMoreItems.map((item) => {
              const active = pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setShowMore(false)}
                  className={`flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium transition ${
                    active ? 'bg-surface-800 text-white' : 'text-surface-400 hover:text-white'
                  }`}
                >
                  <span className="text-lg">{item.icon}</span>
                  {item.label}
                </Link>
              );
            })}
          </div>
        </div>
      )}

      {/* Bottom tab bar */}
      <nav className="fixed bottom-0 left-0 right-0 z-50 border-t border-surface-800 bg-surface-950/95 backdrop-blur-sm lg:hidden">
        <div className="flex items-center justify-around px-2 py-1">
          {mobileTabItems.map((item) => {
            const active = pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex flex-col items-center gap-0.5 rounded-lg px-3 py-2 text-xs font-medium transition ${
                  active ? 'text-primary-500' : 'text-surface-500 hover:text-surface-300'
                }`}
              >
                <span className="text-lg">{item.icon}</span>
                {item.label}
              </Link>
            );
          })}
          <button
            onClick={() => setShowMore(!showMore)}
            className={`flex flex-col items-center gap-0.5 rounded-lg px-3 py-2 text-xs font-medium transition ${
              showMore || mobileMoreItems.some((i) => pathname.startsWith(i.href))
                ? 'text-primary-500'
                : 'text-surface-500 hover:text-surface-300'
            }`}
          >
            <span className="text-lg">···</span>
            More
          </button>
        </div>
      </nav>
    </>
  );
}
