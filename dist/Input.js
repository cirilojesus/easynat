import React, { useEffect, useRef, useState } from "react";
import { TextInput, StyleSheet, View } from "react-native";
import { DEFAULT_PROPS } from "./utils/DEFAULT_PROPS";
import { Icon } from "./Icon";
import { Button } from "./Button";
import { Label } from "./Label";
import { Box } from "./Box";
import { mergeProps, useThemeProps } from "./utils/useThemeProps";
const INPUT_VARIANTS = {
    outline: {},
    filled: { _containerStyle: { bg: 'light.50', borderColor: 'transparent' } },
    underlined: { _containerStyle: { borderWidth: 0, borderBottomWidth: 1, rounded: 0 } },
    rounded: { _containerStyle: { rounded: 40, px: 1.5 } },
    unstyled: { _containerStyle: { borderWidth: 0, bg: 'transparent' } },
};
const INPUT_SIZES = {
    sm: { fontSize: 12, _label: { fontSize: 12 } },
    md: { fontSize: 14, _label: { fontSize: 14 } },
    lg: { fontSize: 16, _label: { fontSize: 16 } },
    xl: { fontSize: 18, _label: { fontSize: 18 } },
};
const isFilled = (v) => v != null && v !== '';
export const Input = ({ style, ...props }) => {
    const [focus, setFocus] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [typed, setTyped] = useState(() => isFilled(props.defaultValue));
    const labelRef = useRef(null);
    const [fieldHeight, setFieldHeight] = useState(0);
    const [themed, theme] = useThemeProps('Input', props, { sizes: INPUT_SIZES, variants: INPUT_VARIANTS });
    const combinedProps = focus && themed._focus ? mergeProps(themed, themed._focus) : themed;
    const { label, _label, isFloat, isRequired, isPassword, iconLeft, iconRight, _iconRight, _containerStyle, _focus, variant: _variant, size: _size, color, placeholder, ...inputProps } = combinedProps;
    const styles = DEFAULT_PROPS(combinedProps, theme);
    const inputStyle = StyleSheet.flatten([
        {
            fontSize: 14,
            paddingVertical: 8,
            paddingHorizontal: 12,
            flex: 1,
        },
        style,
        ...styles,
        { color: theme.colors[color ?? 'text'] || color }
    ]);
    const multiline = !!inputProps.multiline;
    const pad = (side) => Number(inputStyle[`padding${side}`] ?? inputStyle.paddingVertical ?? inputStyle.padding ?? 0) || 0;
    const lineHeight = Number(inputStyle.lineHeight) || (Number(inputStyle.fontSize) || 14) * 1.25;
    const labelFieldHeight = multiline && fieldHeight
        ? Math.min(fieldHeight, lineHeight + pad('Top') + pad('Bottom') + 2)
        : fieldHeight;
    const hasText = props.value !== undefined ? isFilled(props.value) : typed;
    const raised = focus || hasText;
    useEffect(() => { labelRef.current?.animate(raised); }, [raised]);
    const field = (<Box alignItems={'center'} flexDir="row" rounded={1} borderWidth={1} {..._containerStyle} onLayout={e => {
            setFieldHeight(e.nativeEvent.layout.height);
            _containerStyle?.onLayout?.(e);
        }} borderColor={focus
            ? themed._focus?._containerStyle?.borderColor ?? props._containerStyle?.borderColor ?? 'primary.100'
            : themed._containerStyle?.borderColor ?? 'light.100'}>
                {iconLeft}
                <TextInput {...inputProps} placeholder={isFloat && label && !raised ? undefined : placeholder} placeholderTextColor={inputProps.placeholderTextColor ?? theme.colors?.['text.subtle']} secureTextEntry={isPassword && !showPassword} textAlignVertical={inputProps.textAlignVertical ?? (multiline ? 'top' : undefined)} style={[
            theme.fontFamily && { fontFamily: theme?.fonts?.[theme.fontFamily + '_' + (inputStyle?.fontWeight || '400')] || theme.fontFamily + '_' + (inputStyle?.fontWeight || '400') },
            inputStyle,
            theme.fontFamily && { fontWeight: undefined }
        ]} onChangeText={t => {
            if (props.value === undefined)
                setTyped(isFilled(t));
            props.onChangeText?.(t);
        }} onFocus={e => {
            props.onFocus?.(e);
            setFocus(true);
        }} onBlur={e => {
            props.onBlur?.(e);
            setFocus(false);
        }}/>
                {isPassword && (<Button onPress={() => setShowPassword(!showPassword)} variant={'ghost'} rounded={40} p={1} mr={2} marginVertical={4.5} accessibilityLabel={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'} icon={<Icon name={showPassword ? "eye-off" : 'eye'} size={16}/>} {..._iconRight}/>)}
                {iconRight}
            </Box>);
    if (!label)
        return field;
    return (<View>
            <Label ref={labelRef} isFloat={isFloat} isRequired={isRequired} fieldHeight={labelFieldHeight} {..._label}>{label}</Label>
            {field}
        </View>);
};
