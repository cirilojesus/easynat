import React, { useEffect, useLayoutEffect, useState, useSyncExternalStore } from "react";
import RootSiblings from "react-native-root-siblings";
const createStore = (initial) => {
    let value = initial;
    const listeners = new Set();
    return {
        get: () => value,
        set: next => {
            value = next;
            listeners.forEach(listener => listener());
        },
        subscribe: listener => {
            listeners.add(listener);
            return () => listeners.delete(listener);
        },
    };
};
const PortalHost = ({ store }) => {
    const content = useSyncExternalStore(store.subscribe, store.get);
    return <>{content}</>;
};
export const Portal = ({ children }) => {
    const [store] = useState(() => createStore(children));
    useLayoutEffect(() => {
        store.set(children);
    });
    useEffect(() => {
        const sibling = new RootSiblings(<PortalHost store={store}/>);
        return () => sibling.destroy();
    }, [store]);
    return null;
};
