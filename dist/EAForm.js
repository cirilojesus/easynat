var __classPrivateFieldGet = (this && this.__classPrivateFieldGet) || function (receiver, state, kind, f) {
    if (kind === "a" && !f) throw new TypeError("Private accessor was defined without a getter");
    if (typeof state === "function" ? receiver !== state || !f : !state.has(receiver)) throw new TypeError("Cannot read private member from an object whose class did not declare it");
    return kind === "m" ? f : kind === "a" ? f.call(receiver) : f ? f.value : state.get(receiver);
};
var _FormGroupRef_instances, _FormGroupRef_listeners, _FormGroupRef_snapshots, _FormGroupRef_subscribers, _FormGroupRef_getters, _FormGroupRef_setDisabled, _FormGroupRef_removed, _FormGroupRef_touched;
import React, { useContext, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Box } from "./Box";
import { Input } from "./Input";
import { Select } from "./Select";
import { Text, InsideTextContext } from "./Text";
import { CheckBox } from "./CheckBox";
import { Radio } from "./Radio";
import { Switch } from "./Switch";
import { DatePicker } from "./DatePicker";
import { SearchInput } from "./SearchInput";
import { Slider } from "./Slider";
import { libT } from "./utils/translate";
import { Label } from "./Label";
import { useThemeProps } from "./utils/useThemeProps";
const ControlItem = () => null;
const emailValidator = /^(([^<>()\[\]\\.,;:\s@"]+(\.[^<>()\[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/;
const urlValidator = /^(https?:\/\/)?([\w-]+\.)+[a-z]{2,}(:\d+)?([/?#]\S*)?$/i;
const phoneValidator = /^\+?[\d\s().-]+$/;
const LETTERS = 'a-zA-ZÀ-ÖØ-öø-ÿĀ-žñÑ';
const alphaValidator = new RegExp(`^[${LETTERS}\\s]+$`);
const alphanumericValidator = new RegExp(`^[${LETTERS}0-9\\s]+$`);
const toNumber = (v) => (typeof v === 'number' ? v : Number(String(v).trim().replace(',', '.')));
const formatBytes = (b) => b >= 1048576 ? `${+(b / 1048576).toFixed(1)} MB` : b >= 1024 ? `${Math.round(b / 1024)} KB` : `${b} B`;
const filesOf = (value) => (Array.isArray(value) ? value : [value]).map((f) => {
    const name = typeof f === 'string' ? f : (f?.name ?? f?.fileName ?? f?.uri ?? '');
    const mime = typeof f === 'string' ? '' : (f?.mimeType ?? (f?.type?.includes('/') ? f.type : '') ?? '');
    return {
        ext: (name.split(/[?#]/)[0].split('.').pop() || '').toLowerCase(),
        mime: (mime || '').toLowerCase(),
        size: typeof f === 'string' ? undefined : (f?.size ?? f?.fileSize),
    };
});
const typeAllowed = (file, types) => types.some(t => {
    const type = t.toLowerCase().replace(/^\./, '');
    if (!type.includes('/'))
        return file.ext === type;
    return type.endsWith('/*') ? file.mime.startsWith(type.slice(0, -1)) : file.mime === type;
});
const validateField = (form, formControl, rules) => {
    const value = form[formControl].value;
    const fail = (rule, params) => {
        const custom = rules?.messages?.[rule];
        return custom ? custom.replace(/{{(\w+)}}/g, (_, k) => String(params?.[k] ?? '')) : libT(rule, params);
    };
    const isEmpty = value === null || value === undefined || value === '' || (Array.isArray(value) && !value.length);
    if (rules?.required && (isEmpty || value === false))
        return fail("required");
    if (rules?.custom) {
        const error = rules.custom(form);
        if (error)
            return error;
    }
    if (rules?.sameAs && value !== form[rules.sameAs]?.value)
        return fail("sameAs");
    if (isEmpty)
        return "";
    const text = typeof value === 'string' ? value : String(value);
    const num = toNumber(value);
    if (rules?.email && !emailValidator.test(text))
        return fail("email");
    if (rules?.number && !/^[-+]?\d*([.,]?\d+)?$/.test(text))
        return fail("number");
    if (rules?.integer && !/^[-+]?\d+$/.test(text.trim()))
        return fail("integer");
    if (rules?.positive && !(num > 0))
        return fail("positive");
    if (rules?.min != null && !(num >= rules.min))
        return fail("min", { min: rules.min });
    if (rules?.max != null && !(num <= rules.max))
        return fail("max", { max: rules.max });
    if (rules?.minLength && (value.length ?? text.length) < rules.minLength)
        return fail("minLength", { min: rules.minLength });
    if (rules?.maxLength && (value.length ?? text.length) > rules.maxLength)
        return fail("maxLength", { max: rules.maxLength });
    if (rules?.phone) {
        const digits = text.replace(/\D/g, '').length;
        if (!phoneValidator.test(text) || digits < 7 || digits > 15)
            return fail("phone");
    }
    if (rules?.url && !urlValidator.test(text.trim()))
        return fail("url");
    if (rules?.alpha && !alphaValidator.test(text))
        return fail("alpha");
    if (rules?.alphanumeric && !alphanumericValidator.test(text))
        return fail("alphanumeric");
    if (rules?.minItems != null && Array.isArray(value) && value.length < rules.minItems)
        return fail("minItems", { min: rules.minItems });
    if (rules?.maxItems != null && Array.isArray(value) && value.length > rules.maxItems)
        return fail("maxItems", { max: rules.maxItems });
    if (rules?.fileTypes?.length && filesOf(value).some(f => !typeAllowed(f, rules.fileTypes)))
        return fail("fileTypes", { types: rules.fileTypes.join(', ') });
    if (rules?.maxFileSize && filesOf(value).some(f => f.size != null && f.size > rules.maxFileSize))
        return fail("maxFileSize", { size: formatBytes(rules.maxFileSize) });
    if (rules?.pattern && !rules.pattern.test(text))
        return fail("pattern");
    return "";
};
export class FormGroupRef {
    constructor(form) {
        _FormGroupRef_instances.add(this);
        this.controls = {};
        this.value = {};
        this.initValue = {};
        _FormGroupRef_listeners.set(this, {});
        _FormGroupRef_snapshots.set(this, {});
        _FormGroupRef_subscribers.set(this, {});
        _FormGroupRef_getters.set(this, {});
        this.subscribe = (control) => { var _a, _b; return (_a = __classPrivateFieldGet(this, _FormGroupRef_subscribers, "f"))[_b = control] ?? (_a[_b] = (callback) => {
            if (!__classPrivateFieldGet(this, _FormGroupRef_listeners, "f")[control])
                __classPrivateFieldGet(this, _FormGroupRef_listeners, "f")[control] = new Set();
            __classPrivateFieldGet(this, _FormGroupRef_listeners, "f")[control].add(callback);
            return () => __classPrivateFieldGet(this, _FormGroupRef_listeners, "f")[control].delete(callback);
        }); };
        this.getSnapshot = (control) => { var _a, _b; return (_a = __classPrivateFieldGet(this, _FormGroupRef_getters, "f"))[_b = control] ?? (_a[_b] = () => __classPrivateFieldGet(this, _FormGroupRef_snapshots, "f")[control]); };
        _FormGroupRef_removed.set(this, {});
        Object.keys(form).map(x => {
            this.createControl(x, form[x]);
        });
        __classPrivateFieldGet(this, _FormGroupRef_snapshots, "f")['FORM_REF'] = {};
    }
    setInitValue(value, setControls = true) {
        Object.assign(this.initValue, value);
        if (setControls)
            this.setValue(value);
    }
    setValue(value, validate = false) {
        Object.keys(value).filter(k => k in this.controls).map((control) => {
            this.value[control] = value[control];
            this.controls[control].value = value[control];
            if (validate)
                this.controls[control].validate(value[control]);
            this.notify(control);
        });
        this.notify('FORM_REF');
    }
    setControlValue(control, value, validate = true) {
        if (!this.hasControl(control))
            return;
        this.value[control] = value;
        this.controls[control].value = value;
        if (validate) {
            this.controls[control].validate(value);
            Object.keys(this.controls).forEach(k => {
                const other = this.controls[k];
                if (k !== control && other.validation?.sameAs === control && __classPrivateFieldGet(this, _FormGroupRef_instances, "m", _FormGroupRef_touched).call(this, k)) {
                    other.validate(other.value);
                    this.notify(k);
                }
            });
        }
        this.notify(control);
        this.notify('FORM_REF');
    }
    getValue(control) {
        return this.value[control];
    }
    getValues() {
        return { ...this.value };
    }
    isDirty(control) {
        const changed = (k) => JSON.stringify(this.value[k]) !== JSON.stringify(this.initValue[k]);
        return control != null ? changed(control) : Object.keys(this.controls).some(changed);
    }
    getDirtyValues() {
        return Object.fromEntries(Object.keys(this.controls).filter(k => this.isDirty(k)).map(k => [k, this.value[k]]));
    }
    validate() {
        let valid = true;
        Object.keys(this.controls).map(x => {
            if (this.controls[x].disabled)
                return;
            const err = this.controls[x].validate(this.value[x]);
            this.notify(x);
            if (err)
                valid = false;
        });
        this.notify('FORM_REF');
        return valid;
    }
    isInvalid() {
        return Object.keys(this.controls).some(x => !this.controls[x].disabled && this.controls[x].validation && !!validateField(this.controls, x, this.controls[x].validation));
    }
    validateControl(control, validation) {
        const rules = validation ?? this.controls[control]?.validation;
        if (rules)
            this.controls[control].error = validateField(this.controls, control, rules);
        this.notify(control);
    }
    submit(onValid, onInvalid) {
        return this.validate() ? onValid(this.getValues()) : onInvalid?.(this.getErrors());
    }
    setValidation(control, validation) {
        if (!this.hasControl(control))
            return;
        this.controls[control].validation = validation;
        if (!validation)
            this.controls[control].error = '';
        else if (__classPrivateFieldGet(this, _FormGroupRef_instances, "m", _FormGroupRef_touched).call(this, control))
            this.controls[control].validate(this.value[control]);
        this.notify(control);
        this.notify('FORM_REF');
    }
    addValidation(control, validation) {
        if (!this.hasControl(control))
            return;
        this.setValidation(control, { ...this.controls[control].validation, ...validation });
    }
    removeValidation(control, rules) {
        if (!this.hasControl(control))
            return;
        if (!rules)
            return this.setValidation(control, undefined);
        const next = { ...this.controls[control].validation };
        rules.forEach(r => delete next[r]);
        this.setValidation(control, Object.keys(next).length ? next : undefined);
    }
    setError(control, error) {
        if (!this.hasControl(control))
            return;
        this.controls[control].error = error;
        this.notify(control);
        this.notify('FORM_REF');
    }
    setErrors(errors) {
        Object.entries(errors).forEach(([k, e]) => this.hasControl(k) && (this.controls[k].error = e, this.notify(k)));
        this.notify('FORM_REF');
    }
    clearErrors(controls) {
        (controls ?? Object.keys(this.controls)).forEach(k => {
            if (!this.hasControl(k))
                return;
            this.controls[k].error = '';
            this.notify(k);
        });
        this.notify('FORM_REF');
    }
    getErrors() {
        return Object.fromEntries(Object.keys(this.controls).filter(k => this.controls[k].error).map(k => [k, this.controls[k].error]));
    }
    disable(control) {
        __classPrivateFieldGet(this, _FormGroupRef_instances, "m", _FormGroupRef_setDisabled).call(this, control, true);
    }
    enable(control) {
        __classPrivateFieldGet(this, _FormGroupRef_instances, "m", _FormGroupRef_setDisabled).call(this, control, false);
    }
    isDisabled(control) {
        return !!this.controls[control]?.disabled;
    }
    hasControl(control) {
        return control in this.controls;
    }
    addControl(control, definition) {
        if (this.hasControl(control))
            return;
        const removed = __classPrivateFieldGet(this, _FormGroupRef_removed, "f")[control];
        if (!definition && !removed)
            return;
        this.createControl(control, definition ?? [removed.value, removed.validation]);
        if (!definition && removed)
            this.initValue[control] = removed.initValue;
        delete __classPrivateFieldGet(this, _FormGroupRef_removed, "f")[control];
        this.notify(control);
        this.notify('FORM_REF');
    }
    removeControl(control) {
        if (!this.hasControl(control))
            return;
        __classPrivateFieldGet(this, _FormGroupRef_removed, "f")[control] = { value: this.value[control], initValue: this.initValue[control], validation: this.controls[control].validation };
        delete this.controls[control];
        delete this.value[control];
        delete this.initValue[control];
        __classPrivateFieldGet(this, _FormGroupRef_snapshots, "f")[control] = undefined;
        __classPrivateFieldGet(this, _FormGroupRef_listeners, "f")[control]?.forEach(cb => cb());
        this.notify('FORM_REF');
    }
    reset(values) {
        Object.keys(this.controls).map(x => {
            const v = values && x in values ? values[x] : this.initValue[x];
            this.value[x] = v;
            this.controls[x].value = v;
            this.controls[x].error = '';
            this.notify(x);
        });
        this.notify('FORM_REF');
    }
    resetControl(control) {
        if (!this.hasControl(control))
            return;
        this.value[control] = this.initValue[control];
        this.controls[control].value = this.initValue[control];
        this.controls[control].error = '';
        this.notify(control);
        this.notify('FORM_REF');
    }
    watch(listener, control) {
        const read = () => JSON.stringify(control != null ? this.value[control] : this.value);
        let last = read();
        return this.subscribe(control ?? 'FORM_REF')(() => {
            const now = read();
            if (now === last)
                return;
            last = now;
            listener(this.getValues());
        });
    }
    listener(render, control) {
        return React.createElement(FormListener, { form: this, render, control });
    }
    useListener(select, control) {
        useSyncExternalStore(this.subscribe(control ?? 'FORM_REF'), this.getSnapshot(control ?? 'FORM_REF'));
        return select(this.getValues(), this);
    }
    createControl(control, props) {
        this.value[control] = props[0];
        this.controls[control] = {
            value: props[0],
            error: this.controls[control]?.error ?? '',
            disabled: false,
            setValue: (value) => this.setControlValue(control, value),
            validate: () => {
                const rules = this.controls[control]?.validation;
                const error = rules ? validateField(this.controls, control, rules) : '';
                if (this.controls[control])
                    this.controls[control].error = error;
                return error;
            },
            reset: () => this.resetControl(control),
            validation: props[1]
        };
        this.initValue[control] = props[0];
        __classPrivateFieldGet(this, _FormGroupRef_snapshots, "f")[control] = { ...this.controls[control] };
    }
    notify(control) {
        if (control === 'FORM_REF') {
            __classPrivateFieldGet(this, _FormGroupRef_snapshots, "f")['FORM_REF'] = {};
        }
        else if (this.controls[control]) {
            __classPrivateFieldGet(this, _FormGroupRef_snapshots, "f")[control] = { ...this.controls[control] };
        }
        __classPrivateFieldGet(this, _FormGroupRef_listeners, "f")[control]?.forEach((cb) => cb());
    }
}
_FormGroupRef_listeners = new WeakMap(), _FormGroupRef_snapshots = new WeakMap(), _FormGroupRef_subscribers = new WeakMap(), _FormGroupRef_getters = new WeakMap(), _FormGroupRef_removed = new WeakMap(), _FormGroupRef_instances = new WeakSet(), _FormGroupRef_setDisabled = function _FormGroupRef_setDisabled(control, disabled) {
    if (!this.hasControl(control))
        return;
    this.controls[control].disabled = disabled;
    if (disabled)
        this.controls[control].error = '';
    this.notify(control);
    this.notify('FORM_REF');
}, _FormGroupRef_touched = function _FormGroupRef_touched(control) {
    const c = this.controls[control];
    return !!c && (!!c.error || (c.value != null && c.value !== '' && !(Array.isArray(c.value) && !c.value.length)));
};
const FormListener = ({ form, render, control }) => {
    useSyncExternalStore(form.subscribe(control ?? 'FORM_REF'), form.getSnapshot(control ?? 'FORM_REF'));
    const insideText = useContext(InsideTextContext);
    const result = render(form.getValues(), form);
    if (typeof result === 'string' || typeof result === 'number')
        return insideText ? result : <Text>{result}</Text>;
    return result;
};
export const useFormControl = (formGroup, formControl) => {
    return useSyncExternalStore(formGroup.subscribe(formControl), formGroup.getSnapshot(formControl));
};
export const useFormGroup = (formGroup) => {
    useSyncExternalStore(formGroup.subscribe('FORM_REF'), formGroup.getSnapshot('FORM_REF'));
    return formGroup;
};
export function ListenerForm({ formGroup, formControl, children }) {
    const value = formControl
        ? useFormControl(formGroup, formControl)
        : useFormGroup(formGroup);
    return children(value);
}
export const Control = ({ formGroup, formControl, _box: boxProp, _error: errorProp, isSelect, isCheckBox, isRadio, isSwitch, isDate, isSearch, isSlider, ...props }) => {
    const formControlState = useFormControl(formGroup, formControl);
    const lastValue = useRef(formControlState?.value);
    if (formControlState)
        lastValue.current = formControlState.value;
    const [detachedValue, setDetachedValue] = useState(undefined);
    useEffect(() => {
        if (formControlState && detachedValue !== undefined) {
            formGroup.setControlValue(formControl, detachedValue, false);
            setDetachedValue(undefined);
        }
    }, [!!formControlState]);
    const control = formControlState ?? {
        value: detachedValue !== undefined ? detachedValue : lastValue.current,
        error: '',
        disabled: false,
        setValue: setDetachedValue,
    };
    const [{ _box, _error }] = useThemeProps('EAForm', { _box: boxProp, _error: errorProp });
    const rest = props;
    const errorBorder = control.error ? { borderColor: 'danger.100' } : {};
    const disabled = !!control.disabled || !!rest.disabled;
    const disabledStyle = disabled ? { opacity: 0.5 } : {};
    const onChange = (value) => {
        control.setValue(value);
        props.onChange?.(value);
    };
    const onDateChange = (e) => {
        const value = !e ? null : 'start' in e ? { start: e.start?.iso ?? null, end: e.end?.iso ?? null } : e.iso;
        control.setValue(value);
        props.onChange?.(e);
    };
    return (<Box {..._box}>
            {isSelect ?
            <Select defaultValue={control.value} borderColor={control.error ? 'danger.100' : 'light.100'} {...rest} disabled={disabled} onChange={onChange}/>
            : isCheckBox ?
                <CheckBox checked={!!control.value} {...rest} disabled={disabled} onChange={onChange}/>
                : isSwitch ?
                    <Switch value={!!control.value} {...rest} disabled={disabled} onValueChange={e => {
                            onChange(e);
                            props.onValueChange?.(e);
                        }}/>
                    : isRadio ?
                        <Box gap={6} accessibilityRole="radiogroup">
                                {props.label != null && <Label isRequired={props.isRequired} {...props._label}>{props.label}</Label>}
                                {React.Children.toArray(props.children).filter(React.isValidElement).map((x) => {
                                const { label: _groupLabel, _label: _gl, isRequired: _req, children: _ch, ...radioProps } = rest;
                                return <Radio key={x.props.value} checked={control.value == x.props.value} {...radioProps} {...x.props} disabled={disabled || x.props.disabled} onChange={onChange}/>;
                            })}
                            </Box>
                        : isDate ?
                            <DatePicker value={control.value} borderColor={control.error ? 'danger.100' : 'light.100'} {...rest} disabled={disabled} onChange={onDateChange}/>
                            : isSlider ?
                                <Slider value={control.value ?? undefined} {...rest} disabled={disabled} onChange={props.onChange} onChangeEnd={(v) => control.setValue(v)}/>
                                : isSearch ?
                                    <SearchInput value={control.value} {...rest} onChange={onChange} _input={{ label: props.label, isFloat: props.isFloat, editable: !disabled, _containerStyle: { ...errorBorder, ...disabledStyle }, ...props._input }}/>
                                    :
                                        <Input value={control.value} {...rest} editable={!disabled && rest.editable !== false} _containerStyle={{ ...props._containerStyle, ...errorBorder, ...disabledStyle }} onChangeText={e => {
                                                control.setValue(e);
                                                props.onChangeText?.(e);
                                            }}/>}
            {control.error ? <Text color={'danger.100'} {..._error}>{control.error}</Text> : null}
        </Box>);
};
Control.Item = ControlItem;
