import React, { useState, useRef, useEffect, useMemo, useCallback, memo } from "react";
import { Pressable } from "./Pressable";
import { Text } from "./Text";
import { Icon } from "./Icon";
import { Modal } from "./Modal";
import { Box } from "./Box";
import { Button } from "./Button";
import { FlatList } from "./FlatList";
import { useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ScrollView } from "./ScrollView";
import { Menu } from "./Menu";
import { Label } from "./Label";
import { useThemeProps } from "./utils/useThemeProps";
import { libT } from "./utils/translate";
import { hasMouse } from "./utils/pointer";
const formatters = new Map();
const cached = (key, create) => {
    let f = formatters.get(key);
    if (!f) {
        f = create();
        formatters.set(key, f);
    }
    return f;
};
const dateFormatter = (locale, options) => cached('d' + locale + JSON.stringify(options), () => new Intl.DateTimeFormat(locale, options));
const formatWith = (d, locale, options) => dateFormatter(locale, options).format(d);
export const formatDateWith = formatWith;
const formatNumber = (n, locale, digits = 2) => cached('n' + locale + digits, () => new Intl.NumberFormat(locale, { minimumIntegerDigits: digits, useGrouping: false })).format(n);
const timeUnits = (locale) => cached('u' + locale, () => {
    try {
        const parts = new Intl.DateTimeFormat(locale, { timeStyle: 'full', hourCycle: 'h23' })
            .formatToParts(new Date(2000, 0, 1, 8, 5, 0));
        const after = (type) => {
            const i = parts.findIndex(p => p.type === type);
            return i >= 0 && parts[i + 1]?.type === 'literal' ? parts[i + 1].value : '';
        };
        const hour = after('hour');
        return !hour || /^[\s:.]*$/.test(hour) ? null : { hour: hour.trimEnd(), minute: after('minute').trimEnd() };
    }
    catch {
        return null;
    }
});
const DATE_PARTS = new Set(['day', 'month', 'year']);
const withLocale = (locale, cfg) => ({ ...cfg, locale });
export const formatDate = (date, cfg) => {
    const d = date instanceof Date ? date : parseDate(date);
    if (!(d instanceof Date) || isNaN(d.getTime()))
        return '';
    const options = { day: "2-digit", month: "2-digit", year: "numeric", ...(cfg?.config || {}) };
    const f = dateFormatter(cfg?.locale || "en-US", options);
    const sep = cfg?.separate;
    if (!sep || ['long', 'short', 'narrow'].includes(options.month) || !f.formatToParts)
        return f.format(d);
    const parts = f.formatToParts(d);
    return parts.map((p, i) => {
        if (p.type !== 'literal')
            return p.value;
        const prevDate = DATE_PARTS.has(parts[i - 1]?.type);
        const next = parts[i + 1];
        if (prevDate && next && DATE_PARTS.has(next.type))
            return sep;
        if (prevDate && /^[.\s]+$/.test(p.value))
            return next ? ' ' : '';
        return p.value;
    }).join('');
};
export const toDateDetails = (d, cfg) => toDetails(d, cfg);
const toDetails = (d, cfg) => ({
    year: d.getFullYear(),
    month: d.getMonth(),
    day: d.getDate(),
    hour: d.getHours(),
    minute: d.getMinutes(),
    weekday: d.getDay(),
    timestamp: d.getTime(),
    iso: d.toISOString(),
    format: formatDate(d, cfg),
});
export const parseDate = (v) => {
    if (v === null || v === undefined || v === '')
        return null;
    if (typeof v === 'object' && ("year" in v || "month" in v || "day" in v || "hour" in v || "weekday" in v || "minute" in v)) {
        if (v.day == null && v.weekday != null)
            return new Date(2012, 0, 1 + v.weekday, v.hour ?? 0, v.minute ?? 0);
        return new Date(v.year ?? 2012, v.month ?? 0, v.day ?? 1, v.hour ?? 0, v.minute ?? 0);
    }
    else if (typeof v == 'object' && ('start' in v || 'end' in v)) {
        const start = parseDate(v.start);
        const end = parseDate(v.end);
        if (!start && !end)
            return null;
        return start ? { start, end } : { start: end, end: null };
    }
    const dateOnly = typeof v === 'string' && /^(\d{4})-(\d{2})-(\d{2})$/.exec(v);
    const d = v == "today" ? new Date()
        : dateOnly ? new Date(+dateOnly[1], +dateOnly[2] - 1, +dateOnly[3])
            : new Date(v);
    return isNaN(d.getTime()) ? null : d;
};
const DAY_MS = 86400000;
const startOfDay = (y, m, d) => new Date(y, m, d).getTime();
const SUNDAY_FIRST = ['en-US', 'en', 'en-CA', 'ja', 'ja-JP', 'ko', 'ko-KR', 'zh', 'zh-CN', 'zh-TW', 'he', 'pt-BR', 'hi'];
const defaultFirstDay = (locale) => (SUNDAY_FIRST.includes(locale) ? 0 : 1);
const HOUR_MS = 3600000;
const MIN_MS = 60000;
const keyOf = (type, d) => {
    switch (type) {
        case 'time': return d.hour * 60 + d.minute;
        case 'year': return d.year;
        case 'month': return d.month;
        case 'month-year': return d.year * 12 + d.month;
        case 'weekday': return d.weekday;
        default: return d.timestamp;
    }
};
const toMatchers = (list) => (list ?? []).map(v => {
    if (v && typeof v === 'object' && !(v instanceof Date))
        return v;
    const d = parseDate(v);
    return d instanceof Date ? { year: d.getFullYear(), month: d.getMonth(), day: d.getDate() } : {};
}).filter(m => Object.keys(m).length > 0);
const matchesAny = (matchers, fields) => matchers.some(m => Object.keys(m).every(k => fields[k] !== undefined && fields[k] === m[k]));
const dayFields = (y, m, d) => ({ year: y, month: m, day: d, weekday: new Date(y, m, d).getDay() });
const overlaps = (from, to, min, max) => (min == null || to >= min) && (max == null || from <= max);
const ITEM_HEIGHT = 42;
const itemLayout = (_, i) => ({ length: ITEM_HEIGHT, offset: ITEM_HEIGHT * i, index: i });
const CHUNK = 60;
const useInfiniteRange = (center, min = 1, max = 9999) => {
    const around = (c) => ({ from: Math.max(min, c - CHUNK), to: Math.min(max, c + CHUNK) });
    const [range, setRange] = useState(() => around(center));
    useEffect(() => {
        if (center < range.from || center > range.to)
            setRange(around(center));
    }, [center]);
    const values = useMemo(() => Array.from({ length: Math.max(range.to - range.from + 1, 0) }, (_, i) => range.from + i), [range]);
    return {
        values,
        onStartReached: () => range.from > min && setRange(r => ({ ...r, from: Math.max(min, r.from - CHUNK) })),
        onEndReached: () => range.to < max && setRange(r => ({ ...r, to: Math.min(max, r.to + CHUNK) })),
    };
};
const listProps = (options, selected, infinite, anchor) => {
    const index = options.findIndex(o => o.value === (selected ?? anchor));
    return {
        keyExtractor: (o) => String(o.value),
        getItemLayout: itemLayout,
        initialScrollIndex: index > 2 ? index - 2 : 0,
        initialNumToRender: 12,
        windowSize: 5,
        ...(infinite && {
            onStartReached: infinite.onStartReached,
            onEndReached: infinite.onEndReached,
            maintainVisibleContentPosition: { minIndexForVisible: 0 },
        }),
    };
};
const OptionButton = ({ option, selected, colorScheme, onPress }) => (<Button h={ITEM_HEIGHT} rounded={0} variant={selected ? "solid" : "ghost"} colorScheme={colorScheme} disabled={option.disabled} onPress={onPress}>
        {option.label}
    </Button>);
const OptionList = ({ options, selected, anchor, onChange, colorScheme, height = 365, infinite }) => (<FlatList data={options} flex={height === 'auto' ? undefined : 1} style={height === 'auto' ? undefined : { height }} contentContainerStyle={{ paddingHorizontal: 8 }} {...listProps(options, selected, infinite, anchor)} renderItem={({ item }) => <OptionButton option={item} selected={selected === item.value} colorScheme={colorScheme} onPress={() => onChange(item.value)}/>}/>);
const PickerMenu = ({ label, options, selected, onSelect, colorScheme, infinite }) => (<Menu useTriggerWidth _trigger={{ flex: 1 }} trigger={({ onPress }) => (<Pressable onPress={onPress} alignItems="center" justifyContent="center" py={1.5} rounded={1} _pressed={{ bg: 'light.50' }}>
                <Text fontWeight="500">{label}</Text>
            </Pressable>)} data={options} renderItem={({ item, close }) => (<OptionButton option={item} selected={selected === item.value} colorScheme={colorScheme} onPress={() => { onSelect(item.value); close(); }}/>)} _contentStyle={{ maxH: 280, ...listProps(options, selected, infinite) }}/>);
function Stepper({ label, menu, onPrev, onNext, prevDisabled, nextDisabled, colorScheme, iconLeft, iconRight, ...props }) {
    return (<Box flexDir="row" alignItems="center" flex={1} {...props}>
            <Button variant="ghost" colorScheme={colorScheme} rounded={40} icon={iconLeft || <Icon name="minus"/>} disabled={prevDisabled} onPress={onPrev}/>
            {menu
            ? <PickerMenu label={label} colorScheme={colorScheme} {...menu}/>
            : <Text flex={1} textAlign="center">{label}</Text>}
            <Button variant="ghost" colorScheme={colorScheme} rounded={40} icon={iconRight || <Icon name="plus"/>} disabled={nextDisabled} onPress={onNext}/>
        </Box>);
}
const DayCell = memo(({ day, label, status, disabled, colorScheme, compact, button, onPress }) => (<Button colorScheme={colorScheme} variant={status === 'edge' ? "solid" : status === 'range' ? "outline" : "ghost"} w={'11%'} mx="1.5%" my={compact ? 0.5 : 1} px={1} py={compact ? 1.5 : 10} borderWidth={1} borderColor={status === 'range' ? undefined : "transparent"} disabled={disabled} _text={{ color: status === 'edge' ? "white.100" : "dark.100", textAlign: "center", numberOfLines: 1 }} {...button} onPress={() => onPress(day)}>
        {label}
    </Button>));
const CalendarGrid = memo(({ year, month, firstDay, dayLabels, isEdge, isDayDisabled, rangeStart, rangeEnd, lo, hi, colorScheme, compact, button, onDay }) => {
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const offset = (new Date(year, month, 1).getDay() - firstDay + 7) % 7;
    const cells = [...Array(offset).fill(null), ...Array.from({ length: daysInMonth }, (_, i) => i + 1)];
    while (cells.length % 7)
        cells.push(null);
    const rows = [];
    for (let i = 0; i < cells.length; i += 7)
        rows.push(cells.slice(i, i + 7));
    return (<Box p={2} pt={compact ? 1 : 2}>
            {rows.map((row, r) => (<Box key={r} flexDir="row">
                    {row.map((day, c) => {
                if (day == null)
                    return <Box key={c} w="11%" mx="1.5%"/>;
                const ts = startOfDay(year, month, day);
                const status = isEdge(day) ? 'edge'
                    : rangeStart != null && rangeEnd != null && ts > rangeStart && ts < rangeEnd ? 'range' : 'none';
                return (<DayCell key={c} day={day} label={dayLabels[day - 1]} status={status} disabled={!overlaps(ts, ts + DAY_MS - 1, lo, hi) || isDayDisabled(year, month, day)} colorScheme={colorScheme} compact={compact} button={button} onPress={onDay}/>);
            })}
                </Box>))}
        </Box>);
});
export function DatePicker(rawProps) {
    let [{ locale = "en-US", placeholder, colorScheme = "primary", type = "calendar", unSelect = false, separate, icon = true, variant: _variant, label, _label, isRequired, value, onChange, _months, _weekdays, _years, _days, _time, _buttonCancel, _buttonDone, clearable, _buttonClear, disabledDates, config: configProp, minValue, maxValue, _icon, isFloat, firstDayOfWeek, _value, ...pressableProps }] = useThemeProps('DatePicker', rawProps);
    const config = { ...configProp, ..._value?.config };
    const valueLocale = _value?.locale || locale;
    const defaultCfg = withLocale(valueLocale, type === "month-year" ? { locale, separate, config: { day: undefined, ...config } }
        : type === "datetime" ? { locale, separate, config: { hour: "2-digit", minute: "2-digit", hourCycle: "h23", ...config } }
            : type === "year" ? { locale, separate, config: { day: undefined, month: undefined, ...config } }
                : type === "month" ? { locale, separate, config: { day: undefined, year: undefined, month: 'long', ...config } }
                    : type === "time" ? { locale, separate, config: { day: undefined, year: undefined, month: undefined, hour: "2-digit", minute: "2-digit", hourCycle: "h23", ...config } }
                        : type === 'weekday' ? { locale, separate, config: { day: undefined, year: undefined, month: undefined, weekday: 'long', ...config } }
                            : { locale, separate, config });
    placeholder = placeholder || (type === "month-year" ? '0000-00'
        : type === "datetime" ? '0000-00-00 00:00'
            : type === "year" ? '0000'
                : type === "month" ? libT('select')
                    : type === 'date-range' ? '0000-00-00 - 0000-00-00'
                        : type === 'time' ? '00:00'
                            : type === 'weekday' ? libT('select')
                                : "0000-00-00");
    const limit = (v) => {
        const d = parseDate(v);
        return d instanceof Date ? toDetails(d) : null;
    };
    const keepsTime = type === "datetime" || type === "time";
    const initDatePicker = () => {
        const d = parseDate(value) || new Date;
        const startDate = d instanceof Date ? d : d.start;
        const endDate = d instanceof Date ? null : d.end;
        if (!keepsTime) {
            startDate.setHours(0, 0, 0, 0);
            endDate?.setHours(0, 0, 0, 0);
        }
        ;
        const start = toDetails(startDate, defaultCfg);
        const end = endDate && toDetails(endDate, defaultCfg);
        if (!value) {
            return {
                confirmed: type === "date-range" ? { start: null, end: null } : null,
                draft: type === "date-range" ? { start: null, end: null } : null,
                temp: start,
                max: limit(maxValue),
                min: limit(minValue)
            };
        }
        return {
            confirmed: type === "date-range" ? { start, end } : start,
            draft: type === "date-range" ? { start, end } : start,
            temp: start,
            max: limit(maxValue),
            min: limit(minValue)
        };
    };
    const [state, setState] = useState(initDatePicker);
    const setPart = (k, v) => setState(s => ({ ...s, [k]: v }));
    const window = useWindowDimensions();
    const insets = useSafeAreaInsets();
    const fieldNode = useRef(null);
    const compact = window.width > window.height && window.height < 560;
    const listHeight = Math.max(ITEM_HEIGHT * 2, Math.min(365, window.height - insets.top - insets.bottom - 110));
    const modal = useRef(null);
    const labelRef = useRef(null);
    const [fieldHeight, setFieldHeight] = useState(0);
    const open = () => {
        const d = new Date;
        if (!keepsTime)
            d.setHours(0, 0, 0, 0);
        const confirmed = state.confirmed;
        let temp = (type === "date-range" ? state.confirmed?.start : state.confirmed) || toDetails(d, defaultCfg);
        if (!confirmed?.timestamp && !confirmed?.start && (fullPicker || type === 'year' || type === 'month-year')) {
            if (lo != null && temp.timestamp < lo)
                temp = toDetails(new Date(lo), defaultCfg);
            else if (hi != null && temp.timestamp > hi)
                temp = toDetails(new Date(hi), defaultCfg);
        }
        setState(p => ({ ...p, draft: confirmed, temp }));
        modal.current.open();
    };
    const clear = () => {
        const empty = type === "date-range" ? { start: null, end: null } : null;
        setState(p => ({ ...p, confirmed: empty, draft: empty }));
        onChange?.(empty);
        modal.current.close();
    };
    const commit = () => {
        setPart("confirmed", state.draft);
        onChange?.(state.draft);
        modal.current.close();
    };
    const { year, month, day, hour, minute } = state.temp;
    const confirmed = state.confirmed;
    const draft = state.draft;
    const isRange = type === "date-range";
    const isDatetime = type === "datetime";
    const firstSync = useRef(true);
    useEffect(() => {
        if (firstSync.current) {
            firstSync.current = false;
            return;
        }
        setState(initDatePicker);
    }, [JSON.stringify([value, type, maxValue, minValue, config, valueLocale])]);
    const hasValue = !!(confirmed?.format || confirmed?.start?.format);
    useEffect(() => { labelRef.current?.animate(hasValue); }, [hasValue]);
    const lo = state.min ? (isDatetime ? state.min.timestamp : startOfDay(state.min.year, state.min.month, state.min.day)) : undefined;
    const hi = state.max ? (isDatetime ? state.max.timestamp : startOfDay(state.max.year, state.max.month, state.max.day) + DAY_MS - 1) : undefined;
    const yearAllowed = (y) => overlaps(startOfDay(y, 0, 1), startOfDay(y + 1, 0, 1) - 1, lo, hi);
    const monthAllowed = (y, m) => overlaps(startOfDay(y, m, 1), startOfDay(y, m + 1, 1) - 1, lo, hi);
    const minK = state.min ? keyOf(type, state.min) : undefined;
    const maxK = state.max ? keyOf(type, state.max) : undefined;
    const goTo = (y, m) => {
        const d = new Date(y, m, 1);
        setPart("temp", { ...state.temp, year: d.getFullYear(), month: d.getMonth() });
    };
    const activeDraft = isRange ? draft?.start : draft;
    const baseDay = activeDraft?.day != null ? startOfDay(activeDraft.year, activeDraft.month, activeDraft.day) : startOfDay(year, month, day);
    const disabledRef = useRef(disabledDates);
    disabledRef.current = disabledDates;
    const disabledKey = typeof disabledDates === 'function' ? 'fn' : JSON.stringify(disabledDates ?? null);
    const matchers = useMemo(() => (typeof disabledDates === 'function' ? [] : toMatchers(disabledDates)), [disabledKey]);
    const isBlocked = useCallback((fields, unit) => {
        const dd = disabledRef.current;
        if (!dd)
            return false;
        if (typeof dd === 'function') {
            const date = new Date(fields.year ?? 2012, fields.month ?? 0, fields.day ?? 1 + (fields.weekday ?? 0), fields.hour ?? 0, fields.minute ?? 0);
            return !!dd(date, unit);
        }
        return matchesAny(matchers, fields);
    }, [matchers]);
    const isDayDisabled = useCallback((y, m, d) => isBlocked(dayFields(y, m, d), 'day'), [isBlocked]);
    const baseDate = new Date(baseDay);
    const baseFields = dayFields(baseDate.getFullYear(), baseDate.getMonth(), baseDate.getDate());
    const hourOk = (dayTs, df, h) => overlaps(dayTs + h * HOUR_MS, dayTs + (h + 1) * HOUR_MS - 1, lo, hi) && !isBlocked({ ...df, hour: h }, 'hour');
    const minuteOk = (dayTs, df, h, m) => overlaps(dayTs + h * HOUR_MS + m * MIN_MS, dayTs + h * HOUR_MS + (m + 1) * MIN_MS - 1, lo, hi) && !isBlocked({ ...df, hour: h, minute: m }, 'minute');
    const findAllowed = (from, dir, max, ok) => {
        for (let v = from; v >= 0 && v <= max; v += dir)
            if (ok(v))
                return v;
        return null;
    };
    const fitTime = (dayTs, df, h, m) => {
        const okH = (v) => hourOk(dayTs, df, v);
        const hh = okH(h) ? h : findAllowed(h, 1, 23, okH) ?? findAllowed(h, -1, 23, okH) ?? h;
        const okM = (v) => minuteOk(dayTs, df, hh, v);
        const mm = okM(m) ? m : findAllowed(m, 1, 59, okM) ?? findAllowed(m, -1, 59, okM) ?? m;
        return [hh, mm];
    };
    const hourAllowed = (h) => hourOk(baseDay, baseFields, h);
    const minuteAllowed = (m) => minuteOk(baseDay, baseFields, hour, m);
    const setTime = (h, m) => {
        setPart("temp", { ...state.temp, hour: h, minute: m });
        if (activeDraft?.day != null) {
            setPart("draft", toDetails(new Date(activeDraft.year, activeDraft.month, activeDraft.day, h, m), defaultCfg));
        }
    };
    const daysLocale = _days?.locale || locale;
    const dayLabels = useMemo(() => Array.from({ length: 31 }, (_, i) => formatWith(new Date(2000, 0, i + 1), daysLocale, { day: _days?.config || "numeric" })), [daysLocale, _days?.config]);
    const firstDay = firstDayOfWeek ?? defaultFirstDay(_weekdays?.locale || locale);
    const weekdayLabels = useMemo(() => Array.from({ length: 7 }, (_, i) => formatWith(new Date(2023, 0, 1 + ((firstDay + i) % 7)), _weekdays?.locale || locale, { weekday: _weekdays?.config || "short" })), [_weekdays?.locale, locale, _weekdays?.config, firstDay]);
    const monthLabels = useMemo(() => Array.from({ length: 12 }, (_, i) => formatWith(new Date(2000, i, 1), _months?.locale || locale, { month: _months?.config || "long" })), [_months?.locale, locale, _months?.config]);
    const timeLocale = _time?.locale || locale;
    const units = timeUnits(timeLocale);
    const hourLabels = useMemo(() => Array.from({ length: 24 }, (_, i) => {
        const cycle = _time?.config?.hourCycle || 'h23';
        if (cycle !== 'h23' && cycle !== 'h24') {
            return formatWith(new Date(2000, 0, 1, i), timeLocale, { hour: _time?.config?.hour || "2-digit", hourCycle: cycle });
        }
        const digits = units ? (_time?.config?.hour === '2-digit' ? 2 : 1) : (_time?.config?.hour === 'numeric' ? 1 : 2);
        return formatNumber(i, timeLocale, digits) + (units?.hour ?? '');
    }), [_time?.locale, locale, _time?.config?.hour, _time?.config?.hourCycle]);
    const minuteLabels = useMemo(() => Array.from({ length: 60 }, (_, i) => formatNumber(i, timeLocale, _time?.config?.minute === 'numeric' ? 1 : 2) + (units?.minute ?? '')), [_time?.locale, locale, _time?.config?.minute]);
    const currentYearLabel = useMemo(() => formatWith(new Date(year, 0, 1), _years?.locale || locale, { year: _years?.config || 'numeric' }), [year, _years?.locale, locale, _years?.config]);
    const dayStamp = (d) => (d?.year != null ? startOfDay(d.year, d.month, d.day) : undefined);
    const startTs = dayStamp(isRange ? draft?.start : draft);
    const endTs = isRange ? dayStamp(draft?.end) : undefined;
    const isEdge = useCallback((d) => {
        const ts = startOfDay(year, month, d);
        return ts === startTs || ts === endTs;
    }, [year, month, startTs, endTs]);
    const onDayRef = useRef(null);
    onDayRef.current = (d) => {
        let date = new Date(year, month, d, hour, minute);
        if (isDatetime && lo != null && date.getTime() < lo)
            date = new Date(lo);
        if (isDatetime && hi != null && date.getTime() > hi)
            date = new Date(hi);
        if (isDatetime) {
            const [h, m] = fitTime(startOfDay(year, month, d), dayFields(year, month, d), date.getHours(), date.getMinutes());
            date = new Date(year, month, d, h, m);
        }
        const details = toDetails(date, defaultCfg);
        if (isDatetime)
            setPart("temp", { ...state.temp, hour: details.hour, minute: details.minute });
        const ts = dayStamp(details);
        const selected = ts === startTs || ts === endTs;
        if (selected && unSelect && !isRange)
            return setPart("draft", null);
        if (!isRange)
            return setPart("draft", details);
        if (!draft?.start)
            return setPart("draft", { start: details, end: null });
        if (!draft?.end)
            return setPart("draft", draft.start.timestamp > details.timestamp ? { start: details, end: draft.start } : { ...draft, end: details });
        if (details.timestamp < draft.start.timestamp) {
            setPart("draft", { start: details, end: draft.end });
        }
        else if (details.timestamp > draft.end.timestamp) {
            setPart("draft", { start: draft.start, end: details });
        }
        else {
            const distStart = Math.abs(details.timestamp - draft.start.timestamp);
            const distEnd = Math.abs(draft.end.timestamp - details.timestamp);
            setPart("draft", distStart <= distEnd ? { start: details, end: draft.end } : { start: draft.start, end: details });
        }
    };
    const onDay = useCallback((d) => onDayRef.current?.(d), []);
    const fullPicker = type == 'calendar' || isDatetime || isRange;
    const listYear = fullPicker ? year : (draft?.year ?? year);
    const years = useInfiniteRange(listYear);
    const yearOptions = useMemo(() => years.values.map(y => ({
        value: y,
        label: formatWith(new Date(y, 0, 1), _years?.locale || locale, { year: _years?.config || 'numeric' }),
        disabled: isBlocked({ year: y }, 'year') || (fullPicker ? !overlaps(startOfDay(y, 0, 1), startOfDay(y + 1, 0, 1) - 1, lo, hi)
            : type === 'month-year' ? !overlaps(y * 12, y * 12 + 11, minK, maxK)
                : !overlaps(y, y, minK, maxK)),
    })), [years.values, fullPicker, type, lo, hi, minK, maxK, _years?.locale, locale, _years?.config, isBlocked]);
    const selYear = draft?.year ?? year;
    const monthOptions = useMemo(() => monthLabels.map((label, m) => ({
        value: m,
        label,
        disabled: isBlocked(fullPicker ? { year: year, month: m } : type === 'month-year' ? { year: selYear, month: m } : { month: m }, 'month')
            || (fullPicker ? !overlaps(startOfDay(year, m, 1), startOfDay(year, m + 1, 1) - 1, lo, hi)
                : type === 'month-year' ? !overlaps(selYear * 12 + m, selYear * 12 + m, minK, maxK)
                    : !overlaps(m, m, minK, maxK)),
    })), [monthLabels, fullPicker, type, year, selYear, lo, hi, minK, maxK, isBlocked]);
    const selHour = draft?.hour ?? 0;
    const hourOptions = useMemo(() => hourLabels.map((label, h) => ({
        value: h, label,
        disabled: isDatetime ? !hourAllowed(h) : !overlaps(h * 60, h * 60 + 59, minK, maxK) || isBlocked({ hour: h }, 'hour'),
    })), [hourLabels, isDatetime, baseDay, lo, hi, minK, maxK, isBlocked]);
    const minuteOptions = useMemo(() => minuteLabels.map((label, m) => ({
        value: m, label,
        disabled: isDatetime
            ? !minuteAllowed(m)
            : !overlaps(selHour * 60 + m, selHour * 60 + m, minK, maxK) || isBlocked({ hour: selHour, minute: m }, 'minute'),
    })), [minuteLabels, isDatetime, baseDay, hour, selHour, lo, hi, minK, maxK, isBlocked]);
    const weekdayOptions = useMemo(() => Array.from({ length: 7 }, (_, i) => ({
        value: i,
        label: formatWith(new Date(2012, 0, i + 1), _weekdays?.locale || locale, { weekday: _weekdays?.config || 'long' }),
        disabled: !overlaps(i, i, minK, maxK) || isBlocked({ weekday: i }, 'weekday'),
    })), [_weekdays?.locale, locale, _weekdays?.config, minK, maxK, isBlocked]);
    const prevHour = isDatetime ? findAllowed(hour - 1, -1, 23, hourAllowed) : null;
    const nextHour = isDatetime ? findAllowed(hour + 1, 1, 23, hourAllowed) : null;
    const prevMinute = isDatetime ? findAllowed(minute - 1, -1, 59, minuteAllowed) : null;
    const nextMinute = isDatetime ? findAllowed(minute + 1, 1, 59, minuteAllowed) : null;
    const prevMonth = new Date(year, month - 1, 1);
    const nextMonth = new Date(year, month + 1, 1);
    const field = (<Pressable _pressed={{ opacity: 0.7 }} borderWidth={1} borderColor="light.100" rounded={1} py={2} px={3} flexDir="row" justifyContent={'space-between'} alignItems="center" {...pressableProps} onLayout={e => {
            fieldNode.current = e.nativeEvent.target;
            setFieldHeight(e.nativeEvent.layout.height);
            pressableProps.onLayout?.(e);
        }} onPress={e => {
            open();
            pressableProps.onPress?.(e);
        }}>
                {hasValue
            ? `${confirmed?.start?.format || confirmed?.format}${confirmed?.end?.format ? " - " + confirmed.end.format : ""}`
            : isFloat && label ? ' ' : placeholder}
                {icon === true ? <Icon name="calendar" color={'dark.50'} {..._icon}/> : icon}
            </Pressable>);
    const steppers = fullPicker && (<Box flexDir={compact ? 'column' : 'row'} p={3} gap={compact ? 2 : 4}>
            <Stepper flex={compact ? undefined : 1} label={currentYearLabel} iconLeft={<Icon name="arrow-left"/>} iconRight={<Icon name="arrow-right"/>} prevDisabled={!yearAllowed(year - 1)} nextDisabled={!yearAllowed(year + 1)} onPrev={() => goTo(year - 1, month)} onNext={() => goTo(year + 1, month)} menu={{ options: yearOptions, selected: year, onSelect: y => goTo(y, month), infinite: years }} colorScheme={colorScheme}/>
            <Stepper flex={compact ? undefined : 1} label={monthLabels[month]} iconLeft={<Icon name="arrow-left"/>} iconRight={<Icon name="arrow-right"/>} prevDisabled={!monthAllowed(prevMonth.getFullYear(), prevMonth.getMonth())} nextDisabled={!monthAllowed(nextMonth.getFullYear(), nextMonth.getMonth())} onPrev={() => goTo(year, month - 1)} onNext={() => goTo(year, month + 1)} menu={{ options: monthOptions, selected: month, onSelect: m => goTo(year, m) }} colorScheme={colorScheme}/>
        </Box>);
    const calendar = fullPicker && (<>
            <Box flexDir="row" p={2} py={compact ? 1 : 2} bg="light.50">
                {weekdayLabels.map((w, i) => <Text key={i} w="11%" mx="1.5%" textAlign="center" {..._weekdays?._text}>{w}</Text>)}
            </Box>
            <CalendarGrid year={year} month={month} firstDay={firstDay} dayLabels={dayLabels} isEdge={isEdge} isDayDisabled={isDayDisabled} rangeStart={isRange ? startTs : undefined} rangeEnd={isRange ? endTs : undefined} lo={lo} hi={hi} colorScheme={colorScheme} compact={compact} button={_days?._button} onDay={onDay}/>
        </>);
    const timeSteppers = isDatetime && (<Box flexDir="row" p={3} py={compact ? 0 : 3} gap={compact ? 1 : 12} alignItems="center">
            <Stepper label={hourLabels[hour]} borderWidth={1} borderColor="light.100" rounded={2} prevDisabled={prevHour == null} nextDisabled={nextHour == null} onPrev={() => prevHour != null && setTime(...fitTime(baseDay, baseFields, prevHour, minute))} onNext={() => nextHour != null && setTime(...fitTime(baseDay, baseFields, nextHour, minute))} menu={{ options: hourOptions, selected: hour, onSelect: h => setTime(...fitTime(baseDay, baseFields, h, minute)) }} colorScheme={colorScheme}/>
            <Text>:</Text>
            <Stepper label={minuteLabels[minute]} borderWidth={1} borderColor="light.100" rounded={2} prevDisabled={prevMinute == null} nextDisabled={nextMinute == null} onPrev={() => prevMinute != null && setTime(hour, prevMinute)} onNext={() => nextMinute != null && setTime(hour, nextMinute)} menu={{ options: minuteOptions, selected: minute, onSelect: m => setTime(hour, m) }} colorScheme={colorScheme}/>
        </Box>);
    const buttons = (<Box flexDir="row" p={3} mt={compact ? undefined : 1} style={{ gap: 12 }}>
            {clearable &&
            <Button variant="ghost" colorScheme={colorScheme} flex={1} children={libT("clear")} disabled={!hasValue && !(isRange ? draft?.start : draft)} {..._buttonClear} onPress={clear}/>}
            <Button variant="outline" colorScheme={colorScheme} flex={1} children={libT("cancel")} {..._buttonCancel} onPress={() => modal.current?.close()}/>
            <Button flex={1} colorScheme={colorScheme} children={libT("done")} {..._buttonDone} disabled={isRange && !!draft?.start && !draft?.end || _buttonDone?.disabled} onPress={commit}/>
        </Box>);
    return (<>
            
            {label
            ? <View>
                    <Label ref={labelRef} isFloat={isFloat} isRequired={isRequired} fieldHeight={fieldHeight} {..._label}>{label}</Label>
                    {field}
                </View>
            : field}

            
            <Modal ref={modal} anchor={fieldNode} anchorWidth={compact && fullPicker ? 640 : 340} _contentStyle={hasMouse() ? { h: "auto", rounded: 2 } : { h: "auto", roundedTop: 40 }} buttonClose={false}>

                {fullPicker && (compact
            ? <Box flexDir="row" flexShrink={1}>
                        <Box flex={1} justifyContent="space-between" py={1}>
                            <Box>
                                {steppers}
                                {timeSteppers}
                            </Box>
                            {buttons}
                        </Box>
                        <ScrollView flex={1.4} flexGrow={1.4} showsVerticalScrollIndicator={false}>{calendar}</ScrollView>
                    </Box>
            : <>
                        {steppers}
                        {calendar}
                        {timeSteppers}
                    </>)}

                {(type == 'month-year' || type == 'year' || type == 'month') &&
            <Box flexDir="row" px={1} pt={4}>
                        {(type == 'month-year' || type == 'year') &&
                    <OptionList options={yearOptions} selected={draft?.year} anchor={year} colorScheme={colorScheme} height={listHeight} infinite={years} onChange={e => {
                            let k = e * 12 + (draft?.month ?? 0);
                            if (type === 'month-year')
                                k = Math.min(Math.max(k, minK ?? k), maxK ?? k);
                            setPart('draft', toDetails(new Date(Math.floor(k / 12), k % 12), defaultCfg));
                        }}/>}
                        {(type == 'month-year' || type == 'month') &&
                    <OptionList options={monthOptions} selected={draft?.month} height={listHeight} anchor={month} colorScheme={colorScheme} onChange={e => setPart('draft', toDetails(new Date(draft?.year ?? year, e), defaultCfg))}/>}
                    </Box>}

                {type == 'time' &&
            <Box flexDir="row" px={1} pt={4}>
                        <OptionList options={hourOptions} selected={draft?.hour} height={listHeight} colorScheme={colorScheme} onChange={e => {
                    const date = toDetails(new Date(2000, 0, 1, e, draft?.minute || 0), defaultCfg);
                    setPart('draft', { ...date, minute: draft?.minute });
                }}/>
                        <OptionList options={minuteOptions} selected={draft?.minute} height={listHeight} colorScheme={colorScheme} onChange={e => {
                    const date = toDetails(new Date(2000, 0, 1, draft?.hour || 0, e), defaultCfg);
                    setPart('draft', { ...date, hour: draft?.hour });
                }}/>
                    </Box>}

                {type == 'weekday' &&
            <Box px={1} pt={4}>
                        <OptionList options={weekdayOptions} selected={draft?.weekday} colorScheme={colorScheme} height={compact ? listHeight : 'auto'} onChange={e => setPart('draft', toDetails(new Date(2012, 0, e + 1), defaultCfg))}/>
                    </Box>}

                {!(fullPicker && compact) && buttons}
            </Modal>
        </>);
}
