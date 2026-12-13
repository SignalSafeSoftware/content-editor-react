import { useCallback, useId, useMemo, useState, type ReactNode } from 'react';
import { ContentRuntimeProvider, type ContentAction } from './ContentRuntime';

type InteractionState = Readonly<{ open?: boolean; selected?: string }>;
type InteractionBlock = Readonly<{
    type?: string;
    props: Readonly<{
        id: string;
        defaultOpen?: boolean | undefined;
        parentId?: string | null | undefined;
        eventKey?: string | null | undefined;
    }>;
}>;
export function ContentInteractionProvider({
    children,
    authoring = false,
    resetKey,
    playbackActive = false,
    onAction,
    canExecute,
    blocks,
    selectedId,
}: Readonly<{
    children: ReactNode;
    authoring?: boolean;
    resetKey?: string | number;
    playbackActive?: boolean;
    onAction?: (action: ContentAction) => void;
    canExecute?: (action: ContentAction) => boolean;
    blocks?: readonly InteractionBlock[];
    selectedId?: string;
}>) {
    return (
        <InteractionSession
            {...(resetKey === undefined ? {} : { resetKey: resetKey })}
            authoring={authoring}
            playbackActive={playbackActive}
            {...(onAction === undefined ? {} : { onAction: onAction })}
            {...(canExecute === undefined ? {} : { canExecute: canExecute })}
            {...(blocks === undefined ? {} : { blocks: blocks })}
            {...(selectedId === undefined ? {} : { selectedId: selectedId })}
        >
            {children}
        </InteractionSession>
    );
}
function InteractionSession({
    children,
    authoring,
    playbackActive,
    resetKey,
    onAction,
    canExecute,
    blocks,
    selectedId,
}: Readonly<{
    children: ReactNode;
    resetKey?: string | number;
    authoring: boolean;
    playbackActive: boolean;
    onAction?: (action: ContentAction) => void;
    canExecute?: (action: ContentAction) => boolean;
    blocks?: readonly InteractionBlock[];
    selectedId?: string;
}>) {
    const [state, setState] = useState<Readonly<Record<string, InteractionState>>>(() =>
        initialInteractionState(blocks),
    );
    const [previousReveal, setPreviousReveal] = useState<string>();
    if (!authoring || !selectedId) {
        if (previousReveal !== undefined) setPreviousReveal(undefined);
    } else {
        const patches = authoringRevealPatches(blocks, selectedId);
        // Hosts may recreate their block array when native controls select a canvas node.
        // Reveal a selection once; rerenders must not reopen a menu the user just closed.
        const revealKey = JSON.stringify([resetKey, selectedId, patches]);
        if (previousReveal !== revealKey) {
            setPreviousReveal(revealKey);
            if (Object.keys(patches).length) setState((current) => ({ ...current, ...patches }));
        }
    }
    const scopeId = useId();
    const [previousReset, setPreviousReset] = useState(resetKey);
    if (!Object.is(previousReset, resetKey)) {
        setPreviousReset(resetKey);
        setState(initialInteractionState(blocks));
    }
    const update = useCallback(
        (id: string, patch: InteractionState) =>
            setState((current) => ({
                ...current,
                [id]: { ...current[id], ...patch },
            })),
        [],
    );
    const execute = useCallback(
        (action: ContentAction) => {
            if (authoring) return;
            onAction?.(action);
            if (!action.targetId) return;
            if (action.action === 'select-tab' && action.targetKey)
                update(action.targetId, { selected: action.targetKey });
            if (
                action.action === 'show' ||
                action.action === 'hide' ||
                action.action === 'toggle'
            ) {
                const id = action.targetId;
                setState((current) => ({
                    ...current,
                    [id]: {
                        ...current[id],
                        open:
                            action.action === 'toggle'
                                ? !(current[id]?.open ?? false)
                                : action.action === 'show',
                    },
                }));
            }
        },
        [authoring, onAction, update],
    );
    const blockOrder = useMemo(() => (blocks ?? []).map((block) => block.props.id), [blocks]);
    const value = useMemo(
        () => ({
            authoring,
            playbackActive,
            ...(canExecute === undefined ? {} : { canExecute }),
            scopeId,
            ...(resetKey === undefined ? {} : { revision: resetKey }),
            blockOrder,
            state,
            update,
            execute,
        }),
        [
            authoring,
            playbackActive,
            canExecute,
            scopeId,
            resetKey,
            blockOrder,
            state,
            update,
            execute,
        ],
    );
    return <ContentRuntimeProvider value={value}>{children}</ContentRuntimeProvider>;
}

function interactionOwnerType(type: string | undefined): string | undefined {
    switch (type) {
        case 'TabPane':
            return 'TabContainer';
        case 'Tab':
            return 'Tabs';
        case 'AccordionItem':
            return 'Accordion';
        default:
            return undefined;
    }
}

function initialInteractionState(blocks: readonly InteractionBlock[] | undefined): Record<string, InteractionState> {
    return Object.fromEntries(
            (blocks ?? []).flatMap((block) =>
                'defaultOpen' in block.props && typeof block.props.defaultOpen === 'boolean'
                    ? [[block.props.id, { open: block.props.defaultOpen }]]
                    : [],
            ),
        );
}

function authoringRevealPatches(blocks: readonly InteractionBlock[] | undefined, selectedId: string): Record<string, InteractionState> {
        const ancestors: InteractionBlock[] = [];
        const visited = new Set<string>();
        let item = blocks?.find((block) => block.props.id === selectedId);
        while (item && !visited.has(item.props.id)) {
            ancestors.push(item);
            visited.add(item.props.id);
            item = blocks?.find((block) => block.props.id === item?.props.parentId);
        }
        const patches: Record<string, InteractionState> = {};
        const revealedDropdowns = new Set(
            ancestors.filter((block) => block.type === 'Dropdown').map((block) => block.props.id),
        );
        for (const block of blocks ?? []) {
            if (block.type === 'Dropdown')
                patches[block.props.id] = { open: revealedDropdowns.has(block.props.id) };
        }
        for (const [index, block] of ancestors.entries()) {
            if (!block.props.eventKey) continue;
            const ownerType = interactionOwnerType(block.type);
            if (!ownerType) continue;
            const owner = ancestors
                .slice(index + 1)
                .find((ancestor) => ancestor.type === ownerType);
            if (owner) patches[owner.props.id] = { selected: block.props.eventKey };
        }
        return patches;
}
