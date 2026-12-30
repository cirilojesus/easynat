'use client';
import { useState } from 'react';
import { useUI } from '@/i18n/useUI';
import { SNACK } from '@/lib/site';

// Lo que Snack instala. Sin versión, la que va con su SDK de Expo
const DEPENDENCIES = 'easynat,react-native-reanimated,react-native-worklets,react-native-svg,react-native-safe-area-context,react-native-root-siblings,@react-native-async-storage/async-storage';
const button = 'cursor-pointer rounded-lg border border-border px-3 py-1.5 text-sm font-medium hover:border-brand';

/**
 * Un ejemplo en marcha: en web, aquí mismo (public/demos, npm run demos); en el móvil, con Expo Snack (código QR).
 * Ninguno se carga hasta pulsar su botón
 */
export function LiveDemo({ slug, name, code }: { slug: string; name: string; code: string }) {
    const { ui } = useUI();
    const [web, setWeb] = useState(false);
    const [phone, setPhone] = useState<'light' | 'dark' | null>(null);
    const snack = (path: string, extra: Record<string, string> = {}) =>
        `https://snack.expo.dev${path}?${new URLSearchParams({ name, dependencies: DEPENDENCIES, platform: 'mydevice', supportedPlatforms: 'mydevice,ios,android', code, ...extra })}`;
    return (
        <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-3">
                <button type="button" aria-expanded={web} onClick={() => setWeb(v => !v)}
                    className={web ? button : 'cursor-pointer rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-white hover:opacity-90'}>
                    {web ? ui.closeDemo : ui.tryIt}
                </button>
                {SNACK && (
                    <button type="button" aria-expanded={!!phone} className={button}
                        onClick={() => setPhone(t => (t ? null : matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'))}>
                        {phone ? ui.closeSnack : ui.tryPhone}
                    </button>
                )}
                {phone && <a href={snack('/')} target="_blank" rel="noreferrer" className={button}>{ui.openSnack}</a>}
            </div>
            {web && <iframe title={ui.demoTitle} src={`/demos/index.html#${slug}`} className="h-[480px] w-full rounded-xl border border-border bg-surface" />}
            {phone && (
                <>
                    <p className="text-sm text-muted">{ui.phoneHint}</p>
                    <iframe title={ui.snackTitle} src={snack('/embedded', { preview: 'true', theme: phone })} className="h-[560px] w-full rounded-xl border border-border bg-surface" />
                </>
            )}
        </div>
    );
}
