import { useEffect, useSyncExternalStore } from "react";
import { Keyboard, Platform } from "react-native";
let keyboardHeight = 0;
const subscribers = new Set();
let installed = false;
const setKeyboardHeight = (height) => {
    if (height === keyboardHeight)
        return;
    keyboardHeight = height;
    subscribers.forEach(fn => fn());
};
const installKeyboardListeners = () => {
    if (installed)
        return;
    installed = true;
    keyboardHeight = Keyboard.isVisible?.() ? Keyboard.metrics?.()?.height ?? 0 : 0;
    const onShow = (e) => setKeyboardHeight(e.endCoordinates.height);
    const onHide = () => setKeyboardHeight(0);
    if (Platform.OS === "ios") {
        Keyboard.addListener("keyboardWillShow", onShow);
        Keyboard.addListener("keyboardWillHide", onHide);
        Keyboard.addListener("keyboardWillChangeFrame", e => {
            if (keyboardHeight > 0)
                onShow(e);
        });
    }
    Keyboard.addListener("keyboardDidShow", onShow);
    Keyboard.addListener("keyboardDidHide", onHide);
};
const subscribeKeyboard = (fn) => {
    installKeyboardListeners();
    subscribers.add(fn);
    return () => subscribers.delete(fn);
};
const getKeyboardHeight = () => keyboardHeight;
export function useKeyboard() {
    installKeyboardListeners();
    const height = useSyncExternalStore(subscribeKeyboard, getKeyboardHeight);
    return { height, isVisible: height > 0, dismiss: Keyboard.dismiss };
}
export function useKeyboardHeight() {
    return useKeyboard().height;
}
export const useAndroidKeyboardPadding = (ref, offset = 0) => {
    useEffect(() => {
        if (Platform.OS !== "android")
            return;
        const setPadding = (paddingBottom) => ref.current?.setNativeProps?.({ style: { paddingBottom: Math.max(paddingBottom, 0) } });
        const showSub = Keyboard.addListener("keyboardDidShow", (e) => setPadding(e.endCoordinates.height - offset));
        const hideSub = Keyboard.addListener("keyboardDidHide", () => setPadding(0));
        return () => {
            showSub.remove();
            hideSub.remove();
        };
    }, [offset]);
};
