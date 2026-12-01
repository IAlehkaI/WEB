import type { Metadata } from 'next';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { EditorHost } from '../components/EditorHost';
import './globals.css';

export const metadata: Metadata = { title: 'Image Manager · Лабораторная 2', description: 'Управление динамическими изображениями на Next.js' };

export default function RootLayout({ children }: { children: ReactNode }) {
  return <html lang="ru"><body><div className="app-shell">
    <header className="site-header"><Link className="brand" href="/"><span className="brand-mark" aria-hidden="true">▧</span>Image Manager</Link><span className="lab-badge">Лабораторная 2 · Next.js</span></header>
    <main>{children}</main>
    <footer><span>Image Manager · Next.js + TypeScript</span><span>DummyJSON API · Серверное хранилище</span></footer>
    <EditorHost />
  </div></body></html>;
}
