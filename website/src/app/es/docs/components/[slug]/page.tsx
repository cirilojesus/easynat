import View, { metadata, staticParams } from '@/views/Component';

type Props = { params: Promise<{ slug: string }> };

export const generateStaticParams = staticParams;
export const generateMetadata = ({ params }: Props) => metadata('es', params);

export default function Page({ params }: Props) {
    return <View lang="es" params={params} />;
}
