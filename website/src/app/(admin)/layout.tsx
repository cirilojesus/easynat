import Root, { rootMetadata } from '@/views/Root';

export const metadata = rootMetadata('es');

export default function Layout({ children }: { children: React.ReactNode }) {
    return <Root lang="es">{children}</Root>;
}
