import { Animated, Dimensions, Pressable } from "react-native";
import RootSiblings from "react-native-root-siblings";
import { Box } from "./Box";
import { useThemeProps } from "./utils/useThemeProps";
import { isWideWeb } from "./utils/pointer";
const AlertContent = ({ message, ...props }) => {
    const [{ colorScheme, variant, ...rest }] = useThemeProps('Alert', props, { defaults: { p: 3, _text: { color: 'white' } } });
    return <Box safeAreaTop safeAreaLeft safeAreaRight bg={colorScheme + '.100'} {...rest}>{message}</Box>;
};
let currentAlert = null;
let timer = null;
const AnimatedPressable = Animated.createAnimatedComponent(Pressable);
let animate = () => { };
export const showAlert = (message, colorScheme, props, duration = 3000) => {
    if (currentAlert)
        animate(0);
    const wide = isWideWeb(Dimensions.get('window').width);
    let opacity = new Animated.Value(0);
    animate = (value, callBack) => {
        Animated.timing(opacity, {
            toValue: value,
            duration: 200,
            useNativeDriver: true,
        }).start(({ finished }) => {
            if (finished)
                callBack?.();
        });
    };
    setTimeout(() => {
        if (currentAlert) {
            currentAlert.destroy();
            currentAlert = null;
            clearTimeout(timer);
        }
        currentAlert = new RootSiblings(<AnimatedPressable style={[
                {
                    transform: [
                        {
                            translateY: opacity.interpolate({
                                inputRange: [0, 1],
                                outputRange: [-100, 0],
                            })
                        }
                    ],
                    width: '100%',
                    top: 0,
                    position: "absolute",
                    alignSelf: "center",
                    zIndex: 10000,
                },
                wide && { width: 420, top: 16, left: 0, right: 0, marginHorizontal: 'auto' },
                { opacity },
            ]} onPress={hideAlert}>
                <AlertContent message={message} colorScheme={colorScheme} variant={colorScheme} {...(wide ? { rounded: 2 } : null)} {...props}/>
            </AnimatedPressable>);
        animate(1);
        timer = setTimeout(hideAlert, duration);
    }, 50);
};
export const hideAlert = () => {
    if (currentAlert) {
        animate(0, () => {
            currentAlert.destroy();
            currentAlert = null;
            clearTimeout(timer);
        });
    }
};
