'use client';

import { usePathname } from 'next/navigation';

export function MainLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isLogin = pathname === '/login';

  return (
    <main className={`${isLogin ? '' : 'md:ml-60'} min-h-screen pt-16 md:pt-0`}>
      <div className={isLogin ? '' : 'max-w-7xl mx-auto p-4 md:p-8'}>
        {children}
      </div>
    </main>
  );
}
