export const navItems = [
  { href: '/dashboard', label: 'Dashboard', icon: '□' },
  { href: '/pipeline', label: 'Pipeline', icon: '≡' },
  { href: '/clients', label: 'Clients', icon: '◎' },
  { href: '/projects', label: 'Projects', icon: '▣' },
  { href: '/proposals', label: 'Proposals', icon: '◇' },
  { href: '/billing', label: 'Billing', icon: '◈' },
  { href: '/settings', label: 'Settings', icon: '⚙' },
] as const;

export const mobileTabItems = navItems.slice(0, 4); // Dashboard, Pipeline, Clients, Projects
export const mobileMoreItems = navItems.slice(4); // Proposals, Billing, Settings
