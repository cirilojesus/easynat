import React, { Children, useEffect, useMemo, useRef, useState } from "react";
import { Keyboard, ScrollView, View, useWindowDimensions } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useKeyboardHeight } from "./utils/keyboard";
import { Box } from './Box';
import { Input } from "./Input";
import { Icon } from "./Icon";
import { Button } from "./Button";
import { Menu } from "./Menu";
import { Spinner } from "./Spinner";
import { Text } from "./Text";
import { useThemeProps } from "./utils/useThemeProps";
const SearchInputItem = () => null;
SearchInputItem.displayName = "SearchInputItem";
const ACCENTS = {
    á: 'a', à: 'a', ä: 'a', â: 'a', ã: 'a', é: 'e', è: 'e', ë: 'e', ê: 'e', í: 'i', ì: 'i', ï: 'i', î: 'i',
    ó: 'o', ò: 'o', ö: 'o', ô: 'o', õ: 'o', ú: 'u', ù: 'u', ü: 'u', û: 'u', ñ: 'n', ç: 'c',
};
const normalize = (s) => String(s ?? '').toLowerCase().replace(/[^\u0000-\u007f]/g, c => ACCENTS[c] ?? c);
const GAP = 4;
const EDGE = 8;
const AbsoluteDropdown = ({ open, focused, placement, fixedPlacement, maxListHeight, _list, input, children }) => {
    const anchorRef = useRef(null);
    const window = useWindowDimensions();
    const insets = useSafeAreaInsets();
    const keyboardHeight = useKeyboardHeight();
    const [inputHeight, setInputHeight] = useState(0);
    const [listHeight, setListHeight] = useState(0);
    const [space, setSpace] = useState(null);
    const measure = () => {
        anchorRef.current?.measure?.((_x, _y, _w, h, _pageX, y) => {
            const bottomLimit = window.height - (keyboardHeight || insets.bottom);
            const next = { below: bottomLimit - (y + h) - GAP - EDGE, above: y - insets.top - GAP - EDGE };
            setSpace(prev => prev && Math.abs(prev.below - next.below) < 1 && Math.abs(prev.above - next.above) < 1 ? prev : next);
        });
    };
    useEffect(() => {
        if (!open) {
            setSpace(null);
            return;
        }
        measure();
        const timer = setInterval(measure, 100);
        return () => clearInterval(timer);
    }, [open, keyboardHeight, window.height]);
    const needed = Math.min(maxListHeight, 160);
    const side = !space || fixedPlacement ? placement
        : placement === 'bottom'
            ? (space.below < needed && space.above > space.below ? 'top' : 'bottom')
            : (space.above < needed && space.below > space.above ? 'bottom' : 'top');
    const available = space ? (side === 'bottom' ? space.below : space.above) : maxListHeight;
    const listMaxHeight = Math.max(Math.min(maxListHeight, available), 80);
    const extra = open ? listHeight + GAP : 0;
    const containerStyle = focused || open
        ? side === 'bottom'
            ? { zIndex: 1000, elevation: 1000, paddingBottom: extra, marginBottom: -extra }
            : { zIndex: 1000, elevation: 1000, paddingTop: extra, marginTop: -extra }
        : undefined;
    return (<View collapsable={false} style={containerStyle}>
            <View ref={anchorRef} collapsable={false} onLayout={e => {
            const h = e.nativeEvent.layout.height;
            if (Math.round(h) !== Math.round(inputHeight))
                setInputHeight(h);
        }}>
                {input}
            </View>
            
            {(open || focused) && (<Box pointerEvents={open ? 'auto' : 'none'} onLayout={e => {
                const h = e.nativeEvent.layout.height;
                if (Math.round(h) !== Math.round(listHeight))
                    setListHeight(h);
            }} position="absolute" top={side === 'bottom' ? inputHeight + GAP : 0} left={0} right={0} bg="surface" borderWidth={1} borderColor="light.100" rounded={2} shadow={3} overflow="hidden" maxH={listMaxHeight} {..._list} opacity={open && space ? 1 : 0}>
                    <ScrollView nestedScrollEnabled keyboardShouldPersistTaps="handled">
                        {children}
                    </ScrollView>
                </Box>)}
        </View>);
};
export const SearchInput = (rawProps) => {
    let [{ value, multiple, _item, listType = 'menu', _list, maxListHeight = 220, filter, emptyText = 'Sin resultados', onSearch, debounce = 300, loading, clearable, maxSelected, _emptyText, _loading, _clearable, _tags, _tag, _tagRemove, variant: _variant, ...props }] = useThemeProps('SearchInput', rawProps);
    const [text, setText] = useState('');
    const searchTimer = useRef(undefined);
    useEffect(() => () => clearTimeout(searchTimer.current), []);
    const [listOpen, setListOpen] = useState(false);
    const shownLabel = useRef(null);
    const { label: labelKey, value: valueKey, ...itemProps } = _item ?? {};
    const getLabel = (item) => item?.[labelKey] ?? item?.['props']?.label;
    const getValue = (item) => item?.[valueKey] ?? item?.['props']?.value;
    if (multiple && !Array.isArray(value))
        value = [];
    const onSelect = (item) => {
        if (Array.isArray(value) && multiple) {
            props.onChange?.([...value, item]);
        }
        else {
            setText(getLabel(item));
            props.onChange?.(item);
        }
    };
    useEffect(() => {
        if (multiple || Array.isArray(value))
            return;
        if (value != null) {
            shownLabel.current = String(getLabel(value) ?? '');
            setText(shownLabel.current);
        }
        else if (shownLabel.current !== null) {
            setText(t => (t === shownLabel.current ? '' : t));
            shownLabel.current = null;
        }
    }, [value]);
    const maxReached = Array.isArray(value) && maxSelected != null && value.length >= maxSelected;
    const options = useMemo(() => {
        if (maxReached)
            return [];
        const items = (props.data || Children.toArray(props.children));
        const selected = new Set((Array.isArray(value) ? value : []).map(x => String(getValue(x))));
        const query = normalize(text);
        const matches = filter ?? (onSearch ? false : (item) => normalize(getLabel(item)).includes(query));
        return items.filter(item => !selected.has(String(getValue(item))) && (!matches || !text || matches(item, text)));
    }, [props.data, props.children, text, value, maxReached, filter, onSearch, labelKey, valueKey]);
    const { _container: loadingContainer, ...spinnerProps } = _loading ?? {};
    const statusRow = loading
        ? <Box py={3} alignItems="center" {...loadingContainer}><Spinner size="small" color="primary.100" {...spinnerProps}/></Box>
        : options.length === 0 && !maxReached && text !== '' && emptyText != null && emptyText !== false
            ? (typeof emptyText === 'string' ? <Text px={2.5} py={2.5} color="silver" {..._emptyText}>{emptyText}</Text> : <>{emptyText}</>)
            : null;
    const changeText = (t) => {
        setText(t);
        if (onSearch) {
            clearTimeout(searchTimer.current);
            searchTimer.current = setTimeout(() => onSearch(t), debounce);
        }
    };
    const renderOption = (item, close) => {
        const { label: _label, value: _value, ...optionProps } = item?.props ?? {};
        return <Button variant={'ghost'} rounded={0} onPress={() => {
                onSelect(item);
                if (!multiple) {
                    close();
                    Keyboard.dismiss();
                }
            }} {...itemProps} {...optionProps}>
            {getLabel(item)}
        </Button>;
    };
    const renderInput = (open, close) => (<Input value={text} {...props?._input} iconRight={(clearable && (text !== '' || (!multiple && value != null))) || props?._input?.iconRight ? (<>
                    {clearable && (text !== '' || (!multiple && value != null)) && (<Button variant="ghost" colorScheme="secondary" rounded={40} p={1} mr={2} accessibilityLabel="Borrar" icon={<Icon name="x" size={14} color="silver"/>} {..._clearable} onPress={(e) => {
                    changeText('');
                    if (!multiple && value != null)
                        props.onChange?.(null);
                    _clearable?.onPress?.(e);
                }}/>)}
                    {props?._input?.iconRight}
                </>) : undefined} onChangeText={e => {
            if (value && !multiple)
                props.onChange?.(null);
            changeText(e);
            open();
        }} onFocus={e => {
            open();
            props?._input?.onFocus?.(e);
        }} onPress={e => {
            open();
            props?._input?.onPress?.(e);
        }} onBlur={e => {
            close();
            props?._input?.onBlur?.(e);
        }}/>);
    const openList = () => setListOpen(true);
    const closeList = () => setListOpen(false);
    return (<>
            {listType === 'absolute' ? (<AbsoluteDropdown open={listOpen && (options.length > 0 || statusRow != null)} focused={listOpen} placement={props.placement === 'top' ? 'top' : 'bottom'} fixedPlacement={props.fixedPlacement} maxListHeight={maxListHeight} _list={_list} input={renderInput(openList, closeList)}>
                    {loading && statusRow}
                    {options.map((item, i) => (<React.Fragment key={String(getValue(item) ?? i)}>{renderOption(item, closeList)}</React.Fragment>))}
                    {!loading && statusRow}
                </AbsoluteDropdown>) : (<Menu backdrop={false} useTriggerWidth trigger={({ open, close }) => renderInput(open, close)} renderItem={({ item, close }) => renderOption(item, close)} {...props} data={options} emptyContent={options.length === 0 ? statusRow : undefined} _contentStyle={{ ...props._contentStyle, ListHeaderComponent: loading && options.length > 0 ? statusRow : props._contentStyle?.ListHeaderComponent }}/>)}
            {Array.isArray(value) &&
            <Box flexDir="row" flexWrap={'wrap'} py={value.length ? 2 : 0} gap={8} {..._tags}>
                    {value.map((item, i) => {
                    const label = getLabel(item);
                    return (<Box key={label + i} variant={'badge'} {..._tag}>
                                {label}
                                <Button rounded={40} colorScheme={'danger'} p={1} accessibilityLabel={`Quitar ${label}`} icon={<Icon name="x" size={12}/>} {..._tagRemove} onPress={(e) => {
                            props.onChange?.(value.filter((_, j) => j !== i));
                            _tagRemove?.onPress?.(e);
                        }}/>
                            </Box>);
                })}
                </Box>}
        </>);
};
SearchInput.Item = SearchInputItem;
