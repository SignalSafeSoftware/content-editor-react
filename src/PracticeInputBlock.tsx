import { useContentRuntime } from './ContentRuntime';
import type { HTMLAttributes } from 'react';
import { FloatingLabel, Form } from 'react-bootstrap';
import type { BootstrapBlock } from './bootstrapRegistry';

type InputBlock = Extract<BootstrapBlock, { type: 'PracticeInput' | 'FormControl' }>;
export function PracticeInputBlock({ block, shared, controlId, revision }: Readonly<{
    block: InputBlock; shared: HTMLAttributes<HTMLElement>; controlId: string; revision?: string | number;
}>) {
    const {authoring} = useContentRuntime();
    const props = block.props;
    const controlOnly = block.type === 'FormControl' || props.controlOnly;
    const control = <Form.Control
        {...(controlOnly ? shared : {})}
        id={controlId} {...(props.type === 'textarea' ? {as: 'textarea' as const, rows: props.rows ?? 3} : {as: 'input' as const, type: props.type})}
        defaultValue={props.type === 'file' ? undefined : props.defaultValue}
        placeholder={props.placeholder} required={props.required} disabled={props.disabled}
        readOnly={props.readOnly ?? false} plaintext={props.plaintext ?? false} size={props.size ?? undefined}
        isValid={props.validation === 'valid'} isInvalid={props.validation === 'invalid'}
        aria-label={props.label || props.ariaLabel || props.placeholder || 'Input'}
        aria-describedby={props.helpText || props.feedback ? `${controlId}-description` : undefined}
    />;
    if (controlOnly) return control;
    const feedback = <>{props.helpText && <Form.Text id={`${controlId}-description`} muted>{props.helpText}</Form.Text>}{props.feedback && <div id={`${controlId}-description`} className={`${props.validation === 'valid' ? 'valid' : 'invalid'}-feedback d-block`}>{props.feedback}</div>}</>;
    if (props.floating) return <FloatingLabel {...shared} data-content-edit-guide={authoring || undefined} key={revision} controlId={controlId} label={props.label}>{control}{feedback}</FloatingLabel>;
    return <Form.Group {...shared} data-content-edit-guide={authoring || undefined} key={revision} controlId={controlId}>{props.label && <Form.Label>{props.label}</Form.Label>}{control}{feedback}</Form.Group>;
}
