import React from "react";
import { useThemeProps } from "./utils/useThemeProps";
import { Box } from "./Box";
export const ProgressBar = (props) => {
    const [{ variant: _variant, ...combinedProps }] = useThemeProps('ProgressBar', props, { defaults: { text: true, color: 'primary.100' } });
    const { progress, color, text } = combinedProps;
    return (<Box rounded={40} borderWidth={1} borderColor={'light.100'} overflow="hidden" w={'100%'} {...combinedProps} _text={{ textAlign: "center", fontSize: 12, ...combinedProps._text }}>
            <Box bg={color} w={`${progress}%`} position="absolute" maxW="100%" h="100%"/>
            {text === true ? progress + "%" : text}
        </Box>);
};
