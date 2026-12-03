import { useCallback, useEffect, useId, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { Button, Form, Modal } from 'react-bootstrap';
import type { ContentBlock } from './contentModel';
import type { EditorContainerWidth } from './EditorContainerFields';
import { EDITOR_BACKGROUNDS } from './EditorContainerFields';
import type { createComponentPolicy } from './componentPolicy';
import { EditorCanvasMenu } from './EditorCanvasMenu';
import { EditorCanvasScroll } from './EditorCanvasScroll';
import { useCanvasThemeAttributes } from './CanvasTheme';
import {
    isCanvasInteractionTarget,
    isCanvasPointerInteractionTarget,
} from './contentEditingCommands';
import { EditorContainerFields, editorContainerFluid } from './EditorContainerFields';
import { isBootstrapInlineTextBlock } from './BootstrapInlineCanvasEditor';
import { EditorPanel } from './EditorPanel';
import { EditorTabs } from './EditorTabs';
import { EditorStatusBar } from './EditorStatusBar';
import { EditorCanvasToolbar } from './EditorCanvasToolbar';
import { insertContentFamily } from './contentInsertion';
import { ContentOutline } from './ContentOutline';
import { ComponentPicker } from './ComponentPicker';
import { ContentKeyboardHelp } from './ContentKeyboardHelp';
import { layoutParent as parentId, layoutSelectionPath } from './layout';
import { BootstrapProperties } from './BootstrapProperties';
import {
    bootstrapBlockDefinition,
    isBootstrapBlock,
    isBootstrapBlockType,
    type BootstrapBlockType,
    type BootstrapPropertyValue,
} from './bootstrapRegistry';
import { authoringUuid } from './authoringUuid';
import { IMAGE_DEFAULT_PROPS } from './ContentImage';
import { PropertyField } from './PropertyField';
import { EditorActionIcon } from './EditorActionIcon';
import { useContentCanvasController, type ContentIssueTarget } from './useContentCanvasController';
import { useContentOverflow } from './useContentOverflow';

type RootFields = {
    title?: string | undefined;
    container?:
        | {
              fluid?: boolean | Exclude<EditorContainerWidth, 'fluid' | 'fixed'> | undefined;
              padding?: number | undefined;
              background?: (typeof EDITOR_BACKGROUNDS)[number] | undefined;
          }
        | null
        | undefined;
};
export type CanvasData<Root extends RootFields> = {
    root: { props: Root };
    content: ContentBlock[];
};
type Change<Root extends RootFields> = (
    data: CanvasData<Root>,
    label?: string,
    group?: string,
) => boolean;
type Result<Data> = { success: true; data: Data } | { success: false; message: string };
export type ContentCanvasRenderState<Root extends RootFields> = Readonly<{
    data: CanvasData<Root>;
    selectedId: string;
    selectBlock: (id: string) => void;
    change: Change<Root>;
    inline: { id: string; change: (id: string, text: string) => void; close: () => void };
    inspectImage: () => void;
    addContent: (id: string) => void;
}>;
export type ContentWorkspaceExtension<Root extends RootFields> = Readonly<{
    id: string;
    label: string;
    visible: boolean;
    enable: (change: Change<Root>) => void;
    remove: (change: Change<Root>) => void;
    properties: (change: Change<Root>) => ReactNode;
    outline: (state: {
        selectedId: string;
        selectBlock: (id: string) => void;
        editing: boolean;
        remove: () => void;
    }) => ReactNode;
}>;
const EDITOR_TABS = ['Canvas', 'Settings', 'Source'] as const;
type EditorTab = (typeof EDITOR_TABS)[number];
const propertyKeyOrder = new Intl.Collator('en').compare;
function componentLabel(block: ContentBlock) {
    return isBootstrapBlock(block) ? bootstrapBlockDefinition(block.type).label : block.type;
}
function canvasBlockId(node: Element | null) {
    const block = node?.closest<HTMLElement>('[data-block-id], [data-puck-component]');
    return block?.dataset.blockId ?? block?.dataset.puckComponent;
}

/** Shared authoring chrome and commands; hosts provide validation, rendering and genuine extensions. */
export function ContentAuthoringWorkspace<Root extends RootFields, Viewport extends string>({
    properties,
    jsonEditor,
    addOpen,
    onCloseAdd,
    data,
    slideId,
    onChange: onDocumentChange,
    children,
    inspectorTarget,
    treeTarget,
    settings,
    editing,
    readOnly = false,
    active = true,
    slideSelectionKey,
    issueTarget,
    previewViewport,
    onViewportChange,
    onCopyBlock,
    onOverflowChange,
    timelineOverlay,
    validate,
    parse,
    policy,
    coreTypes,
    createBlock,
    extension,
    paletteLabel,
    actions,
    renderCanvas,
    renderImagePicker,
    renderBlockFields,
    settingsTitle,
    settingsExtra,
    viewport,
    transitionFrames,
    transitionName,
    focusIssueField,
    maxBlocks,
    titleField,
    canvasMenu = true,
}: Readonly<{
    properties?: ReactNode;
    jsonEditor?: ReactNode;
    addOpen: boolean;
    onCloseAdd: () => void;
    data: CanvasData<Root>;
    slideId: string;
    onChange: (data: CanvasData<Root>, label?: string, group?: string) => void;
    children: ReactNode;
    inspectorTarget: HTMLElement | null;
    treeTarget: HTMLElement | null;
    settings: ReactNode;
    editing: boolean;
    readOnly?: boolean;
    active?: boolean;
    slideSelectionKey: string | number;
    issueTarget?: ContentIssueTarget;
    previewViewport?: Viewport;
    onViewportChange?: (value: Viewport) => void;
    onCopyBlock?: (id: string) => void;
    onOverflowChange?: (ids: string[]) => void;
    timelineOverlay?: ReactNode;
    validate: (data: CanvasData<Root>) => { success: true } | { success: false; message: string };
    parse: (data: unknown) => Result<CanvasData<Root>>;
    policy: ReturnType<typeof createComponentPolicy<ContentBlock['type']>>;
    coreTypes: readonly string[];
    createBlock: (
        type: string,
        id: string,
        parent: ContentBlock | undefined,
    ) => ContentBlock | undefined;
    extension?: ContentWorkspaceExtension<Root>;
    paletteLabel: string;
    actions: readonly NonNullable<Extract<ContentBlock, { type: 'Button' }>['props']['action']>[];
    renderCanvas: (state: ContentCanvasRenderState<Root>) => ReactNode;
    renderImagePicker?: (hasImage: boolean, onSelect: (src: string) => void) => ReactNode;
    renderBlockFields?: (
        block: ContentBlock,
        state: { data: CanvasData<Root>; change: Change<Root>; slideId: string },
    ) => ReactNode;
    settingsTitle: string;
    settingsExtra?: ReactNode;
    canvasMenu?: boolean;
    viewport: {
        defaultValue: Viewport;
        width: (value: Viewport) => number | undefined;
        control: (value: Viewport, onChange: (value: Viewport) => void) => ReactNode;
    };
    transitionFrames?: Keyframe[];
    transitionName?: string;
    focusIssueField?: (element: HTMLElement, field?: string) => HTMLElement | null | undefined;
    maxBlocks: number;
    titleField: import('@puckeditor/core').Field<string>;
}>) {
    const canvasThemeAttributes = useCanvasThemeAttributes();
    const tabs: readonly EditorTab[] =
        jsonEditor == null ? EDITOR_TABS.filter((name) => name !== 'Source') : EDITOR_TABS;
    const [requestedTab, setTab] = useState<EditorTab>('Canvas');
    const tab = !readOnly && tabs.includes(requestedTab) ? requestedTab : 'Canvas';

    const tabId = useId();
    const addTitleId = useId();
    const requestInputs1 = [editing] as const;
    const [previousRequestInputs1, setPreviousRequestInputs1] = useState<typeof requestInputs1>();
    if (
        !previousRequestInputs1 ||
        requestInputs1.some((value, index) => !Object.is(value, previousRequestInputs1[index]))
    ) {
        setPreviousRequestInputs1(requestInputs1);
        setTab('Canvas');
    }
    const [error, setError] = useState('');
    const onChange = useCallback(
        (next: CanvasData<Root>, label?: string, group?: string, validationMessage?: string) => {
            if (!editing) return false;
            const validation = validate(next);
            if (!validation.success) {
                setError(validationMessage ?? validation.message);
                return false;
            }
            setError('');
            onDocumentChange(next, label, group);
            return true;
        },
        [editing, onDocumentChange, setError, validate],
    );
    const {
        canvas,
        rootBreadcrumb,
        selectedId,
        inlineId,
        collapsedBlocks,
        toggleBranch,
        orderedBlocks,
        visibleBlocks,
        moveAnnouncement,
        requestFocus,
        closeInline,
        startInline,
        moveBlock,
        selectBlock,
        deleteBlock,
        duplicateBlock,
        selectionKey,
        revealCanvasSelection,
    } = useContentCanvasController({
        data,
        editing,
        tab,
        setTab,
        selectionKey: slideSelectionKey,
        ...(issueTarget === undefined ? {} : { issueTarget }),
        inspectorTarget,
        treeTarget,
        onChange,
        ...(focusIssueField === undefined ? {} : { focusIssueField }),
        maxBlocks,
    });

    useEffect(() => {
        if (
            editing ||
            tab !== 'Canvas' ||
            !transitionFrames ||
            window.matchMedia('(prefers-reduced-motion: reduce)').matches
        )
            return;
        const animation = canvas.current?.animate?.(transitionFrames, {
            duration: 400,
            easing: 'ease-out',
        });
        return () => animation?.cancel();
    }, [canvas, slideId, transitionFrames, editing, tab]);
    const [localCanvasWidth, setLocalCanvasWidth] = useState<Viewport>(viewport.defaultValue);
    const canvasWidth = onViewportChange
        ? (previewViewport ?? viewport.defaultValue)
        : !editing && previewViewport
          ? previewViewport
          : localCanvasWidth;
    const setCanvasWidth = onViewportChange ?? setLocalCanvasWidth;
    useContentOverflow(
        canvas,
        data.content,
        editing && tab === 'Canvas',
        canvasWidth,
        onOverflowChange,
    );
    const [guideOwnerId, setGuideOwnerId] = useState<string | null>(null);
    const closeAdd = () => {
        setGuideOwnerId(null);
        onCloseAdd();
    };

    const selected =
        selectedId === extension?.id
            ? undefined
            : data.content.find((block) => block.props.id === selectedId);
    const selectionPath = layoutSelectionPath(selected, data.content);
    const updateBlockText = useCallback(
        (id: string, text: string) => {
            const result = parse({
                ...data,
                content: data.content.map((block) =>
                    block.props.id === id && 'text' in block.props
                        ? {
                              ...block,
                              props: {
                                  ...block.props,
                                  text,
                                  ...('format' in block.props ? { format: 'html' } : {}),
                              },
                          }
                        : block,
                ),
            });
            if (result.success) onChange(result.data, 'Text edited', `${id}:text`);
        },
        [data, onChange, parse],
    );
    const updateSelectedProperties = (
        selected: ContentBlock,
        patch: Readonly<Record<string, BootstrapPropertyValue>>,
    ) => {
        const result = parse({
            ...data,
            content: data.content.map((block) =>
                block === selected ? { ...block, props: { ...block.props, ...patch } } : block,
            ),
        });
        if (result.success) {
            onChange(
                result.data,
                'Properties edited',
                `${selected.props.id}:${Object.keys(patch).sort(propertyKeyOrder).join(',')}`,
                'This property would create an invalid component relationship.',
            );
        } else setError(`Check ${Object.keys(patch).join(', ')}: ${result.message}`);
    };
    const updateContainer = (patch: Partial<NonNullable<Root['container']>>) => {
        const container = {
            fluid: true,
            padding: 3,
            background: 'transparent' as const,
            ...data.root.props?.container,
            ...patch,
        };
        onChange(
            { ...data, root: { ...data.root, props: { ...data.root.props, container } } },
            'Properties edited',
            `${slideId}:container:${Object.keys(patch).sort(propertyKeyOrder).join(',')}`,
        );
    };
    const insertionPath =
        guideOwnerId === null
            ? selectionPath
            : layoutSelectionPath(
                  data.content.find((block) => block.props.id === guideOwnerId),
                  data.content,
              );
    const insertionParent = (type: string) =>
        [...insertionPath].reverse().find((candidate) => policy.canContain(candidate.type, type));
    const canInsert = (type: string) => {
        const owner = insertionParent(type);
        if (!owner) return policy.canContain(undefined, type);
        return !(
            ['TableCaption', 'TableHead', 'TableFoot', 'Figcaption'].includes(type) &&
            data.content.some((item) => item.type === type && parentId(item) === owner.props.id)
        );
    };
    const addBootstrap = (type: BootstrapBlockType) => {
        const parent = insertionParent(type);
        // The sole caller is the owned picker button, enabled by canInsert with this same selection.
        const { block, additions } = policy.createFamily(type, parent, (id, parentId) => ({
            type: 'Image',
            props: { ...IMAGE_DEFAULT_PROPS, id, parentId },
        }));
        if (data.content.length + additions.length > maxBlocks) {
            setError(`A slide supports up to ${maxBlocks} components.`);
            return;
        }
        const content = insertContentFamily(data.content, additions, parent, type);
        const next = { ...data, content };
        if (!onChange(next, 'Bootstrap component added')) return;
        selectBlock(block.props.id);
        closeAdd();
    };
    const addCore = (type: string) => {
        if (extension && type === extension.label) {
            extension.enable(onChange);
            selectBlock(extension.id);
        } else {
            const block = createBlock(type, authoringUuid(), insertionParent(type));
            if (block) {
                onChange({ ...data, content: [...data.content, block] }, 'Component added');
                selectBlock(block.props.id);
            }
        }
        closeAdd();
    };
    const inspectImage = () =>
        inspectorTarget
            ?.querySelector<HTMLElement>('input, textarea, select, [contenteditable="true"]')
            ?.focus();
    return (
        <section
            className="slide-authoring content-authoring-workspace"
            aria-label="Slide editor"
            data-active-tab={tab}
            data-editing={editing}
            data-read-only={readOnly}
        >
            <output className="visually-hidden">{moveAnnouncement}</output>
            <Modal
                show={active && editing && (addOpen || guideOwnerId !== null)}
                restoreFocus={false}
                onExited={() => {
                    if (active) requestFocus(selectedId, 'outline');
                }}
                onHide={closeAdd}
                aria-labelledby={addTitleId}
                size="lg"
                scrollable
                centered
            >
                <Modal.Header closeButton>
                    <Modal.Title id={addTitleId}>Add element</Modal.Title>
                </Modal.Header>
                <Modal.Body className="component-picker-body">
                    <p>
                        Select an owning component to add its parts. Compound components include
                        starter content.
                    </p>
                    <ComponentPicker<string>
                        groups={[
                            {
                                label: paletteLabel,
                                types: [...coreTypes, ...(extension ? [extension.label] : [])],
                            },
                            ...policy.groups,
                        ]}
                        label={(type) =>
                            coreTypes.includes(type) || type === extension?.label
                                ? type
                                : isBootstrapBlockType(type)
                                  ? policy.definition(type).label
                                  : type
                        }
                        canInsert={(type) =>
                            coreTypes.includes(type) || type === extension?.label || canInsert(type)
                        }
                        full={(type) =>
                            type !== extension?.label && data.content.length >= maxBlocks
                        }
                        onInsert={(type) => {
                            if (coreTypes.includes(type) || type === extension?.label)
                                addCore(type);
                            else if (isBootstrapBlockType(type)) addBootstrap(type);
                        }}
                    />
                </Modal.Body>
                <Modal.Footer>
                    <Button type="button" variant="secondary" onClick={closeAdd}>
                        Cancel
                    </Button>
                </Modal.Footer>
            </Modal>

            {treeTarget &&
                createPortal(
                    <ContentOutline
                        visibleBlocks={visibleBlocks}
                        orderedBlocks={orderedBlocks}
                        blocks={data.content}
                        selected={selected}
                        selectionPath={selectionPath}
                        collapsedBlocks={collapsedBlocks}
                        componentLabel={componentLabel}
                        toggleBranch={toggleBranch}
                        selectionKey={selectionKey}
                        selectBlock={selectBlock}
                        moveBlock={moveBlock}
                        duplicateBlock={duplicateBlock}
                        deleteBlock={deleteBlock}
                    >
                        {extension?.visible &&
                            extension.outline({
                                selectedId,
                                selectBlock,
                                editing,
                                remove: () => extension.remove(onChange),
                            })}
                    </ContentOutline>,
                    treeTarget,
                )}
            <div className="nav nav-tabs editor-workspace-tabs">
                {canvasMenu && active && !readOnly && tab === 'Canvas' && (
                    <EditorCanvasMenu
                        fallbackWidth={viewport.control(canvasWidth, setCanvasWidth)}
                    />
                )}
                <EditorTabs
                    id={tabId}
                    label="Slide editor views"
                    items={tabs}
                    value={tab}
                    panelId={`${tabId}-panel`}
                    onChange={(name) => {
                        setError('');
                        setTab(name);
                    }}
                />
            </div>
            <div className="slide-editor-content">
                {error && (
                    <p role="alert" className="text-danger p-2">
                        {error}
                    </p>
                )}
                {inspectorTarget &&
                    createPortal(
                        <aside
                            className="slide-block-properties content-authoring-inspector"
                            aria-label="Block properties"
                        >
                            {!selected && selectedId !== extension?.id && (
                                <EditorPanel fields={false} title={<>Slide properties</>}>
                                    <div className="editor-panel-fields">
                                        <EditorContainerFields
                                            title="Slide"
                                            name={
                                                <PropertyField<string>
                                                    field={titleField}
                                                    value={data.root.props?.title ?? ''}
                                                    onChange={(title) =>
                                                        onChange({
                                                            ...data,
                                                            root: {
                                                                ...data.root,
                                                                props: {
                                                                    ...data.root.props,
                                                                    title,
                                                                },
                                                            },
                                                        })
                                                    }
                                                />
                                            }
                                            width={
                                                data.root.props?.container?.fluid === false
                                                    ? 'fixed'
                                                    : typeof data.root.props?.container?.fluid ===
                                                        'string'
                                                      ? data.root.props.container.fluid
                                                      : 'fluid'
                                            }
                                            padding={data.root.props?.container?.padding ?? 3}
                                            background={
                                                data.root.props?.container?.background ??
                                                'transparent'
                                            }
                                            onWidth={(value) =>
                                                updateContainer({
                                                    fluid: editorContainerFluid(value),
                                                })
                                            }
                                            onPadding={(padding) => updateContainer({ padding })}
                                            onBackground={(background) =>
                                                updateContainer({ background })
                                            }
                                        />
                                    </div>
                                </EditorPanel>
                            )}
                            {settings && (
                                <EditorPanel
                                    fields={false}
                                    title={<>Slide timing and transition</>}
                                >
                                    <div className="editor-panel-fields">{settings}</div>
                                </EditorPanel>
                            )}
                            {selectedId === extension?.id && extension?.properties(onChange)}
                            {selected && isBootstrapBlock(selected) && (
                                <EditorPanel
                                    fields={false}
                                    title={<>{bootstrapBlockDefinition(selected.type).label}</>}
                                >
                                    <div className="editor-panel-fields">
                                        {selected.type === 'Image' &&
                                            renderImagePicker?.(
                                                Boolean(selected.props.src),
                                                (src) =>
                                                    updateSelectedProperties(selected, { src }),
                                            )}
                                        <BootstrapProperties
                                            actions={actions}
                                            properties={policy.definition(selected.type).properties}
                                            acceptsValue={(name, value) =>
                                                parse({
                                                    ...data,
                                                    content: [
                                                        {
                                                            ...selected,
                                                            props: {
                                                                ...selected.props,
                                                                [name]: value,
                                                            },
                                                        },
                                                    ],
                                                }).success
                                            }
                                            blocks={data.content}
                                            onBlocksChange={(content, label) => {
                                                onChange({ ...data, content: [...content] }, label);
                                            }}
                                            block={selected}
                                            onChange={(patch) =>
                                                updateSelectedProperties(selected, patch)
                                            }
                                        />
                                    </div>
                                </EditorPanel>
                            )}
                            {selected && !isBootstrapBlock(selected) && (
                                <EditorPanel fields={false} title={<>{selected.type}</>}>
                                    <div className="editor-panel-fields">
                                        <small
                                            className="text-muted"
                                            aria-label="Component location"
                                        >
                                            {[
                                                data.root.props?.title || 'Slide',
                                                ...selectionPath.map((block) => block.type),
                                            ].join(' / ')}
                                        </small>
                                        <details>
                                            <summary>Appearance and spacing</summary>
                                            <BootstrapProperties
                                                actions={actions}
                                                acceptsValue={(name, value) =>
                                                    parse({
                                                        ...data,
                                                        content: [
                                                            {
                                                                ...selected,
                                                                props: {
                                                                    ...selected.props,
                                                                    [name]: value,
                                                                },
                                                            },
                                                        ],
                                                    }).success
                                                }
                                                block={selected}
                                                onChange={(patch) =>
                                                    updateSelectedProperties(selected, patch)
                                                }
                                            />
                                        </details>
                                        {
                                            <>
                                                {selected.type === 'Heading' && (
                                                    <Form.Label htmlFor={`${tabId}-field-4`}>
                                                        Heading level
                                                        <Form.Select
                                                            id={`${tabId}-field-4`}
                                                            aria-label="Heading level"
                                                            value={selected.props.level ?? 2}
                                                            onChange={(event) =>
                                                                updateSelectedProperties(selected, {
                                                                    level: Number(
                                                                        event.target.value,
                                                                    ),
                                                                })
                                                            }
                                                        >
                                                            {[1, 2, 3, 4, 5, 6].map((level) => (
                                                                <option key={level} value={level}>
                                                                    Heading {level}
                                                                </option>
                                                            ))}
                                                        </Form.Select>
                                                    </Form.Label>
                                                )}
                                                <Form.Label htmlFor={`${tabId}-field-5`}>
                                                    Text alignment
                                                    <Form.Select
                                                        id={`${tabId}-field-5`}
                                                        aria-label="Text alignment"
                                                        value={selected.props.alignment ?? ''}
                                                        onChange={(event) =>
                                                            updateSelectedProperties(selected, {
                                                                alignment:
                                                                    event.target.value || null,
                                                            })
                                                        }
                                                    >
                                                        <option value="">Default</option>
                                                        <option value="start">Start</option>
                                                        <option value="center">Center</option>
                                                        <option value="end">End</option>
                                                    </Form.Select>
                                                </Form.Label>
                                                <Form.Label htmlFor={`${tabId}-field-6`}>
                                                    Spacing after
                                                    <Form.Select
                                                        id={`${tabId}-field-6`}
                                                        aria-label="Spacing after"
                                                        value={selected.props.spacing ?? ''}
                                                        onChange={(event) =>
                                                            updateSelectedProperties(selected, {
                                                                spacing: event.target.value || null,
                                                            })
                                                        }
                                                    >
                                                        <option value="">Default</option>
                                                        <option value="compact">Compact</option>
                                                        <option value="normal">Normal</option>
                                                        <option value="relaxed">Relaxed</option>
                                                    </Form.Select>
                                                </Form.Label>
                                                {selected.type === 'Callout' && (
                                                    <Form.Label htmlFor={`${tabId}-field-7`}>
                                                        Callout style
                                                        <Form.Select
                                                            id={`${tabId}-field-7`}
                                                            aria-label="Callout style"
                                                            value={selected.props.variant ?? ''}
                                                            onChange={(event) =>
                                                                updateSelectedProperties(selected, {
                                                                    variant:
                                                                        event.target.value || null,
                                                                })
                                                            }
                                                        >
                                                            <option value="">Default</option>
                                                            {[
                                                                'primary',
                                                                'secondary',
                                                                'success',
                                                                'info',
                                                                'warning',
                                                                'danger',
                                                            ].map((variant) => (
                                                                <option
                                                                    key={variant}
                                                                    value={variant}
                                                                >
                                                                    {variant[0]?.toUpperCase()}
                                                                    {variant.slice(1)}
                                                                </option>
                                                            ))}
                                                        </Form.Select>
                                                    </Form.Label>
                                                )}
                                            </>
                                        }
                                        {renderBlockFields?.(selected, {
                                            data,
                                            change: onChange,
                                            slideId,
                                        })}
                                    </div>
                                </EditorPanel>
                            )}
                        </aside>,
                        inspectorTarget,
                    )}
                {tab === 'Settings' && (
                    <div
                        className="editor-tab-content"
                        role="tabpanel"
                        id={`${tabId}-panel`}
                        aria-labelledby={`${tabId}-${EDITOR_TABS.indexOf(tab)}`}
                    >
                        <section className="slide-editor-properties">
                            <h3 className="h6">{settingsTitle}</h3>
                            <fieldset disabled={!editing} className="border-0 p-0 m-0">
                                {properties}
                            </fieldset>
                            {settingsExtra}
                        </section>
                    </div>
                )}
                {tab === 'Source' && (
                    <div
                        className="slide-editor-source json-editor-embedded-in-panel"
                        role="tabpanel"
                        id={`${tabId}-panel`}
                        aria-labelledby={`${tabId}-${EDITOR_TABS.indexOf(tab)}`}
                    >
                        {jsonEditor}
                    </div>
                )}
                <EditorStatusBar>
                    {(editing || onViewportChange) && (
                        <EditorCanvasToolbar
                            rootButtonRef={rootBreadcrumb}
                            readOnly={!editing}
                            title={data.root.props?.title || 'Slide'}
                            selectedId={selectedId}
                            onSelect={selectBlock}
                            path={[
                                ...selectionPath.map((block) => ({
                                    id: block.props.id,
                                    type: block.type,
                                    label: componentLabel(block),
                                })),
                                ...(selectedId === extension?.id
                                    ? [
                                          {
                                              id: extension.id,
                                              type: extension.label,
                                              label: extension.label,
                                          },
                                      ]
                                    : []),
                            ]}
                            viewport={null}
                            actions={
                                <>
                                    {editing && selected && onCopyBlock && (
                                        <Button
                                            type="button"
                                            size="sm"
                                            variant="outline-secondary"
                                            aria-label="Copy to slide…"
                                            title="Copy to slide…"
                                            onClick={() => onCopyBlock(selected.props.id)}
                                        >
                                            <EditorActionIcon action="duplicate" />
                                        </Button>
                                    )}
                                    <ContentKeyboardHelp active={active}>
                                        <p>
                                            On a column divider, use Left/Right to resize adjacent
                                            columns.
                                        </p>
                                    </ContentKeyboardHelp>
                                </>
                            }
                        />
                    )}
                </EditorStatusBar>
                {tab === 'Canvas' && (
                    <div
                        className="slide-editor-layout"
                        role="tabpanel"
                        id={`${tabId}-panel`}
                        aria-labelledby={`${tabId}-${EDITOR_TABS.indexOf(tab)}`}
                    >
                        <EditorCanvasScroll
                            viewport={canvasWidth}
                            className="lesson-canvas-scroll"
                            role="region"
                            aria-label="Slide canvas scrolling"
                        >
                            <fieldset
                                {...canvasThemeAttributes}
                                className="lesson-slide lesson-slide-with-device slide-editor-canvas content-authoring-canvas"
                                data-editing={editing}
                                style={{
                                    width: viewport.width(canvasWidth),
                                }}
                                data-viewport={canvasWidth}
                                data-transition={transitionName}
                                ref={canvas}
                                aria-label="Slide canvas"
                                onDoubleClickCapture={(event) => {
                                    if (
                                        !editing ||
                                        !(event.target instanceof Element) ||
                                        isCanvasInteractionTarget(event.target)
                                    )
                                        return;
                                    const id = canvasBlockId(event.target);
                                    if (id) {
                                        event.preventDefault();
                                        event.stopPropagation();
                                        startInline(id);
                                    }
                                }}
                                onKeyDownCapture={(event) => {
                                    if (
                                        event.target instanceof Element &&
                                        event.target.closest('[role="tab"], .accordion-button')
                                    )
                                        return;
                                    if (
                                        !(event.target instanceof Element) ||
                                        isCanvasInteractionTarget(event.target)
                                    )
                                        return;
                                    const id = canvasBlockId(event.target);
                                    if (id && editing) selectionKey(event, id);
                                }}
                                onClickCapture={(event) => {
                                    const node = event.target;
                                    if (
                                        node instanceof Element &&
                                        editing &&
                                        node.closest('[role="tab"], .accordion-button')
                                    ) {
                                        const owner = node.closest('.accordion-button')
                                            ? node.closest('.accordion')
                                            : node.closest('[role="tablist"]');
                                        selectBlock(canvasBlockId(owner) ?? '');
                                        return;
                                    }
                                    if (
                                        node instanceof Element &&
                                        !isCanvasPointerInteractionTarget(node)
                                    ) {
                                        const id = canvasBlockId(node);
                                        if (id && editing) {
                                            revealCanvasSelection(id);
                                            event.stopPropagation();
                                            if (node.closest('a')) event.preventDefault();
                                            const block = data.content.find(
                                                (item) => item.props.id === id,
                                            );
                                            if (
                                                block &&
                                                (isBootstrapBlock(block)
                                                    ? isBootstrapInlineTextBlock(block)
                                                    : 'text' in block.props)
                                            )
                                                startInline(id);
                                            else selectBlock(id);
                                        }
                                    }
                                }}
                            >
                                {editing
                                    ? renderCanvas({
                                          data,
                                          selectedId,
                                          selectBlock,
                                          change: onChange,
                                          inline: {
                                              id: inlineId,
                                              change: updateBlockText,
                                              close: closeInline,
                                          },
                                          inspectImage,
                                          addContent: (id) => {
                                              selectBlock(id);
                                              setGuideOwnerId(id);
                                          },
                                      })
                                    : children}
                                {timelineOverlay}
                            </fieldset>
                        </EditorCanvasScroll>
                    </div>
                )}
            </div>
        </section>
    );
}
