import { useId, useState } from 'react';
import { Form } from 'react-bootstrap';
import type { BootstrapPropertyValue } from '../../blocks/bootstrap/bootstrapRegistry';
import { formatSpacing, isSpacingValue, parseSpacing, type SpacingKind } from '../../document/appearance/spacingShorthand';
import { useInspectorDraft } from './InspectorDrafts';

function SpacingField({
    kind,
    value,
    error: sourceError,
    onChange,
}: Readonly<{
    kind: SpacingKind;
    value: string;
    error: string;
    onChange: (patch: Readonly<Record<string, BootstrapPropertyValue>>) => void;
}>) {
    const id = useId();
    const [draft, setDraft] = useState<{
        source: string;
        text: string;
        error: string;
    } | null>(null);
    const current = draft?.source === value ? draft : null;
    const error = current?.error ?? sourceError;
    const commit = () => {
        if (!current || current.text === value) {
            setDraft(null);
            return;
        }
        const parsed = parseSpacing(current.text, kind);
        if (!parsed.success)
            setDraft({
                source: value,
                text: current.text,
                error: parsed.error,
            });
        else {
            onChange(parsed.patch);
            setDraft(null);
        }
    };
    const dirty = current !== null && current.text !== value;
    const field = useInspectorDraft<HTMLInputElement>(dirty, !dirty || parseSpacing(current.text, kind).success, commit);
    return (
        <Form.Group controlId={id} className="mb-2">
            <Form.Label>{kind === 'margin' ? 'Margin' : 'Padding'}</Form.Label>
            <Form.Control
                ref={field}
                type="text"
                value={current?.text ?? value}
                placeholder="Default"
                aria-describedby={error ? `${id}-error` : undefined}
                aria-invalid={Boolean(error)}
                isInvalid={Boolean(error)}
                onChange={(event) =>
                    setDraft({
                        source: value,
                        text: event.currentTarget.value,
                        error: '',
                    })
                }
                onBlur={commit}
                onKeyDown={(event) => {
                    if (event.key === 'Enter') {
                        event.preventDefault();
                        event.stopPropagation();
                        commit();
                    }
                    if (event.key === 'Escape') {
                        event.preventDefault();
                        event.stopPropagation();
                        setDraft(null);
                    }
                }}
            />
            <Form.Control.Feedback type="invalid" id={`${id}-error`}>
                {error}
            </Form.Control.Feedback>
        </Form.Group>
    );
}
export function SpacingEditor({
    block,
    onChange,
}: Readonly<{
    block: { props: { id: string } };
    onChange: (patch: Readonly<Record<string, BootstrapPropertyValue>>) => void;
}>) {
    const properties = new Map<string, unknown>(Object.entries(block.props));
    return (
        <>
            {(['margin', 'padding'] as const).map((kind) => {
                const values = ['Top', 'End', 'Bottom', 'Start'].map(
                    (side) => properties.get(`${kind}${side}`) ?? null
                );
                const supported = values.every(isSpacingValue);
                return (
                    <SpacingField
                        key={`${block.props.id}-${kind}`}
                        kind={kind}
                        value={supported ? formatSpacing(values) : ''}
                        error={
                            supported
                                ? ''
                                : `Saved ${kind} contains an unsupported value. Enter spacing to replace it.`
                        }
                        onChange={onChange}
                    />
                );
            })}
        </>
    );
}
