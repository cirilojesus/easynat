import React, { forwardRef, useImperativeHandle, useRef, useState } from "react";
import { Animated } from "react-native";
import { Text } from "./Text";
import { useThemeProps } from "./utils/useThemeProps";
const OVERLAP = 10;
const AnimatedText = Animated.createAnimatedComponent(Text);
export const Label = forwardRef((rawProps, ref) => {
    const [{ isFloat, isRequired, fieldHeight, variant: _variant, ...props }, theme] = useThemeProps('Label', rawProps);
    const animation = useRef(new Animated.Value(0)).current;
    const [height, setHeight] = useState(0);
    const [raised, setRaised] = useState(false);
    const restY = fieldHeight && height ? fieldHeight / 2 + height / 2 - OVERLAP : 20;
    useImperativeHandle(ref, () => ({
        animate: (value) => {
            setRaised(value);
            Animated.timing(animation, {
                toValue: value ? 1 : 0,
                duration: 100,
                useNativeDriver: true,
            }).start();
        }
    }), []);
    return (<AnimatedText pointerEvents="none" style={[
            isFloat
                ? {
                    padding: 3,
                    marginLeft: 10,
                    backgroundColor: raised ? theme.colors?.background ?? '#fff' : 'transparent',
                    zIndex: 1000,
                    marginRight: 'auto',
                    marginBottom: -OVERLAP,
                    transform: [
                        {
                            translateY: animation.interpolate({
                                inputRange: [0, 1],
                                outputRange: [restY, 1],
                            })
                        }
                    ]
                }
                : { marginBottom: 4 },
        ]} {...props} onLayout={e => {
            const h = e.nativeEvent.layout.height;
            if (Math.round(h) !== Math.round(height))
                setHeight(h);
            props.onLayout?.(e);
        }}>
                {props.children}
                {isRequired && <Text color={'danger.100'}> *</Text>}
            </AnimatedText>);
});
