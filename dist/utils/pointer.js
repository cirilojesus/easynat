import { Platform } from "react-native";
export const hasMouse = () => Platform.OS === 'web' && !!globalThis.matchMedia?.('(hover: hover) and (pointer: fine)').matches;
export const isWideWeb = (width) => Platform.OS === 'web' && width >= 640;
