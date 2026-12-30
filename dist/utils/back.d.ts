/**
 * Avisa al pulsar atrás en Android o Escape en web. `fn` devuelve true si lo ha usado (así no llega a lo de debajo).
 * Devuelve lo mismo que BackHandler: un objeto con remove()
 */
export declare const onBack: (fn: () => boolean) => {
    remove: () => void;
};
