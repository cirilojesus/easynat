"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __rest = (this && this.__rest) || function (s, e) {
    var t = {};
    for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p) && e.indexOf(p) < 0)
        t[p] = s[p];
    if (s != null && typeof Object.getOwnPropertySymbols === "function")
        for (var i = 0, p = Object.getOwnPropertySymbols(s); i < p.length; i++) {
            if (e.indexOf(p[i]) < 0 && Object.prototype.propertyIsEnumerable.call(s, p[i]))
                t[p[i]] = s[p[i]];
        }
    return t;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.Icon = void 0;
const react_1 = __importStar(require("react"));
const youricons_1 = require("youricons");
const DEFAULT_PROPS_1 = require("./utils/DEFAULT_PROPS");
const useThemeProps_1 = require("./utils/useThemeProps");
// Con require: youricons/native se publica en TypeScript y, con import, el compilador revisaría su código en cada app
const { YIcon } = require("youricons/native");
const DRAW_VARIANTS = new Set(youricons_1.VARIANTS);
let known;
const warned = new Set();
const warnOnce = (message) => {
    if (warned.has(message))
        return;
    warned.add(message);
    console.warn(message);
};
/**
 * Un icono de youricons (o de otra librería, con `as`) con colores del tema y props de estilo
 * @example <Icon name="heart" variant="duotone" color="danger.100" size={24} />
 * <Icon as={Feather} name="heart" color="danger.100" />
 */
exports.Icon = (0, react_1.forwardRef)((rawProps, ref) => {
    // Defaults → theme.components.Icon → variante → props → plataforma
    const [_a, theme] = (0, useThemeProps_1.useThemeProps)('Icon', rawProps, { defaults: { size: 18 } }), { variant, as: Family, name, size, color = 'text', style, secondaryColor } = _a, props = __rest(_a, ["variant", "as", "name", "size", "color", "style", "secondaryColor"]);
    const toColor = (value) => { var _a; return ((_a = theme.colors) === null || _a === void 0 ? void 0 : _a[value]) || value; };
    const shared = Object.assign(Object.assign({}, (0, DEFAULT_PROPS_1.withoutStyleProps)(props)), { name, size, color: toColor(color), style: [style, ...(0, DEFAULT_PROPS_1.DEFAULT_PROPS)(props, theme)] });
    if (Family && typeof Family !== 'string')
        return <Family {...shared} ref={ref}/>;
    if (process.env.NODE_ENV !== 'production') {
        if (typeof Family === 'string')
            warnOnce(`easynat: <Icon as="${Family}"> ya no existe. Usa <Icon name="…"> (youricons) o pasa el componente: as={${Family}}`);
        known !== null && known !== void 0 ? known : (known = new Set(youricons_1.iconNames));
        if (!known.has(name))
            warnOnce(`easynat: el icono "${name}" no está en youricons, no se verá nada`);
    }
    // De "variant", los nombres de youricons son el estilo del dibujo; los del tema ya los aplicó useThemeProps
    const drawing = String(variant !== null && variant !== void 0 ? variant : '').split(/\s+/).filter(v => DRAW_VARIANTS.has(v)).pop();
    return <YIcon {...shared} variant={drawing} secondaryColor={toColor(secondaryColor)}/>;
});
