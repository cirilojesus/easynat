import Root, { rootMetadata } from '@/views/Root';

export const metadata = rootMetadata('en');

export default function Layout({ children }: { children: React.ReactNode }) {
    return <Root lang="en">{children}</Root>;
}
