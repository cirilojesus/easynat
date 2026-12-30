import { BackHandler, Platform } from "react-native";

// En web, las funciones de lo que está abierto: Escape avisa primero a la última (la de más arriba)
const stack: (() => boolean)[] = [];
const onKeyDown = (e: { key: string; preventDefault: () => void }) => {
    if (e.key === 'Escape' && [...stack].reverse().some(fn => fn())) e.preventDefault();
};

/**
 * Avisa al pulsar atrás en Android o Escape en web. `fn` devuelve true si lo ha usado (así no llega a lo de debajo).
 * Devuelve lo mismo que BackHandler: un objeto con remove()
 */
export const onBack = (fn: () => boolean): { remove: () => void } => {
    if (Platform.OS !== 'web') return BackHandler.addEventListener('hardwareBackPress', fn);
    const page = globalThis as any;
    if (!stack.length) page.addEventListener?.('keydown', onKeyDown);
    stack.push(fn);
    return {
        remove: () => {
            const index = stack.indexOf(fn);
            if (index >= 0) stack.splice(index, 1);
            if (!stack.length) page.removeEventListener?.('keydown', onKeyDown);
        },
    };
};
