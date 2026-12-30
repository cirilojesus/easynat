import DocsLayout from '@/views/DocsLayout';

export default function Layout({ children }: { children: React.ReactNode }) {
    return <DocsLayout lang="es">{children}</DocsLayout>;
}
