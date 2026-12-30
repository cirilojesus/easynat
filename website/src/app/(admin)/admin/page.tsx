import type { Metadata } from 'next';
import { AdminPanel } from '@/components/AdminPanel';

// Ruta oculta: sin enlaces, fuera del sitemap y de los buscadores. Lo que protege los datos es la cuenta de admin
export const metadata: Metadata = { title: 'Comentarios', robots: { index: false, follow: false } };

export default function AdminPage() {
    return (
        <main className="mx-auto min-h-[60vh] max-w-6xl px-4 py-10">
            <AdminPanel />
        </main>
    );
}
