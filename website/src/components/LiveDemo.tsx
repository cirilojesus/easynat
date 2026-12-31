'use client';
import { useState } from 'react';
import { useUI } from '@/i18n/useUI';
import { SNACK } from '@/lib/site';
import { CopyButton } from './CopyButton';

// Lo que Snack instala. Sin versión, la que va con su SDK de Expo
const DEPENDENCIES = 'easynat,react-native-reanimated,react-native-worklets,react-native-svg,react-native-safe-area-context,react-native-root-siblings,@react-native-async-storage/async-storage';
// Los que además necesitan el WebView
const WITH_WEBVIEW = ['rich-text-editor', 'image-viewer', 'image-editor', 'pdf-viewer', 'watermark'];

/**
 * El código de un ejemplo y, al lado, el ejemplo en marcha: en web, el de public/demos (npm run demos); en el móvil,
 * Expo Snack, que trae su propio editor y el código QR
 */
export function LiveDemo({ slug, name, code, html }: { slug: string; name: string; code: string; html: string }) {
    const { ui, lang } = useUI();
    const [phone, setPhone] = useState<'light' | 'dark' | null>(null);
    const snack = (path: string, extra: Record<string, string> = {}) =>
        `https://snack.expo.dev${path}?${new URLSearchParams({
            name: `easynat ${name}`, dependencies: DEPENDENCIES + (WITH_WEBVIEW.includes(slug) ? ',react-native-webview' : ''),
            platform: 'mydevice', supportedPlatforms: 'mydevice,ios,android', code, ...extra,
        })}`;
    const tab = (active: boolean) => `cursor-pointer px-3 py-1.5 text-xs font-medium ${active ? 'bg-brand text-white' : 'hover:bg-border/60'}`;
    return (
        <div className="overflow-hidden rounded-xl border border-border bg-surface">
            <div className="flex items-center justify-between gap-3 border-b border-border px-3 py-2">
                <span className="truncate text-sm font-semibold">{name}</span>
                <div className="flex shrink-0 items-center gap-3">
                    <CopyButton text={code.trim()} />
                    {SNACK && <a href={snack('/')} target="_blank" rel="noreferrer" className="text-xs text-muted hover:text-foreground">{ui.openSnack} ↗</a>}
                </div>
            </div>
            {phone
                ? <iframe title={ui.snackTitle} src={snack('/embedded', { preview: 'true', theme: phone })} className="block h-[680px] w-full" />
                : (
                    <div className="grid md:h-[680px] md:grid-cols-[minmax(0,1fr)_400px]">
                        <div className="shiki-wrap [&_pre]:whitespace-pre-wrap! [&_pre]:break-words max-h-[320px] overflow-auto max-md:order-2 max-md:border-t md:max-h-none md:border-r border-border" dangerouslySetInnerHTML={{ __html: html }} />
                        <iframe key={slug} title={ui.demoTitle} src={`/demos/index.html#${slug}/${lang}`} loading="lazy" className="block h-[560px] w-full bg-background md:h-full" />
                    </div>
                )}
            {SNACK && (
                <div className="flex items-center gap-3 border-t border-border px-3 py-2">
                    <div className="flex shrink-0 overflow-hidden rounded-md border border-border">
                        <button type="button" aria-pressed={!phone} className={tab(!phone)} onClick={() => setPhone(null)}>Web</button>
                        <button type="button" aria-pressed={!!phone} className={tab(!!phone)}
                            onClick={() => setPhone(matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')}>{ui.tryPhone}</button>
                    </div>
                    {phone && <span className="text-xs text-muted">{ui.phoneHint}</span>}
                </div>
            )}
        </div>
    );
}
