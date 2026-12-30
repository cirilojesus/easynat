"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.onBack = void 0;
const react_native_1 = require("react-native");
// En web, las funciones de lo que está abierto: Escape avisa primero a la última (la de más arriba)
const stack = [];
const onKeyDown = (e) => {
    if (e.key === 'Escape' && [...stack].reverse().some(fn => fn()))
        e.preventDefault();
};
/**
 * Avisa al pulsar atrás en Android o Escape en web. `fn` devuelve true si lo ha usado (así no llega a lo de debajo).
 * Devuelve lo mismo que BackHandler: un objeto con remove()
 */
const onBack = (fn) => {
    var _a;
    if (react_native_1.Platform.OS !== 'web')
        return react_native_1.BackHandler.addEventListener('hardwareBackPress', fn);
    const page = globalThis;
    if (!stack.length)
        (_a = page.addEventListener) === null || _a === void 0 ? void 0 : _a.call(page, 'keydown', onKeyDown);
    stack.push(fn);
    return {
        remove: () => {
            var _a;
            const index = stack.indexOf(fn);
            if (index >= 0)
                stack.splice(index, 1);
            if (!stack.length)
                (_a = page.removeEventListener) === null || _a === void 0 ? void 0 : _a.call(page, 'keydown', onKeyDown);
        },
    };
};
exports.onBack = onBack;
