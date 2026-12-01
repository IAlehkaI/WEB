import type { Metadata } from 'next';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { AuthProvider } from '../components/AuthProvider';
import { AuthPanel } from '../components/AuthPanel';
import { getCurrentUser } from '../lib/auth';
import './globals.css';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = { title: 'Image Manager · Лабораторная 3', description: 'Динамические изображения: валидация и права доступа' };

export default async function RootLayout({ children }: { children: ReactNode }) {
  const user = await getCurrentUser();
  return <html lang="ru"><body><AuthProvider user={user}><div className="app-shell">
    <header className="site-header"><Link className="brand" href="/"><span className="brand-mark" aria-hidden="true">▧</span>Image Manager</Link><span className="lab-badge">Лабораторная 3</span><AuthPanel /></header>
    <main>{children}</main>
    <footer><span>Image Manager · Next.js + TypeScript</span><span>Zod · Серверные сессии · user / admin</span></footer>
  </div></AuthProvider></body></html>;
}
