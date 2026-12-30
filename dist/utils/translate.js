import { useSyncExternalStore } from 'react';
import { getDeviceLanguage } from './helpers';
import AsyncStorage from '@react-native-async-storage/async-storage';
const languages = { en: {}, es: {} };
let currentLang = getDeviceLanguage();
let translations = languages[currentLang] || {};
let listeners = [];
const LANGUAGE_KEY = '@app_language';
const LIB_TEXTS = {
    en: {
        required: 'Required field',
        email: 'Invalid email',
        number: 'Must be a numeric value',
        minLength: 'Minimum length is {{min}}',
        pattern: 'The value does not match the expected format.',
        maxLength: 'Maximum length is {{max}}',
        phone: 'Invalid phone number',
        url: 'Invalid URL',
        integer: 'Must be a whole number',
        positive: 'Must be greater than 0',
        min: 'Minimum value is {{min}}',
        max: 'Maximum value is {{max}}',
        sameAs: 'Values do not match',
        alpha: 'Only letters are allowed',
        alphanumeric: 'Only letters and numbers are allowed',
        minItems: 'Select at least {{min}}',
        maxItems: 'Select at most {{max}}',
        fileTypes: 'File type not allowed ({{types}})',
        maxFileSize: 'File is too large (max {{size}})',
        cancel: 'Cancel',
        done: 'Done',
        clear: 'Clear',
        noData: 'No data',
        others: 'Others',
        readMore: 'Read more',
        readLess: 'Read less',
        normal: 'Normal',
        heading: 'Heading {{n}}',
        fontSmall: 'Small',
        fontNormal: 'Normal',
        fontLarge: 'Large',
        fontHuge: 'Huge',
        insertLink: 'Insert link',
        linkUrl: 'URL',
        linkText: 'Text',
        removeLink: 'Remove',
        textColor: 'Text color',
        highlight: 'Highlight',
        noColor: 'No color',
        insertImage: 'Insert image',
        imageUrl: 'Image URL',
        table: 'Table',
        insertTable: 'Table {{size}}',
        addRow: 'Add row',
        addColumn: 'Add column',
        deleteRow: 'Delete row',
        deleteColumn: 'Delete column',
        deleteTable: 'Delete table',
        lineHeight: 'Line spacing',
        letterSpacing: 'Letter spacing',
        pageRange: '{{from}}–{{to}} of {{total}}',
        filters: 'Filters',
        clearFilters: 'Clear filters',
        apply: 'Apply',
        loading: 'Loading…',
        noResults: 'No results',
        loadError: 'Could not load',
        cropHint: 'Drag to select the area to keep',
        typeText: 'Type something…',
        discardHint: 'Press back again to discard the changes',
        pixelate: 'Pixelate',
        blur: 'Blur',
        pickColor: 'Pick from the photo',
        pickHint: 'Tap the photo to pick a color',
        fillHint: 'Tap an area to fill it',
        fillInside: 'Inside the drawing',
        fillByColor: 'By color of the photo',
        exposure: 'Exposure',
        brightness: 'Brightness',
        contrast: 'Contrast',
        saturation: 'Saturation',
        vibrance: 'Vibrance',
        warmth: 'Warmth',
        tint: 'Tint',
        highlights: 'Highlights',
        shadows: 'Shadows',
        vignette: 'Vignette',
        pdfPassword: 'This PDF is password protected',
        wrongPassword: 'Wrong password',
        password: 'Password',
        open: 'Open',
        pdfError: 'Could not open the PDF',
        search: 'Search',
        slideToConfirm: 'Slide to confirm',
        holdHint: 'Press and hold to confirm',
        retry: 'Retry',
        loadMore: 'Load more',
        total: 'Total',
        select: '- SELECT -',
        agoNow: 'now',
        agoMinutes: '{{n}} min ago',
        agoHours: '{{n}} h ago',
        agoDays: '{{n}} d ago',
        tooltipHint: 'Shows more information',
        breadcrumbs: 'Breadcrumbs',
    },
    es: {
        required: 'Campo requerido',
        email: 'Correo inválido',
        number: 'Debe ser un valor numérico',
        minLength: 'El mínimo es de {{min}} valores',
        pattern: 'El valor no coincide con el formato esperado.',
        maxLength: 'El máximo es de {{max}} caracteres',
        phone: 'Teléfono no válido',
        url: 'URL no válida',
        integer: 'Debe ser un número entero',
        positive: 'Debe ser mayor que 0',
        min: 'El valor mínimo es {{min}}',
        max: 'El valor máximo es {{max}}',
        sameAs: 'Los valores no coinciden',
        alpha: 'Solo se permiten letras',
        alphanumeric: 'Solo se permiten letras y números',
        minItems: 'Elige al menos {{min}}',
        maxItems: 'Elige como máximo {{max}}',
        fileTypes: 'Tipo de archivo no permitido ({{types}})',
        maxFileSize: 'El archivo es demasiado grande (máx. {{size}})',
        cancel: 'Cancelar',
        done: 'Aceptar',
        clear: 'Limpiar',
        noData: 'Sin datos',
        others: 'Otros',
        readMore: 'Leer más',
        readLess: 'Leer menos',
        normal: 'Normal',
        heading: 'Título {{n}}',
        fontSmall: 'Pequeño',
        fontNormal: 'Normal',
        fontLarge: 'Grande',
        fontHuge: 'Enorme',
        insertLink: 'Insertar enlace',
        linkUrl: 'URL',
        linkText: 'Texto',
        removeLink: 'Quitar',
        textColor: 'Color del texto',
        highlight: 'Resaltado',
        noColor: 'Sin color',
        insertImage: 'Insertar imagen',
        imageUrl: 'URL de la imagen',
        table: 'Tabla',
        insertTable: 'Tabla {{size}}',
        addRow: 'Añadir fila',
        addColumn: 'Añadir columna',
        deleteRow: 'Eliminar fila',
        deleteColumn: 'Eliminar columna',
        deleteTable: 'Eliminar tabla',
        lineHeight: 'Interlineado',
        letterSpacing: 'Espaciado',
        pageRange: '{{from}}–{{to}} de {{total}}',
        filters: 'Filtros',
        clearFilters: 'Limpiar filtros',
        apply: 'Aplicar',
        loading: 'Cargando…',
        noResults: 'Sin resultados',
        loadError: 'No se pudo cargar',
        cropHint: 'Arrastra para elegir la zona que quieres conservar',
        typeText: 'Escribe algo…',
        discardHint: 'Pulsa atrás otra vez para descartar los cambios',
        pixelate: 'Pixelar',
        blur: 'Desenfocar',
        pickColor: 'Tomar de la foto',
        pickHint: 'Toca la foto para tomar un color',
        fillHint: 'Toca una zona para rellenarla',
        fillInside: 'Dentro de lo dibujado',
        fillByColor: 'Por el color de la foto',
        exposure: 'Exposición',
        brightness: 'Brillo',
        contrast: 'Contraste',
        saturation: 'Saturación',
        vibrance: 'Intensidad',
        warmth: 'Calidez',
        tint: 'Tinte',
        highlights: 'Luces',
        shadows: 'Sombras',
        vignette: 'Viñeta',
        pdfPassword: 'Este PDF tiene contraseña',
        wrongPassword: 'Contraseña incorrecta',
        password: 'Contraseña',
        open: 'Abrir',
        pdfError: 'No se pudo abrir el PDF',
        search: 'Buscar',
        slideToConfirm: 'Desliza para confirmar',
        holdHint: 'Mantén pulsado para confirmar',
        retry: 'Reintentar',
        loadMore: 'Cargar más',
        total: 'Total',
        select: '- SELECCIONE -',
        agoNow: 'ahora',
        agoMinutes: 'hace {{n}} min',
        agoHours: 'hace {{n}} h',
        agoDays: 'hace {{n}} d',
        tooltipHint: 'Muestra más información',
        breadcrumbs: 'Ruta de navegación',
    },
};
const interpolate = (text, params) => {
    if (params) {
        for (const [k, v] of Object.entries(params)) {
            text = text.replace(new RegExp(`{{${k}}}`, 'g'), String(v));
        }
    }
    return text;
};
export const initTranslate = (languagesJSON) => {
    (async () => {
        const saved = await AsyncStorage.getItem(LANGUAGE_KEY);
        if (saved) {
            setLang(saved);
        }
        else {
            await AsyncStorage.setItem(LANGUAGE_KEY, currentLang);
        }
    })();
    setLanguages(languagesJSON);
};
export const setLanguages = (languagesJSON) => {
    Object.assign(languages, languagesJSON);
    translations = languages[currentLang] || {};
};
export const setLang = async (lang) => {
    if (!languages[lang])
        return;
    currentLang = lang;
    translations = languages[lang];
    listeners.forEach(fn => fn());
    await AsyncStorage.setItem(LANGUAGE_KEY, lang);
};
export const getLang = () => currentLang;
export const t = (key, params, option) => {
    const value = key.split('.').reduce((prev, curr) => prev?.[curr], translations);
    let text = typeof value === 'string' ? value : key;
    text = text.split(' | ').reverse().reduce((prev, curr, _i, arr) => {
        const opt = curr.split(':')?.[0];
        return option?.[opt] ? curr.replace(opt + ': ', '') : (prev || arr.at(-1));
    }, '');
    return interpolate(text, params);
};
export const libT = (key, params) => {
    const custom = translations?.easynat?.[key];
    const text = typeof custom === 'string' ? custom : (LIB_TEXTS[currentLang] || LIB_TEXTS.en)[key];
    return interpolate(text, params);
};
export const subscribe = (listener) => {
    listeners.push(listener);
    return () => {
        listeners = listeners.filter(fn => fn !== listener);
    };
};
export function useI18n() {
    const lang = useSyncExternalStore(subscribe, getLang);
    return { t, lang, setLang, setLanguages };
}
const MINUTE = 60000;
const HOUR = 3600000;
const DAY = 86400000;
export function ago(ts, now = Date.now()) {
    const time = ts instanceof Date ? ts.getTime() : typeof ts === 'string' ? new Date(ts).getTime() : ts;
    const diff = +now - time;
    if (!Number.isFinite(diff))
        return '';
    if (diff < MINUTE)
        return libT('agoNow');
    if (diff < HOUR)
        return libT('agoMinutes', { n: Math.floor(diff / MINUTE) });
    if (diff < DAY)
        return libT('agoHours', { n: Math.floor(diff / HOUR) });
    if (diff < 30 * DAY)
        return libT('agoDays', { n: Math.floor(diff / DAY) });
    return new Date(time).toLocaleDateString(getLang());
}
