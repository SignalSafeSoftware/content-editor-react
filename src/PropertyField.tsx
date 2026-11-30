import type { Field } from '@puckeditor/core';
import { Form } from 'react-bootstrap';
import { useId } from 'react';
type StringPropertyProps = Readonly<{
    field: Field<string>;
    value: string;
    onChange: (value: string) => void;
}>;
type NumberPropertyProps = Readonly<{
    field: Field<number>;
    value: number;
    onChange: (value: number) => void;
}>;
function stringProperty(
    props: StringPropertyProps | NumberPropertyProps
): props is StringPropertyProps {
    return typeof props.value === 'string';
}
/** Puck retains field declarations; Bootstrap owns the editor controls and labels. */
export function PropertyField<Value extends string | number>(
    props: Value extends string ? StringPropertyProps : NumberPropertyProps
) {
    const id = useId();
    const { field, value } = props;
    function change(input: string) {
        if (stringProperty(props)) props.onChange(input);
        else {
            if (input.trim() === '') return;
            const number = Number(input);
            if (Number.isFinite(number)) props.onChange(number);
        }
    }
    if (props.field.type === 'custom') {
        if (stringProperty(props))
            return props.field.render({
                field: props.field,
                id,
                name: id,
                value: props.value,
                onChange: props.onChange,
            });
        return props.field.render({
                field: props.field,
                id,
                name: id,
                value: props.value,
                onChange: props.onChange,
            });
    }
    return (
        <Form.Group controlId={id} className="mb-2">
            <Form.Label>{field.label ?? ''}</Form.Label>
            {renderPropertyControl(field, value, change)}
        </Form.Group>
    );
}

function propertyOptionRows(options: ReadonlyArray<Readonly<{ label: string; value: unknown }>>) {
    const occurrences = new Map<string, number>();
    return options.flatMap((option) => {
        if (typeof option.value !== 'string' && typeof option.value !== 'number') return [];
        const identity = JSON.stringify([typeof option.value, option.value, option.label]);
        const occurrence = occurrences.get(identity) ?? 0;
        occurrences.set(identity, occurrence + 1);
        return [{ ...option, value: option.value, key: `${identity}:${occurrence}` }];
    });
}

function renderPropertyControl(
    field: Field<string> | Field<number>,
    value: string | number,
    change: (input: string) => void,
) {
    if (field.type === 'select' || field.type === 'radio') {
        const options = propertyOptionRows(field.options);
        return (
            <Form.Select
                value={String(value)}
                onChange={(event) => {
                    const option = options.find(
                        (entry) => String(entry.value) === event.target.value
                    );
                    if (option) change(String(option.value));
                }}
            >
                {options.map((option) => (
                    <option key={option.key} value={String(option.value)}>
                        {option.label}
                    </option>
                ))}
            </Form.Select>
        );
    }
    if (field.type === 'number')
        return (
            <Form.Control
                type="number"
                value={value}
                min={field.min}
                max={field.max}
                step={field.step}
                placeholder={field.placeholder}
                onChange={(event) => change(event.target.value)}
            />
        );
    if (field.type === 'textarea')
        return (
            <Form.Control
                as="textarea"
                value={value}
                placeholder={field.placeholder}
                onChange={(event) => change(event.target.value)}
            />
        );
    return (
        <Form.Control
            type="text"
            value={value}
            placeholder={field.type === 'text' ? field.placeholder : undefined}
            onChange={(event) => change(event.target.value)}
        />
    );
}
