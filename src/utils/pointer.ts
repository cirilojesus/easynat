import { Platform } from "react-native";

/** Web con ratón (no el navegador de un móvil): los paneles se abren junto a su campo y los tooltips al pasar por encima */
export const hasMouse = (): boolean =>
    Platform.OS === 'web' && !!(globalThis as any).matchMedia?.('(hover: hover) and (pointer: fine)').matches;

/** Web con sitio de sobra: los modales van centrados y los avisos no ocupan todo el ancho */
export const isWideWeb = (width: number): boolean => Platform.OS === 'web' && width >= 640;
