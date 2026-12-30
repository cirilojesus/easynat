import { useEffect, useRef } from "react";
import { Platform } from "react-native";
const listeners = new Set();
const SLOP = 10;
let start = null;
export const addTapListener = (fn) => {
    listeners.add(fn);
    return () => { listeners.delete(fn); };
};
const point = (e) => {
    const t = e.nativeEvent.touches?.[0] ?? e.nativeEvent;
    return { x: t.pageX, y: t.pageY };
};
const nativeHandlers = {
    onTouchStart: (e) => {
        if (!listeners.size)
            return;
        if ((e.nativeEvent.touches?.length ?? 1) > 1) {
            start = null;
            return;
        }
        const p = point(e);
        start = { x: p.x, y: p.y, moved: false };
    },
    onTouchMove: (e) => {
        if (!start)
            return;
        const p = point(e);
        if (Math.abs(p.x - start.x) > SLOP || Math.abs(p.y - start.y) > SLOP)
            start.moved = true;
    },
    onTouchEnd: () => {
        const s = start;
        start = null;
        if (s && !s.moved)
            listeners.forEach(fn => fn({ pageX: s.x, pageY: s.y }));
    },
    onTouchCancel: () => { start = null; },
};
let lastTouch = 0;
const touched = (fn) => (...args) => { lastTouch = Date.now(); fn(...args); };
const mouse = (fn) => (...args) => { if (Date.now() - lastTouch > 1000)
    fn(...args); };
export const touchHandlers = Platform.OS !== 'web' ? nativeHandlers : {
    onTouchStart: touched(nativeHandlers.onTouchStart),
    onTouchMove: touched(nativeHandlers.onTouchMove),
    onTouchEnd: touched(nativeHandlers.onTouchEnd),
    onTouchCancel: touched(nativeHandlers.onTouchCancel),
    ...{ onMouseDown: mouse(nativeHandlers.onTouchStart), onMouseMove: mouse(nativeHandlers.onTouchMove), onMouseUp: mouse(nativeHandlers.onTouchEnd) },
};
export const emitTap = (pageX, pageY) => listeners.forEach(fn => fn({ pageX, pageY }));
export const useTapOutside = (ref, onTapOutside, enabled = true) => {
    const callback = useRef(onTapOutside);
    callback.current = onTapOutside;
    useEffect(() => {
        if (!enabled)
            return;
        let rect = null;
        const measure = () => ref.current?.measure((_x, _y, w, h, pageX, pageY) => { rect = { x: pageX, y: pageY, w, h }; });
        measure();
        return addTapListener(({ pageX, pageY }) => {
            if (!rect)
                return;
            const inside = pageX >= rect.x && pageX <= rect.x + rect.w && pageY >= rect.y && pageY <= rect.y + rect.h;
            if (!inside)
                callback.current();
            else
                measure();
        });
    }, [enabled]);
};
