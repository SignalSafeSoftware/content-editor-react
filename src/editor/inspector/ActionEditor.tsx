import { useId, useState } from 'react';
import { Form } from 'react-bootstrap';
import type { BootstrapPropertyValue } from '../../blocks/bootstrap/bootstrapRegistry';
import type { ContentBlock } from '../../document/contentModel';
import { safeBootstrapUrl } from '../../rich-text/BootstrapInlineText';
import { useInspectorDraft } from './InspectorDrafts';
type Action = NonNullable<Extract<ContentBlock, { type: 'Button' }>['props']['action']>;

export function ActionEditor({
    block,
    blocks,
    actions,
    onChange,
}: Readonly<{
    block: Extract<
        ContentBlock,
        { type: "Button" | "DropdownItem" }
    >;
    blocks: readonly ContentBlock[];
    actions: readonly Action[];
    onChange: (patch: Readonly<Record<string, BootstrapPropertyValue>>) => void;
}>) {
    const id = useId();
    const [action, setAction] = useState(block.props.action ?? "none");
    const [targetId, setTargetId] = useState(block.props.targetId ?? "");
    const [targetKey, setTargetKey] = useState(block.props.targetKey ?? "");
    const [href, setHref] = useState(block.props.href ?? "");
    const [newWindow, setNewWindow] = useState(block.props.newWindow ?? false);
    const actionProps = { action: block.props.action, targetId: block.props.targetId, targetKey: block.props.targetKey, href: block.props.href, newWindow: block.props.newWindow };
    const [acceptedProps, setAcceptedProps] = useState(actionProps);
    if (acceptedProps.action !== block.props.action || acceptedProps.targetId !== block.props.targetId ||
        acceptedProps.targetKey !== block.props.targetKey || acceptedProps.href !== block.props.href ||
        acceptedProps.newWindow !== block.props.newWindow) {
        setAcceptedProps(actionProps);
        setAction(block.props.action ?? "none");
        setTargetId(block.props.targetId ?? "");
        setTargetKey(block.props.targetKey ?? "");
        setHref(block.props.href ?? "");
        setNewWindow(block.props.newWindow ?? false);
    }
    const targets = blocks.filter((candidate) =>
        action === "select-tab"
            ? candidate.type === "Tabs"
            : ["Reveal", "Modal", "Offcanvas", "Toast"].includes(
                  candidate.type,
              ),
    );
    const tabs = blocks
        .filter((candidate) => candidate.type === "Tab")
        .filter((candidate) => candidate.props.parentId === targetId && !candidate.props.disabled);
    const needsTarget = ["toggle", "show", "hide", "select-tab"].includes(
        action,
    );
    const valid = (!needsTarget || targets.some(target => target.props.id === targetId))
        && (action !== 'select-tab' || tabs.some(tab => tab.props.eventKey === targetKey))
        && (action !== 'link' || Boolean(safeBootstrapUrl(href)));
    const patch = {
        action, targetId: needsTarget ? targetId : null, targetKey: action === 'select-tab' ? targetKey : null,
        href: action === 'link' ? href : null, newWindow: action === 'link' && newWindow,
    };
    const dirty = action !== (block.props.action ?? 'none') || patch.targetId !== (block.props.targetId ?? null)
        || patch.targetKey !== (block.props.targetKey ?? null) || patch.href !== (block.props.href ?? null)
        || patch.newWindow !== Boolean(block.props.newWindow);
    const apply = () => onChange(patch);
    const field = useInspectorDraft<HTMLFieldSetElement>(dirty, valid, apply);
    return (
        <fieldset ref={field} tabIndex={-1} aria-invalid={!valid || undefined} className="border rounded p-2 mb-3">
            <legend className="h6">Button action</legend>
            <Form.Group controlId={`${id}-action`}>
                <Form.Label>Action</Form.Label>
                <Form.Select
                    value={action}
                    onChange={(event) => {
                        const value = actions.find((candidate) => candidate === event.currentTarget.value);
                        if (value) setAction(value);
                    }}
                >
                    {actions.map((value) => (
                        <option key={value} value={value}>
                            {value}
                        </option>
                    ))}
                </Form.Select>
            </Form.Group>
            {action === "link" ? (
                <>
                    <Form.Group controlId={`${id}-href`}>
                        <Form.Label>Link URL</Form.Label>
                        <Form.Control
                            value={href}
                            onChange={(event) =>
                                setHref(event.currentTarget.value)
                            }
                        />
                    </Form.Group>
                    <Form.Check
                        id={`${id}-window`}
                        label="Open in a new window"
                        checked={newWindow}
                        onChange={(event) =>
                            setNewWindow(event.currentTarget.checked)
                        }
                    />
                </>
            ) : null}
            {needsTarget ? (
                <Form.Group controlId={`${id}-target`}>
                    <Form.Label>Target component</Form.Label>
                    <Form.Select
                        value={targetId}
                        onChange={(event) => {
                            setTargetId(event.currentTarget.value);
                            setTargetKey("");
                        }}
                    >
                        <option value="">Choose a component</option>
                        {targets.map((candidate) => (
                            <option
                                key={candidate.props.id}
                                value={candidate.props.id}
                            >
                                {candidate.type} · {candidate.props.id}
                            </option>
                        ))}
                    </Form.Select>
                </Form.Group>
            ) : null}
            {action === "select-tab" ? (
                <Form.Group controlId={`${id}-tab`}>
                    <Form.Label>Target tab</Form.Label>
                    <Form.Select
                        value={targetKey}
                        onChange={(event) =>
                            setTargetKey(event.currentTarget.value)
                        }
                    >
                        <option value="">Choose a tab</option>
                        {tabs.map((candidate) => (
                            <option key={candidate.props.id} value={candidate.props.eventKey}>
                                {candidate.props.title}
                            </option>
                        ))}
                    </Form.Select>
                </Form.Group>
            ) : null}
            <button
                type="button"
                className="btn btn-primary btn-sm mt-2"
                disabled={!valid}
                onClick={apply}
            >
                Apply action
            </button>
        </fieldset>
    );
}
