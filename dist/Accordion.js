import React, { useState } from "react";
import { Collapse } from "./Collapse";
import { Box } from "./Box";
import { useThemeProps } from "./utils/useThemeProps";
const AccordionItem = () => null;
const toList = (v) => (v == null ? [] : Array.isArray(v) ? v : v < 0 ? [] : [v]);
export const Accordion = (rawProps) => {
    const [{ children, defaultIndex, showIndex, index, onChange, allowMultiple, variant: _variant, ...props }] = useThemeProps('Accordion', rawProps, { defaults: { gap: 8 } });
    const [inner, setInner] = useState(() => toList(defaultIndex ?? showIndex));
    const openList = index !== undefined ? toList(index) : inner;
    const toggle = (i, open) => {
        const next = open
            ? (allowMultiple ? [...openList.filter(x => x !== i), i] : [i])
            : openList.filter(x => x !== i);
        if (index === undefined)
            setInner(next);
        onChange?.(allowMultiple ? next : (next[0] ?? -1));
    };
    const items = React.Children.toArray(children).filter(React.isValidElement);
    return (<Box {...props}>
            {items.map((item, i) => (<Collapse key={item.key ?? i} {...item.props} isOpen={openList.includes(i)} onChange={open => {
                toggle(i, open);
                item.props.onChange?.(open);
            }}/>))}
        </Box>);
};
Accordion.Item = AccordionItem;
