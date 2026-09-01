import type { Metadata } from 'next';
import { Outfit } from 'next/font/google';
import './globals.css';
import AuthGuard from '@/components/AuthGuard';
import Sidebar from '@/components/Sidebar';
import { AuthProvider } from '@/components/AuthProvider';
import { ThemeProvider } from '@/components/ThemeProvider';
import { MainLayout } from '@/components/MainLayout';

const outfit = Outfit({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'Somos 14|6 — Gestión de Costos',
  description: 'Mini-ERP para calcular costos de producción e inventario de insumos',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es" suppressHydrationWarning>
      <body className={`${outfit.className} bg-brand-cream text-brand-dark min-h-screen`}>
        <ThemeProvider>
        <AuthProvider>
          <Sidebar />
          <MainLayout>
            <AuthGuard>{children}</AuthGuard>
          </MainLayout>
        </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}

// Cache bust
