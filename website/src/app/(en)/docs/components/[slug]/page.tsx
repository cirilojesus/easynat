import View, { metadata, staticParams } from '@/views/Component';

type Props = { params: Promise<{ slug: string }> };

export const generateStaticParams = staticParams;
export const generateMetadata = ({ params }: Props) => metadata('en', params);

export default function Page({ params }: Props) {
    return <View lang="en" params={params} />;
}
