import { useState } from 'react';
import { Form } from 'react-bootstrap';
import type { BootstrapPropertyDefinition, BootstrapPropertyValue } from '../../blocks/bootstrap/bootstrapRegistry';
import { bootstrapPropertyValue } from '../../blocks/bootstrap/bootstrapRegistry';
import { useInspectorDraft } from './InspectorDrafts';

export function renderPropertyInput({
    blockId,
    field,
    value,
    accepts,
    change,
}: Readonly<{
    blockId: string;
    field: BootstrapPropertyDefinition & Readonly<{ kind: 'select' | 'text' | 'number' }>;
    value: ReturnType<typeof bootstrapPropertyValue>;
    accepts: (value: BootstrapPropertyValue) => boolean;
    change: (value: BootstrapPropertyValue) => void;
}>) {
    if (field.kind === "select")
        return (
            <Form.Select
                value={value === null ? "" : String(value)}
                onChange={(event) => change(event.currentTarget.value || null)}
            >
                {accepts(null) ? <option value="">Default</option> : null}
                {field.options?.map((option) => (
                    <option key={option.value} value={option.value}>
                        {option.label}
                    </option>
                ))}
            </Form.Select>
        );
    if (field.kind === "text")
        return (
            <DraftTextProperty
                key={`${blockId}-${field.name}`}
                value={typeof value === "string" ? value : ""}
                nullable={accepts(null)}
                accepts={accepts}
                onCommit={change}
            />
        );
    return (
        <Form.Control
            type="number"
            value={typeof value === "boolean" || value === null ? "" : value}
            min={field.min}
            max={field.max}
            step={field.step}
            onChange={(event) => {
                const raw = event.currentTarget.value;
                if (raw === "") change(null);
                else change(Number(raw));
            }}
        />
    );
}

/** Keep incomplete units and URLs local until the author finishes the field. */
function DraftTextProperty({ value, nullable, accepts, onCommit }: Readonly<{
    value: string;
    nullable: boolean;
    accepts: (value: string | null) => boolean;
    onCommit: (value: string | null) => void;
}>) {
    const [draft, setDraft] = useState(value);
    const [invalid, setInvalid] = useState(false);
    const [previousValue, setPreviousValue] = useState(value);
    if (previousValue !== value) { setPreviousValue(value); setDraft(value); setInvalid(false); }
    const commit = () => {
        const candidate = draft === "" && nullable ? null : draft;
        if (!accepts(candidate)) { setInvalid(true); return; }
        setInvalid(false);
        if (draft !== value) onCommit(candidate);
    };
    const field = useInspectorDraft<HTMLInputElement>(draft !== value, draft === value || accepts(draft === "" && nullable ? null : draft), commit);
    return <>
        <Form.Control
            ref={field}
            value={draft}
            isInvalid={invalid}
            aria-invalid={invalid || undefined}
            onChange={(event) => { setDraft(event.currentTarget.value); setInvalid(false); }}
            onBlur={commit}
            onKeyDown={(event) => {
                if (event.key === "Enter") { event.preventDefault(); commit(); }
                if (event.key === "Escape") { setDraft(value); setInvalid(false); }
            }}
        />
        {invalid ? <Form.Control.Feedback type="invalid">Enter a valid value.</Form.Control.Feedback> : null}
    </>;
}
