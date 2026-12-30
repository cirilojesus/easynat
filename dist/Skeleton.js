import React, { useEffect } from 'react';
import { View } from 'react-native';
import Animated, { useSharedValue, useAnimatedStyle, withRepeat, withTiming, } from 'react-native-reanimated';
import { Box } from './Box';
import { useThemeProps } from './utils/useThemeProps';
export const Skeleton = (rawProps) => {
    const [{ structure = [], gap = 4, variant: _variant, ...props }, theme] = useThemeProps('Skeleton', rawProps);
    const opacity = useSharedValue(0.1);
    useEffect(() => {
        opacity.value = withRepeat(withTiming(1, { duration: 800 }), -1, true);
    }, []);
    const animatedStyle = useAnimatedStyle(() => ({
        opacity: opacity.value,
    }));
    return (<Box flexDir='row' flexWrap={'wrap'} padding={Number(gap) / 2} {...props} gap={0}>
            {structure.map((x, i) => <View key={i} style={{ padding: gap, width: x.w || '100%' }}>
                    <Animated.View {...x} style={[
                { height: x.h || 10, borderRadius: x.rounded || 10, backgroundColor: (x.bg && (theme.colors?.[x.bg] ?? x.bg)) || theme.colors?.['light.200'] || '#ddd' },
                animatedStyle,
                x.style,
            ]}/>
                </View>)}
        </Box>);
};
