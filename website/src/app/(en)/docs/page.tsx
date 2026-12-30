import Guide, { meta } from '@/guides/en/intro';
import { alternates } from '@/i18n/routes';

export const metadata = { ...meta, alternates: alternates('en', '/docs') };

export default Guide;
