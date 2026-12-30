import { BackHandler, Platform } from "react-native";
const stack = [];
const onKeyDown = (e) => {
    if (e.key === 'Escape' && [...stack].reverse().some(fn => fn()))
        e.preventDefault();
};
export const onBack = (fn) => {
    if (Platform.OS !== 'web')
        return BackHandler.addEventListener('hardwareBackPress', fn);
    const page = globalThis;
    if (!stack.length)
        page.addEventListener?.('keydown', onKeyDown);
    stack.push(fn);
    return {
        remove: () => {
            const index = stack.indexOf(fn);
            if (index >= 0)
                stack.splice(index, 1);
            if (!stack.length)
                page.removeEventListener?.('keydown', onKeyDown);
        },
    };
};
