import React, { forwardRef, useEffect, useImperativeHandle, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { Pressable } from "react-native";
import { Box } from "./Box";
import { Button } from "./Button";
import { Control, FormGroupRef } from "./EAForm";
import { Icon } from "./Icon";
import { Select } from "./Select";
import { Text } from "./Text";
import { getLang, libT } from "./utils/translate";
import { useThemeProps } from "./utils/useThemeProps";
const isEmptyValue = (v) => v === undefined || v === null || v === '' || v === false
    || (Array.isArray(v) && v.length === 0)
    || (typeof v === 'object' && !Array.isArray(v) && v !== null && 'start' in v && !v.start && !v.end);
const emptyOf = (f) => (f.type === 'switch' || f.type === 'checkbox' ? false : f.type === 'autocomplete' && f.props?.multiple ? [] : null);
const outValue = (field, v) => {
    if (field.type === 'autocomplete')
        return Array.isArray(v) ? v.map(o => o?.value ?? o) : v?.value ?? v;
    return v;
};
export const cleanFilters = (fields, values) => Object.fromEntries(fields.filter(f => !isEmptyValue(values?.[f.name])).map(f => [f.name, outValue(f, values[f.name])]));
export const filterCount = (fields, values) => fields.filter(f => !isEmptyValue(values?.[f.name])).length;
const dateText = (iso) => {
    const d = new Date(iso);
    return isNaN(d.getTime()) ? String(iso) : d.toLocaleDateString(getLang());
};
const chipText = (field, v) => {
    if (field.formatChip)
        return field.formatChip(v);
    const label = field.label ?? field.name;
    const option = (val) => field.options?.find(o => o.value == (val?.value ?? val))?.label ?? String(val?.label ?? val);
    switch (field.type) {
        case 'switch':
        case 'checkbox': return label;
        case 'select':
        case 'radio': return `${label}: ${option(v)}`;
        case 'autocomplete': return `${label}: ${Array.isArray(v) ? v.map(option).join(', ') : option(v)}`;
        case 'date': return `${label}: ${dateText(v)}`;
        case 'dateRange': return `${label}: ${v.start ? dateText(v.start) : '…'} – ${v.end ? dateText(v.end) : '…'}`;
        default: return field.label ? `${label}: ${v}` : `“${v}”`;
    }
};
const normalize = (s) => String(s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const day = (v) => (v instanceof Date ? v.toISOString() : String(v ?? '')).slice(0, 10);
export function filterData(rows, values, fields) {
    const active = fields.filter(f => !isEmptyValue(values?.[f.name]));
    if (!active.length)
        return rows;
    return rows.filter(row => active.every(f => {
        const raw = values[f.name];
        if (f.match)
            return f.match(row, outValue(f, raw));
        const keys = (f.searchIn?.length ? f.searchIn : [f.name]);
        const cell = row?.[keys[0]];
        switch (f.type ?? 'text') {
            case 'text': {
                const q = normalize(raw);
                return keys.some(k => normalize(row?.[k]).includes(q));
            }
            case 'select':
            case 'radio': return cell == raw;
            case 'autocomplete': {
                const v = outValue(f, raw);
                return Array.isArray(v) ? v.some(x => x == cell) : cell == v;
            }
            case 'switch':
            case 'checkbox': return !!cell;
            case 'date': {
                const a = day(cell), b = day(raw);
                return f.compare === 'to' ? a <= b : f.compare === 'equal' ? a === b : a >= b;
            }
            case 'dateRange': {
                const a = day(cell);
                return (!raw.start || a >= day(raw.start)) && (!raw.end || a <= day(raw.end));
            }
            default: return true;
        }
    }));
}
const isTyping = (field) => !field || !field.type || field.type === 'text';
const noop = () => () => { };
const EMPTY = {};
const useStoreParams = (store) => useSyncExternalStore(store ? store.subscribe : noop, () => (store ? store.getState().params : EMPTY));
export const FilterChips = ({ fields, value, store, onChange, showClearAll, _chip, _chipText, ...boxProps }) => {
    const params = useStoreParams(store);
    const values = store ? params : value ?? {};
    const active = fields.filter(f => !isEmptyValue(values[f.name]));
    if (!active.length)
        return null;
    const remove = (names) => {
        const next = { ...values };
        names.forEach(n => delete next[n]);
        if (store)
            store.setParams(Object.fromEntries(names.map(n => [n, undefined])));
        onChange?.(cleanFilters(fields, next));
    };
    const chip = (key, text, onPress, label) => (<Box key={key} flexDir="row" alignItems="center" gap={1} bg="light.50" rounded={20} pl={2.5} pr={1} py={1} {..._chip}>
            <Text fontSize={12} numberOfLines={1} style={{ maxWidth: 220 }} {..._chipText}>{text}</Text>
            <Pressable onPress={onPress} hitSlop={8} accessibilityRole="button" accessibilityLabel={label}>
                <Icon name="x" size={14} color="gray.100"/>
            </Pressable>
        </Box>);
    return (<Box flexDir="row" flexWrap="wrap" gap={6} {...boxProps}>
            {active.map(f => chip(f.name, chipText(f, values[f.name]), () => remove([f.name]), `× ${f.label ?? f.name}`))}
            {showClearAll && active.length > 1 && chip('__all', libT('clearFilters'), () => remove(active.map(f => f.name)), libT('clearFilters'))}
        </Box>);
};
export const Filter = forwardRef((rawProps, ref) => {
    const [p] = useThemeProps('Filter', rawProps);
    const { fields, onChange, store, value: valueProp, mode = 'live', onApply, debounce = 400, showChips = false, showClear = fields.length > 1, clearText, applyText, _control, _actions, _clear, _apply, _chip, _chipText, variant: _v, ...boxProps } = p;
    const storeParams = useStoreParams(store);
    const value = store ? storeParams : valueProp;
    const byName = useMemo(() => Object.fromEntries(fields.map(f => [f.name, f])), [fields]);
    const initialOf = (f) => {
        const v = value?.[f.name];
        if (v === undefined || v === null)
            return f.defaultValue ?? emptyOf(f);
        if (f.type === 'autocomplete')
            return Array.isArray(v) ? v.map(x => f.options?.find(o => o.value == x) ?? x) : f.options?.find(o => o.value == v) ?? v;
        return v;
    };
    const [form] = useState(() => new FormGroupRef(Object.fromEntries(fields.map(f => [f.name, [initialOf(f)]]))));
    const onChangeRef = useRef(onChange);
    onChangeRef.current = onChange;
    const latest = useRef({ fields, byName, store });
    latest.current = { fields, byName, store };
    useEffect(() => { fields.forEach(f => { if (!form.hasControl(f.name))
        form.addControl(f.name, [initialOf(f)]); }); }, [fields]);
    const [applied, setApplied] = useState(() => form.getValues());
    const emit = (all) => {
        const { fields, store } = latest.current;
        setApplied(all);
        const clean = cleanFilters(fields, all);
        store?.setParams(Object.fromEntries(fields.map(f => [f.name, clean[f.name]])));
        onChangeRef.current?.(clean, all);
        return clean;
    };
    const timer = useRef(undefined);
    useEffect(() => {
        let prev = form.getValues();
        const unsubscribe = form.subscribe('FORM_REF')(() => {
            const now = form.getValues();
            const changed = Object.keys(now).find(k => JSON.stringify(now[k]) !== JSON.stringify(prev[k]));
            prev = now;
            if (!changed || mode !== 'live')
                return;
            clearTimeout(timer.current);
            if (isTyping(latest.current.byName[changed]) && debounce > 0)
                timer.current = setTimeout(() => emit(form.getValues()), debounce);
            else
                emit(now);
        });
        return () => { unsubscribe(); clearTimeout(timer.current); };
    }, [mode, debounce]);
    const valueKey = JSON.stringify(cleanFilters(fields, value ?? {}));
    useEffect(() => {
        if (!value)
            return;
        if (JSON.stringify(cleanFilters(fields, form.getValues())) === valueKey)
            return;
        const next = Object.fromEntries(fields.map(f => [f.name, initialOf(f)]));
        clearTimeout(timer.current);
        form.setValue(next);
        setApplied(next);
    }, [valueKey]);
    const clearFields = (names) => {
        clearTimeout(timer.current);
        form.setValue(Object.fromEntries(fields.filter(f => names.includes(f.name)).map(f => [f.name, emptyOf(f)])));
        emit(form.getValues());
    };
    const clear = () => clearFields(fields.map(f => f.name));
    const apply = () => { clearTimeout(timer.current); onApply?.(emit(form.getValues())); };
    useImperativeHandle(ref, () => ({ clear, apply, getValues: () => cleanFilters(fields, form.getValues()) }));
    const renderField = (f) => {
        const type = f.type ?? 'text';
        const flags = {
            isSelect: type === 'select', isSearch: type === 'autocomplete', isDate: type === 'date' || type === 'dateRange',
            isSwitch: type === 'switch', isCheckBox: type === 'checkbox', isRadio: type === 'radio',
        };
        const extra = {
            ...(type === 'dateRange' && { type: 'date-range' }),
            ...(type === 'autocomplete' && { data: f.options ?? [], _item: { label: 'label', value: 'value' } }),
            ...(type === 'text' && !f.label && { iconLeft: <Icon name="search" size={16} color="silver.100" ml={3}/>, returnKeyType: 'search' }),
        };
        const options = type === 'select'
            ? (f.options ?? []).map(o => <Select.Item key={String(o.value)} label={o.label} value={o.value}/>)
            : type === 'radio' ? (f.options ?? []).map(o => <Control.Item key={String(o.value)} label={o.label} value={o.value}/>) : undefined;
        return (<Box key={f.name} style={{ flexBasis: f.width === 'half' ? '45%' : '100%', flexGrow: 1 }}>
                <Control formGroup={form} formControl={f.name} label={f.label} placeholder={f.placeholder ?? (type === 'text' ? f.label : ['select', 'date', 'dateRange', 'autocomplete'].includes(type) ? libT('select') : undefined)} {...flags} {...extra} {..._control} {...f.props}>
                    {options}
                </Control>
            </Box>);
    };
    return (<Box flexDir="row" flexWrap="wrap" gap={10} {...boxProps}>
            {fields.map(renderField)}
            {(showClear || mode === 'apply') && (<Box flexDir="row" gap={8} style={{ flexBasis: '100%' }} {..._actions}>
                    {showClear && <Button flex={1} size="sm" variant="outline" onPress={clear} {..._clear}>{clearText ?? libT('clearFilters')}</Button>}
                    {mode === 'apply' && <Button flex={1} size="sm" onPress={apply} {..._apply}>{applyText ?? libT('apply')}</Button>}
                </Box>)}
            {showChips && (<FilterChips fields={fields} value={applied} style={{ flexBasis: '100%' }} _chip={_chip} _chipText={_chipText} onChange={next => clearFields(fields.filter(f => !(f.name in next)).map(f => f.name))}/>)}
        </Box>);
});
