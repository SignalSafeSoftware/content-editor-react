import type { HTMLAttributes } from 'react';
import { FloatingLabel, Form } from 'react-bootstrap';
import { useContentRuntime } from '../../runtime/ContentRuntime';
import type { BootstrapBlock } from './bootstrapRegistry';

type InputBlock = Extract<BootstrapBlock, { type: 'PracticeInput' | 'FormControl' }>;
export function PracticeInputBlock({
    block,
    shared,
    controlId,
    revision,
}: Readonly<{
    block: InputBlock;
    shared: HTMLAttributes<HTMLElement>;
    controlId: string;
    revision?: string | number;
}>) {
    const { authoring } = useContentRuntime();
    const { onChange, ...surface } = shared;
    const inputSurface = { ...surface, ...(onChange === undefined ? {} : { onChange }) };
    const props = block.props;
    const controlOnly = block.type === 'FormControl' || props.controlOnly;
    const helpId = props.helpText ? `${controlId}-help` : undefined;
    const feedbackId = props.feedback ? `${controlId}-feedback` : undefined;
    const description = [helpId, feedbackId].filter(Boolean).join(' ');
    const control = (
        <Form.Control
            {...(controlOnly ? inputSurface : {})}
            id={controlOnly ? controlId : undefined}
            {...(props.type === 'textarea'
                ? { as: 'textarea' as const, rows: props.rows ?? 3 }
                : { as: 'input' as const, type: props.type ?? 'text' })}
            defaultValue={props.type === 'file' ? undefined : props.defaultValue}
            placeholder={props.placeholder}
            required={props.required}
            {...(props.disabled === undefined ? {} : { disabled: props.disabled })}
            readOnly={props.readOnly ?? false}
            plaintext={props.plaintext ?? false}
            {...(props.size == null ? {} : { size: props.size })}
            isValid={props.validation === 'valid'}
            isInvalid={props.validation === 'invalid'}
            aria-label={props.label || props.ariaLabel || props.placeholder || 'Input'}
            aria-describedby={description || undefined}
            aria-invalid={props.validation === 'invalid' || undefined}
        />
    );
    if (controlOnly)
        return (
            <>
                {control}
                {helpId && (
                    <span className="visually-hidden" id={helpId}>
                        {props.helpText}
                    </span>
                )}
                {feedbackId && (
                    <span className="visually-hidden" id={feedbackId}>
                        {props.feedback}
                    </span>
                )}
            </>
        );
    const feedback = (
        <>
            {props.helpText && (
                <Form.Text id={helpId} muted>
                    {props.helpText}
                </Form.Text>
            )}
            {props.feedback && (
                <div
                    id={feedbackId}
                    className={`${props.validation === 'valid' ? 'valid' : 'invalid'}-feedback d-block`}
                >
                    {props.feedback}
                </div>
            )}
        </>
    );
    if (props.floating)
        return (
            <FloatingLabel
                {...shared}
                data-content-edit-guide={authoring || undefined}
                key={revision}
                controlId={controlId}
                label={props.label}
            >
                {control}
                {feedback}
            </FloatingLabel>
        );
    return (
        <Form.Group
            {...shared}
            data-content-edit-guide={authoring || undefined}
            key={revision}
            controlId={controlId}
        >
            {props.label && <Form.Label>{props.label}</Form.Label>}
            {control}
            {feedback}
        </Form.Group>
    );
}
