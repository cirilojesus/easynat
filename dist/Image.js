import React from "react";
import { Image as RNImage, StyleSheet, } from "react-native";
import { DEFAULT_PROPS, withoutStyleProps } from "./utils/DEFAULT_PROPS";
import { Box } from "./Box";
import { useThemeProps } from "./utils/useThemeProps";
import { Icon } from "./Icon";
import { Text } from "./Text";
const useAspectRatio = (source, enabled) => {
    const uri = enabled && source && typeof source === 'object' && !Array.isArray(source) ? source.uri : undefined;
    const local = enabled && typeof source === 'number' ? RNImage.resolveAssetSource?.(source) : null;
    const [ratios, setRatios] = React.useState({});
    React.useEffect(() => {
        if (!uri || ratios[uri] != null || !RNImage.getSize)
            return;
        let alive = true;
        RNImage.getSize(uri, (w, h) => { if (alive && w > 0 && h > 0)
            setRatios(r => ({ ...r, [uri]: w / h })); }, () => { if (alive)
            setRatios(r => ({ ...r, [uri]: 0 })); });
        return () => { alive = false; };
    }, [uri]);
    const onLoaded = (w, h) => {
        if (uri && w && h && w > 0 && h > 0 && Math.abs((ratios[uri] ?? 0) - w / h) > 0.001)
            setRatios(r => ({ ...r, [uri]: w / h }));
    };
    if (local?.width && local?.height)
        return [local.width / local.height, onLoaded];
    return [uri ? ratios[uri] : undefined, onLoaded];
};
const PROVISIONAL_RATIO = 16 / 9;
export const Image = (props) => {
    const [error, setError] = React.useState('');
    const [{ style, fallback, variant: _variant, ...combinedProps }, theme] = useThemeProps('Image', props);
    const sourceKey = JSON.stringify(combinedProps.source ?? null);
    const [errorFor, setErrorFor] = React.useState(sourceKey);
    if (errorFor !== sourceKey) {
        setErrorFor(sourceKey);
        if (error)
            setError('');
    }
    const styles = DEFAULT_PROPS(combinedProps, theme);
    const own = StyleSheet.flatten([style, ...styles]);
    const { size } = combinedProps;
    const auto = !size && own.height == null && own.aspectRatio == null;
    const [ratio, onLoaded] = useAspectRatio(combinedProps.source, auto);
    const baseStyle = StyleSheet.flatten([
        size
            ? { width: size, height: size }
            : { width: '100%', flexShrink: 1, ...(auto ? { aspectRatio: ratio || PROVISIONAL_RATIO } : null) },
        own,
    ]);
    if (error == 'fallback') {
        return (<RNImage {...withoutStyleProps(combinedProps)} source={fallback} style={baseStyle} onError={() => setError('alt')}/>);
    }
    if (error == 'alt') {
        const { alt, _alt } = combinedProps;
        const iconSize = Math.max(16, Math.min(32, Number(size) / 2 || 32));
        return (<Box style={baseStyle} bg="light.50" alignItems="center" justifyContent="center" gap={4} overflow="hidden" accessibilityRole="image" accessibilityLabel={alt} {..._alt}>
                <Icon name="image" size={iconSize} color="text.subtle"/>
                {!!alt && (!size || size >= 80) && <Text fontSize={12} color="text.subtle" textAlign="center" px={2} numberOfLines={2}>{alt}</Text>}
            </Box>);
    }
    return (<RNImage {...withoutStyleProps(combinedProps)} style={baseStyle} onLoad={e => {
            const src = e.nativeEvent?.source;
            onLoaded(src?.width, src?.height);
            combinedProps.onLoad?.(e);
        }} onError={() => setError(fallback ? 'fallback' : 'alt')}/>);
};
