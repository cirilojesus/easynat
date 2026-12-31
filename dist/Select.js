import React, { forwardRef, useEffect, useImperativeHandle, useMemo, useRef, useState } from "react";
import { FlatList, Keyboard } from "react-native";
import { Pressable } from "./Pressable";
import { Icon } from "./Icon";
import { Modal } from "./Modal";
import { Box } from "./Box";
import { Text } from "./Text";
import { Input } from "./Input";
import { Button } from "./Button";
import { Label } from "./Label";
import { useThemeProps } from "./utils/useThemeProps";
import { libT } from "./utils/translate";
import { withAlpha } from "./utils/helpers";
import { hasMouse } from "./utils/pointer";
const SelectItem = () => null;
const SELECT_SIZES = {
    sm: { p: 1.5, _text: { fontSize: 12 }, _label: { fontSize: 12 } },
    md: { p: 2, _text: { fontSize: 14 }, _label: { fontSize: 14 } },
    lg: { p: 2.5, _text: { fontSize: 16 }, _label: { fontSize: 16 } },
    xl: { p: 3, _text: { fontSize: 18 }, _label: { fontSize: 18 } },
};
const norm = (s) => String(s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const asArray = (v) => (v == null ? [] : Array.isArray(v) ? v : [v]);
const safeKey = (v) => { try {
    return JSON.stringify(v);
}
catch {
    return String(Math.random());
} };
const sameProps = (a, b) => {
    if (a === b)
        return true;
    const ka = Object.keys(a), kb = Object.keys(b);
    return ka.length === kb.length && ka.every(k => a[k] === b[k] || (typeof a[k] === 'object' && safeKey(a[k]) === safeKey(b[k])));
};
const sameOption = (a, b) => a === b || (a.value === b.value && a.label === b.label
    && a.description === b.description && a.disabled === b.disabled && a.group === b.group && a.icon === b.icon);
const OptionRow = React.memo(({ option: o, itemProps, isSelected, disabled, multiple, look, onPick }) => {
    const { _option, _selected, _check, selectedBg } = look;
    const [hovered, setHovered] = useState(false);
    return (<Pressable p={3} px={4} flexDir="row" alignItems="center" gap={3} borderBottomWidth={1} borderBottomColor="light.100" bg={(isSelected && !multiple) || hovered ? selectedBg : undefined} onHoverIn={() => setHovered(true)} onHoverOut={() => setHovered(false)} onPress={() => onPick(o)} _pressed={{ opacity: 0.5 }} accessibilityRole={multiple ? 'checkbox' : 'button'} accessibilityState={{ selected: isSelected, checked: multiple ? isSelected : undefined, disabled }} {..._option} {...itemProps} disabled={disabled} {...(itemProps.onPress ? { onPress: (e) => onPick(o, itemProps.onPress, e) } : {})} {...(isSelected ? _selected : {})}>
            {o.icon}
            <Box flex={1} minW={0}>
                <Text {..._option?._text} {...itemProps._text} {...(isSelected ? _selected?._text : null)}>{o.label}</Text>
                {o.description ? <Text variant="caption" mt={0.5}>{o.description}</Text> : null}
            </Box>
            {_check !== false && (multiple || isSelected) && (<Icon name={multiple ? (isSelected ? 'square-check' : 'square') : 'check'} size={18} color={isSelected ? 'primary.100' : 'text.subtle'} {..._check}/>)}
        </Pressable>);
}, (a, b) => a.isSelected === b.isSelected && a.disabled === b.disabled && a.multiple === b.multiple && a.look === b.look
    && a.onPick === b.onPick && sameOption(a.option, b.option) && sameProps(a.itemProps, b.itemProps));
export const Select = forwardRef((props, ref) => {
    const modal = useRef(null);
    const labelRef = useRef(null);
    const fieldNode = useRef(null);
    const listRef = useRef(null);
    const [fieldHeight, setFieldHeight] = useState(0);
    const [open, setOpen] = useState(false);
    const [query, setQuery] = useState('');
    const [{ children, value, defaultValue, onChange, options, multiple, maxSelected, searchable, searchPlaceholder, emptyText, clearable, title, isInvalid, closeOnSelect = !multiple, renderValue, onOpen, onClose, _option, _selected, _menu, _group, _search, _check, icon = true, _icon, isFloat, label, _label, isRequired, _containerStyle, placeholder, _text, variant: _variant, size: _size, ...pressableProps }, theme] = useThemeProps('Select', props, { sizes: SELECT_SIZES });
    const selectedBg = withAlpha(String(theme.colors?.['primary.100'] ?? '#4F46E5'), 0.1);
    const all = useMemo(() => {
        const fromChildren = React.Children.toArray(children).filter(React.isValidElement)
            .map(el => {
            const { label: l, value: v, description, icon: ic, group, ...rest } = el.props;
            return { option: { label: l, value: v, description, icon: ic, group, disabled: !!rest.disabled }, props: rest };
        });
        return [...(options ?? []).map(o => ({ option: o, props: {} })), ...fromChildren];
    }, [options, children]);
    const controlled = value !== undefined;
    const [inner, setInner] = useState(defaultValue);
    useEffect(() => { if (!controlled)
        setInner(defaultValue); }, [defaultValue, controlled]);
    const current = controlled ? value : inner;
    const values = asArray(current);
    const byValue = useMemo(() => new Map(all.map(o => [o.option.value, o.option])), [all]);
    const selected = values.map(v => byValue.get(v)).filter(Boolean);
    const hasValue = selected.length > 0;
    useEffect(() => { labelRef.current?.animate(hasValue || open); }, [hasValue, open]);
    const emit = (next) => {
        if (!controlled)
            setInner(next);
        if (multiple) {
            const arr = asArray(next);
            onChange?.(arr, arr.map(v => byValue.get(v)).filter(Boolean));
        }
        else
            onChange?.(next, next == null ? undefined : byValue.get(next));
    };
    const popover = hasMouse();
    useEffect(() => {
        if (!open || !popover)
            return;
        const page = globalThis;
        const items = () => Array.from(listRef.current?.getScrollableNode?.()?.querySelectorAll('[role="button"], [role="checkbox"]') ?? [])
            .filter((el) => el.getAttribute('aria-disabled') !== 'true');
        const onKey = (e) => {
            if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp')
                return;
            const els = items(), i = els.indexOf(page.document.activeElement);
            if (!els.length)
                return;
            e.preventDefault();
            els[i < 0 ? 0 : Math.max(0, Math.min(els.length - 1, i + (e.key === 'ArrowDown' ? 1 : -1)))].focus();
        };
        page.addEventListener('keydown', onKey);
        const timer = setTimeout(() => {
            if (searchable)
                return;
            const els = items();
            (els.find(el => el.getAttribute('aria-selected') === 'true') ?? els[0])?.focus();
        }, 60);
        return () => { clearTimeout(timer); page.removeEventListener('keydown', onKey); };
    }, [open, popover, searchable]);
    const openMenu = () => { Keyboard.dismiss(); setOpen(true); modal.current?.open(); };
    const closeMenu = () => { setOpen(false); modal.current?.close(); };
    const clear = () => emit(multiple ? [] : null);
    useImperativeHandle(ref, () => ({ open: openMenu, close: closeMenu, clear, isOpen: () => !!modal.current?.isOpen() }));
    const choose = (o) => {
        if (multiple) {
            const on = selectedSet.has(o.value);
            emit(on ? values.filter(v => v !== o.value) : [...values, o.value]);
        }
        else
            emit(o.value);
        if (closeOnSelect)
            closeMenu();
    };
    const full = multiple && maxSelected != null && values.length >= maxSelected;
    const selectedSet = useMemo(() => new Set(values), [JSON.stringify(values)]);
    const chooseRef = useRef(choose);
    chooseRef.current = choose;
    const itemPressRef = useRef(closeMenu);
    itemPressRef.current = closeMenu;
    const onPick = useRef((o, itemOnPress, e) => {
        if (itemOnPress) {
            itemPressRef.current();
            itemOnPress(e);
        }
        else
            chooseRef.current(o);
    }).current;
    const lookKey = safeKey([_option, _selected, _check, selectedBg]);
    const look = useMemo(() => ({ _option, _selected, _check, selectedBg }), [lookKey]);
    const rowsVersion = `${[...selectedSet].join('\u0000')}|${full}|${lookKey}`;
    const rows = useMemo(() => {
        const q = norm(query.trim());
        const shown = q ? all.filter(o => norm(o.option.label).includes(q) || norm(o.option.description).includes(q)) : all;
        const out = [];
        const groups = [...new Set(shown.map(o => o.option.group))];
        for (const g of groups) {
            if (g)
                out.push({ type: 'group', title: g });
            for (const o of shown)
                if (o.option.group === g)
                    out.push({ type: 'option', ...o });
        }
        return out;
    }, [all, query]);
    const shownValue = renderValue ? renderValue(selected) : selected.map(o => o.label).join(', ');
    const panelTitle = title === false ? null : title ?? (popover ? null : label);
    const borderColor = isInvalid ? 'danger.100' : open ? 'primary.100' : pressableProps.borderColor ?? 'light.100';
    return (<Box {..._containerStyle}>
            {label && <Label ref={labelRef} isFloat={isFloat} isRequired={isRequired} fieldHeight={fieldHeight} {..._label}>{label}</Label>}
            <Pressable flexDir="row" alignItems="center" gap={1} p={2} borderWidth={1} _pressed={{ opacity: .5 }} rounded={1} accessibilityRole="button" accessibilityLabel={label ?? placeholder} accessibilityState={{ expanded: open, disabled: !!pressableProps.disabled }} accessibilityValue={hasValue ? { text: selected.map(o => String(o.label)).join(', ') } : undefined} {...pressableProps} borderColor={borderColor} onLayout={e => {
            fieldNode.current = e.nativeEvent.target;
            setFieldHeight(e.nativeEvent.layout.height);
            pressableProps.onLayout?.(e);
        }} onPress={e => { openMenu(); pressableProps.onPress?.(e); }}>
                <Box flex={1} minW={0}>
                    {hasValue
            ? (typeof shownValue === 'string' || typeof shownValue === 'number'
                ? <Text numberOfLines={1} {..._text}>{shownValue}</Text>
                : shownValue)
            : <Text numberOfLines={1} color="text.subtle" {..._text}>{isFloat && label ? ' ' : placeholder || ' '}</Text>}
                </Box>
                {clearable && hasValue && !pressableProps.disabled && (<Pressable onPress={clear} hitSlop={10} accessibilityRole="button" accessibilityLabel={libT('clear')} _pressed={{ opacity: .5 }}>
                        <Icon name="x" size={18} color="text.subtle"/>
                    </Pressable>)}
                {icon === true ? <Icon name={open ? 'chevron-up' : 'chevron-down'} size={20} {..._icon}/> : icon && icon}
            </Pressable>
            <Modal ref={modal} header={{
            children: (<Box w="100%" gap={2}>
                            {!popover && <Box height={1} mx="auto" w={40} rounded={4} bg="muted.100"/>}
                            {panelTitle ? <Text variant="title" px={2}>{panelTitle}</Text> : null}
                            {searchable && (<Input value={query} onChangeText={setQuery} placeholder={searchPlaceholder ?? libT('search')} variant="filled" autoFocus={popover} autoCorrect={false} iconLeft={<Icon name="search" size={16} ml={3} color="text.subtle"/>} {..._search}/>)}
                        </Box>),
            ...(popover ? (panelTitle || searchable ? { p: 2 } : {}) : { px: 4, pt: 2, pb: 2 }),
        }} anchor={fieldNode} _contentStyle={popover ? { h: "auto", rounded: 2, ..._menu } : { h: "auto", maxH: "90%", roundedTop: 40, ..._menu }} buttonClose={false} onOpen={() => { setOpen(true); onOpen?.(); }} onClose={() => setOpen(false)} afterClose={() => { setOpen(false); setQuery(''); if (popover)
        fieldNode.current?.focus?.(); onClose?.(); }}>
                <FlatList ref={listRef} style={popover ? { maxHeight: 300 } : undefined} data={rows} initialNumToRender={20} windowSize={10} keyboardShouldPersistTaps="handled" keyExtractor={(r, index) => (r.type === 'group' ? `g:${r.title}` : `o:${String(r.option.value ?? index)}`)} ListEmptyComponent={<Text textAlign="center" color="text.subtle" p={6}>{emptyText ?? libT('noResults')}</Text>} extraData={rowsVersion} renderItem={({ item: row }) => {
            if (row.type === 'group') {
                return <Text variant="overline" px={4} pt={3} pb={1} {..._group}>{row.title}</Text>;
            }
            const isSelected = selectedSet.has(row.option.value);
            return (<OptionRow option={row.option} itemProps={row.props} isSelected={isSelected} disabled={!!row.option.disabled || (full && !isSelected)} multiple={!!multiple} look={look} onPick={onPick}/>);
        }}/>
                {multiple && (<Box flexDir="row" gap={2} p={3} px={4} borderTopWidth={1} borderColor="border" safeAreaBottom>
                        {clearable !== false && values.length > 0 && <Button variant="ghost" onPress={clear}>{libT('clear')}</Button>}
                        <Button flex={1} onPress={closeMenu}>{`${libT('done')}${values.length ? ` (${values.length})` : ''}`}</Button>
                    </Box>)}
            </Modal>
        </Box>);
});
Select.Item = SelectItem;
