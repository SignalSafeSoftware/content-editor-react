import {
    type ReactNode
} from 'react';
import {
    Form
} from 'react-bootstrap';
import { PracticeInputBlock } from '.././PracticeInputBlock';
import type { BlockSurface, InteractiveBlock, InteractiveRuntime, PracticeBlockProps } from './contracts';

export function renderPracticeBlock({
    block,
    children,
    shared,
    runtime,
    controlId,
}: Readonly<{
    block: Extract<
        InteractiveBlock,
        {
            type:
                | 'FormControl'
                | 'FormSelect'
                | 'FormRange'
                | 'PracticeInput'
                | 'PracticeSelect'
                | 'PracticeCheck'
                | 'PracticeRange';
        }
    >;
    children: ReactNode;
    shared: BlockSurface;
    runtime: InteractiveRuntime;
    controlId: string;
}>) {
    switch (block.type) {
        case 'FormControl':
        case 'PracticeInput':
            return (
                <PracticeInputBlock
                    block={block}
                    shared={shared}
                    controlId={controlId}
                    {...(runtime.revision === undefined ? {} : { revision: runtime.revision })}
                />
            );
        case 'FormSelect':
            return renderPracticeSelect({ block, children, shared, runtime, controlId });
        case 'FormRange':
            return (
                <Form.Range
                    {...shared}
                    id={controlId}
                    min={block.props.min}
                    max={block.props.max}
                    step={block.props.step}
                    defaultValue={block.props.defaultValue}
                    disabled={block.props.disabled}
                    aria-label={block.props.ariaLabel || block.props.label || 'Range'}
                />
            );
        case 'PracticeSelect':
            return renderPracticeSelect({ block, children, shared, runtime, controlId });
        case 'PracticeCheck':
            return renderPracticeCheck({ block, children, shared, runtime, controlId });
        case 'PracticeRange':
            return (
                <Form.Group
                    key={runtime.revision}
                    {...shared}
                    data-content-edit-guide={runtime.authoring || undefined}
                    controlId={controlId}
                >
                    <Form.Label>{block.props.label}</Form.Label>
                    <Form.Range
                        min={block.props.min}
                        max={block.props.max}
                        step={block.props.step}
                        defaultValue={block.props.defaultValue}
                        disabled={block.props.disabled}
                    />
                </Form.Group>
            );
    }
}

export function renderPracticeCheck({
    block,
    shared,
    runtime,
    controlId,
}: PracticeBlockProps<Extract<InteractiveBlock, { type: 'PracticeCheck' }>>) {
    if (block.props.cssClasses?.split(' ').includes('btn-check'))
        return (
            <>
                <input
                    className="btn-check"
                    id={controlId}
                    type={block.props.type === 'radio' ? 'radio' : 'checkbox'}
                    name={`${runtime.scopeId}-${block.props.name || block.props.id}`}
                    defaultChecked={block.props.defaultChecked}
                    disabled={block.props.disabled}
                    autoComplete="off"
                />
                <label
                    {...shared}
                    className={block.props.cssClasses
                        .split(' ')
                        .filter((name) => name !== 'btn-check')
                        .join(' ')}
                    htmlFor={controlId}
                >
                    {block.props.label}
                </label>
            </>
        );
    return (
        <div
            {...shared}
            key={runtime.revision}
            tabIndex={-1}
            data-content-edit-guide={runtime.authoring || undefined}
            className={[
                'form-check',
                block.props.type === 'switch' ? 'form-switch' : '',
                shared.className,
            ]
                .filter(Boolean)
                .join(' ')}
        >
            <Form.Check.Input
                id={controlId}
                type={block.props.type === 'radio' ? 'radio' : 'checkbox'}
                role={block.props.type === 'switch' ? 'switch' : undefined}
                tabIndex={shared.tabIndex}
                aria-label={shared['aria-label']}
                defaultChecked={block.props.defaultChecked}
                disabled={block.props.disabled}
                name={`${runtime.scopeId}-${block.props.name || block.props.id}`}
            />
            <Form.Check.Label htmlFor={controlId}>{block.props.label}</Form.Check.Label>
        </div>
    );
}

export function renderPracticeSelect({
    block,
    shared,
    runtime,
    controlId,
}: PracticeBlockProps<Extract<InteractiveBlock, { type: 'FormSelect' | 'PracticeSelect' }>>) {
    switch (block.type) {
        case 'FormSelect':
            return (
                <Form.Select
                    {...shared}
                    id={controlId}
                    multiple={block.props.multiple ?? false}
                    {...(block.props.size == null ? {} : { size: block.props.size })}
                    defaultValue={
                        block.props.multiple
                            ? [block.props.defaultValue ?? '']
                            : block.props.defaultValue
                    }
                    disabled={block.props.disabled}
                    required={block.props.required}
                    aria-label={block.props.ariaLabel || block.props.label || 'Select'}
                >
                    {block.props.options?.map((option) => (
                        <option key={option.value} value={option.value} disabled={option.disabled}>
                            {option.label}
                        </option>
                    ))}
                </Form.Select>
            );
        case 'PracticeSelect':
            return (
                <Form.Group
                    key={runtime.revision}
                    {...shared}
                    data-content-edit-guide={runtime.authoring || undefined}
                    controlId={controlId}
                >
                    <Form.Label>{block.props.label}</Form.Label>
                    <Form.Select
                        defaultValue={
                            block.props.multiple
                                ? [block.props.defaultValue ?? '']
                                : block.props.defaultValue
                        }
                        multiple={block.props.multiple ?? false}
                        {...(block.props.size == null ? {} : { size: block.props.size })}
                        required={block.props.required}
                        disabled={block.props.disabled}
                    >
                        {(block.props.options ?? []).map((option) => (
                            <option
                                key={option.value}
                                value={option.value}
                                disabled={option.disabled}
                            >
                                {option.label}
                            </option>
                        ))}
                    </Form.Select>
                </Form.Group>
            );
    }
}
