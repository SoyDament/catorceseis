'use client';

import { useState } from 'react';

import Link from 'next/link';
import { Playfair_Display } from 'next/font/google';
import { useTheme } from 'next-themes';
import { usePathname, useRouter } from 'next/navigation';
import { Menu, X, Home, Package, ShoppingBag, LogOut, ShoppingCart, Printer, Moon, Sun } from 'lucide-react';
import { signOut } from 'firebase/auth';
import { auth } from '@/lib/firebase';

const navItems = [
  {
    href: '/insumos',
    label: 'Insumos',
    icon: Package,
    description: 'Materias primas',
  },
  {
    href: '/productos',
    label: 'Productos',
    icon: ShoppingBag,
    description: 'Catálogo y costos',
  },
  {
    href: '/impresiones',
    label: 'Impresiones',
    icon: Printer,
    description: 'Calculadora y Costos',
},
  {
    href: '/ventas',
    label: 'Ventas',
    icon: ShoppingCart,
    description: 'Gestión de ventas',
  },
];

const playfair = Playfair_Display({ subsets: ['latin'] });

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  if (pathname?.startsWith('/login')) return null;

  const handleLogout = async () => {
    await signOut(auth);
    router.push('/login');
  };

  return (
    <>
      {/* Mobile Toggle Button */}
      <button 
        onClick={() => setIsOpen(!isOpen)} 
        className="md:hidden fixed top-3 left-4 z-[60] bg-brand-dark text-white p-2 rounded-lg shadow-md"
      >
        {isOpen ? <X size={24} /> : <Menu size={24} />}
      </button>

      {/* Mobile Overlay */}
      {isOpen && (
        <div 
          onClick={() => setIsOpen(false)} 
          className="md:hidden fixed inset-0 bg-black/60 z-40 backdrop-blur-sm transition-opacity" 
        />
      )}

      {/* Sidebar */}
      <aside className={`fixed top-0 left-0 h-screen w-60 bg-brand-surface border-r border-brand-border/50 flex flex-col z-50 transition-transform duration-300 ease-in-out ${isOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}`}>
      {/* Logo / Brand */}
      <div className="px-6 py-6 border-b border-brand-border/50">
        <Link href="/" onClick={() => setIsOpen(false)} className="flex flex-col items-center gap-1 hover:opacity-80 transition-opacity">
          <h1 className={`${playfair.className} font-bold text-4xl text-brand-dark italic tracking-tight`}>
            14,6
          </h1>
          <div className="h-1 w-12 bg-brand-primary rounded-full"></div>
        </Link>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-1">
        {navItems.map(({ href, label, icon: Icon, description }) => {
          const isActive = pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              className={`
                flex items-center gap-3 px-3 py-3 rounded-xl transition-all duration-200 group
                ${isActive
                  ? 'bg-violet-600/20 border border-violet-500/30 text-violet-300'
                  : 'text-brand-primary hover:bg-white hover:text-brand-text border border-transparent'
                }
              `}
            >
              <div className={`
                w-8 h-8 rounded-lg flex items-center justify-center transition-all duration-200
                ${isActive
                  ? 'bg-violet-500/20 text-violet-400'
                  : 'bg-white text-brand-primary/70 group-hover:bg-brand-accent group-hover:text-brand-primary'
                }
              `}>
                <Icon size={16} />
              </div>
              <div>
                <p className={`text-sm font-medium leading-tight ${isActive ? 'text-violet-200' : ''}`}>
                  {label}
                </p>
                <p className="text-xs text-brand-primary/70 leading-tight">{description}</p>
              </div>
              {isActive && (
                <div className="ml-auto w-1.5 h-1.5 rounded-full bg-violet-400" />
              )}
            </Link>
          );
        })}
      </nav>

      {/* Footer / Logout */}
      <div className="px-6 py-4 border-t border-brand-border/50 flex flex-col gap-3">
        <button
          onClick={handleLogout}
          className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl bg-white hover:bg-red-500/10 text-brand-primary hover:text-red-400 text-sm font-medium transition-all border border-transparent hover:border-red-500/20"
        >
          <LogOut size={16} />
          Cerrar sesión
        </button>
        <p className="text-slate-600 text-xs text-center">
          Mini-ERP v1.0
        </p>
      </div>
    </aside>
    </>
  );
}
