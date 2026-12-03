import { useInspectorDraft } from './InspectorDrafts';
import { componentPropertyAccepted } from './componentValidation';
type Action = NonNullable<Extract<ContentBlock, { type: 'Button' }>['props']['action']>;
const DEFAULT_ACTIONS: readonly Action[] = ['none', 'link', 'toggle', 'show', 'hide', 'select-tab'];
import { safeBootstrapUrl } from "./BootstrapInlineText";
import { LayoutPresets } from './LayoutPresets';
import { LayoutPropertyFields } from './LayoutPropertyFields';
import { SpacingEditor } from "./SpacingEditor";
import { appearanceProperties } from "./slideAppearance";
import type { ContentBlock } from "./contentModel";
import { useId, useState, useEffect, useRef, useCallback } from "react";
import { Form } from "react-bootstrap";
import {
    bootstrapBlockDefinition,
    bootstrapPropertyValue,
    isBootstrapBlock,
    type BootstrapPropertyValue,
    type BootstrapPropertyDefinition,
} from "./bootstrapRegistry";

function containerFluidValue(value: string): boolean | string {
    if (value === "fluid") return true;
    if (value === "fixed") return false;
    return value;
}

export function BootstrapProperties({
    block,
    onChange,
    onBlocksChange,
    blocks = [],
    acceptsValue = (name, value) => componentPropertyAccepted(block, name, value),
    properties,
    actions = DEFAULT_ACTIONS,
}: Readonly<{
    block: ContentBlock;
    onBlocksChange?: (blocks: readonly ContentBlock[], label: string) => void;
    acceptsValue?: (name: string, value: BootstrapPropertyValue) => boolean;
    properties?: readonly BootstrapPropertyDefinition[];
    actions?: readonly Action[];
    blocks?: readonly ContentBlock[];
    onChange: (patch: Readonly<Record<string, BootstrapPropertyValue>>) => void;
}>) {
    const id = useId();
    const change = (name: string, value: BootstrapPropertyValue) =>
        onChange({ [name]: value });
    const definition = isBootstrapBlock(block)
        ? bootstrapBlockDefinition(block.type)
        : {
              label: block.type,
              properties: [
                  ...appearanceProperties,
              ],
          };
    return (
        <section aria-label={`${definition.label} properties`}>
            <h3 className="h6">{definition.label} properties</h3>
            {onBlocksChange && <LayoutPresets selected={block} blocks={blocks} onChange={onBlocksChange} />}
            {(block.type === "Row" || block.type === "Column") && <LayoutPropertyFields block={block} onChange={(name, value) => { if (acceptsValue(name, value)) change(name, value); }} />}
            {(block.type === "PracticeSelect" || block.type === "FormSelect") ? (
                <PracticeOptionsEditor
                    key={`${block.props.id}-options`}
                    options={(block.props.options ?? []).map(({ disabled, ...option }) => ({ ...option, ...(disabled === undefined ? {} : { disabled }) }))}
                    onChange={(options) => {
                        const selected = options.find((option) => option.value === block.props.defaultValue);
                        onChange({ options, defaultValue: selected?.value ?? "" });
                    }}
                />
            ) : null}
            {block.type === "Button" || block.type === "DropdownItem" ? (
                <ActionEditor
                    key={block.props.id}
                    block={block}
                    actions={actions}
                    blocks={blocks}
                    onChange={onChange}
                />
            ) : null}
            {(properties ?? definition.properties).map((field) => {
                if (
                    (block.type === "Button" ||
                        block.type === "DropdownItem") &&
                    [
                        "action",
                        "targetId",
                        "targetKey",
                        "href",
                        "newWindow",
                    ].includes(field.name)
                )
                    return null;
                if (block.type === "Container" && field.name === "fluid")
                    return (
                        <Form.Group
                            key="fluid"
                            controlId={`${id}-fluid`}
                            className="mb-2"
                        >
                            <Form.Label>Container width</Form.Label>
                            <Form.Select
                                value={
                                    block.props.fluid === true
                                        ? "fluid"
                                        : block.props.fluid || "fixed"
                                }
                                onChange={(event) =>
                                    change(
                                        "fluid",
                                        containerFluidValue(event.currentTarget.value),
                                    )
                                }
                            >
                                <option value="fixed">Fixed</option>
                                <option value="fluid">Full width</option>
                                {["sm", "md", "lg", "xl", "xxl"].map(
                                    (value) => (
                                        <option key={value} value={value}>
                                            Full width below {value}
                                        </option>
                                    ),
                                )}
                            </Form.Select>
                        </Form.Group>
                    );

                if (field.name === "marginTop")
                    return (
                        <SpacingEditor
                            key={`${block.props.id}-spacing`}
                            block={block}
                            onChange={onChange}
                        />
                    );
                if (
                    /^(?:margin|padding)(?:Top|Bottom|Start|End)$/.test(
                        field.name,
                    )
                )
                    return null;
                const value = bootstrapPropertyValue(block, field.name);
                if (field.kind === "richText") return null;
                if (field.kind === "boolean")
                    return (
                        <Form.Check
                            key={field.name}
                            id={`${id}-${field.name}`}
                            className="mb-2"
                            label={field.label}
                            checked={value === true}
                            onChange={(event) =>
                                change(field.name, event.currentTarget.checked)
                            }
                        />
                    );
                return (
                    <Form.Group
                        key={field.name}
                        controlId={`${id}-${field.name}`}
                        className="mb-2"
                    >
                        <Form.Label>{field.label}</Form.Label>
                        {renderPropertyInput({
                            blockId: block.props.id,
                            field: { ...field, kind: field.kind },
                            value,
                            accepts: (candidate) => acceptsValue(field.name, candidate),
                            change: (candidate) => change(field.name, candidate),
                        })}
                    </Form.Group>
                );
            })}
        </section>
    );
}

function renderPropertyInput({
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

type PracticeOption = Readonly<{
    value: string;
    label: string;
    disabled?: boolean;
}>;
type PracticeOptionRow = Readonly<{ key: string; option: PracticeOption }>;

/** Keep client row identities out of saved choices, including incomplete duplicate values. */
function reconcileOptionRows(
    previous: readonly PracticeOptionRow[],
    options: readonly PracticeOption[],
    create: (option: PracticeOption) => PracticeOptionRow,
): PracticeOptionRow[] {
    const available = [...previous];
    const matches = options.map((option) => takeMatchingOptionRow(available, option));
    return options.map((option, index) => {
        let reusable = matches[index];
        const positional = previous[index];
        if (!reusable && positional && available.includes(positional)) {
            reusable = positional;
            available.splice(available.indexOf(positional), 1);
        }
        if (!reusable) return create(option);
        return { key: reusable.key, option };
    });
}

function takeMatchingOptionRow(
    available: PracticeOptionRow[], option: PracticeOption,
): PracticeOptionRow | undefined {
    let index = available.findIndex((row) => row.option === option);
    if (index < 0)
        index = available.findIndex((row) =>
            row.option.value === option.value && row.option.label === option.label &&
            row.option.disabled === option.disabled
        );
    if (index < 0) return undefined;
    return available.splice(index, 1)[0];
}

function sameOptions(left: readonly PracticeOption[], right: readonly PracticeOption[]) {
    return left.length === right.length && left.every((option, index) => {
        const other = right[index];
        return option.label === other.label && option.value === other.value && Boolean(option.disabled) === Boolean(other.disabled);
    });
}

function PracticeOptionsEditor({
    options,
    onChange,
}: Readonly<{
    options: readonly PracticeOption[];
    onChange: (options: PracticeOption[]) => void;
}>) {
    const id = useId();
    const nextRowId = useRef(options.length);
    const createRow = useCallback((option: PracticeOption): PracticeOptionRow => ({
        key: `${id}-choice-${nextRowId.current++}`,
        option,
    }), [id]);
    const [rows, setRows] = useState(() => options.map((option, index) => ({ key: `${id}-choice-${index}`, option })));
    const accepted = useRef(options);
    useEffect(() => {
        if (!sameOptions(accepted.current, options))
            setRows(previous => reconcileOptionRows(previous, options, createRow));
        accepted.current = options;
    }, [options, createRow]);
    const draft = rows.map((row) => row.option);
    const valid =
        draft.length <= 50 &&
        new Set(draft.map((option) => option.value)).size === draft.length;
    const changeOptions = (next: readonly PracticeOption[]) =>
        setRows((previous) => reconcileOptionRows(previous, next, createRow));
    const apply = () => onChange([...draft]);
    const dirty = !sameOptions(draft, options);
    const field = useInspectorDraft<HTMLFieldSetElement>(dirty, valid, apply);
    return (
        <fieldset ref={field} tabIndex={-1} aria-invalid={!valid || undefined} className="mb-3">
            <legend className="h6">Choices</legend>
            {rows.map(({ option, key }, index) => (
                <div key={key} className="border rounded p-2 mb-2">
                    <Form.Group controlId={`${id}-${index}-label`}>
                        <Form.Label>Choice {index + 1} label</Form.Label>
                        <Form.Control
                            value={option.label}
                            onChange={(event) =>
                                changeOptions(
                                    draft.map((entry, position) =>
                                        position === index
                                            ? {
                                                  ...entry,
                                                  label: event.currentTarget
                                                      .value,
                                              }
                                            : entry,
                                    ),
                                )
                            }
                        />
                    </Form.Group>
                    <Form.Group controlId={`${id}-${index}-value`}>
                        <Form.Label>Choice {index + 1} value</Form.Label>
                        <Form.Control
                            value={option.value}
                            onChange={(event) =>
                                changeOptions(
                                    draft.map((entry, position) =>
                                        position === index
                                            ? {
                                                  ...entry,
                                                  value: event.currentTarget
                                                      .value,
                                              }
                                            : entry,
                                    ),
                                )
                            }
                        />
                    </Form.Group>
                    <Form.Check
                        id={`${id}-${index}-disabled`}
                        label="Disabled"
                        checked={option.disabled ?? false}
                        onChange={(event) =>
                            changeOptions(
                                draft.map((entry, position) =>
                                    position === index
                                        ? {
                                              ...entry,
                                              disabled:
                                                  event.currentTarget.checked,
                                          }
                                        : entry,
                                ),
                            )
                        }
                    />
                    <button
                        type="button"
                        className="btn btn-outline-danger btn-sm"
                        onClick={() =>
                            changeOptions(
                                draft.filter(
                                    (_, position) => position !== index,
                                ),
                            )
                        }
                    >
                        Remove choice {index + 1}
                    </button>
                </div>
            ))}
            <button
                type="button"
                className="btn btn-primary btn-sm me-2"
                disabled={!valid}
                onClick={apply}
            >
                Apply choices
            </button>
            <button
                type="button"
                className="btn btn-outline-primary btn-sm"
                disabled={draft.length >= 50}
                onClick={() =>
                    changeOptions([
                        ...draft,
                        {
                            label: `Choice ${draft.length + 1}`,
                            value: `choice-${draft.length + 1}`,
                            disabled: false,
                        },
                    ])
                }
            >
                Add choice
            </button>
        </fieldset>
    );
}

function ActionEditor({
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
