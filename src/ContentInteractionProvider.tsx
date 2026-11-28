import { ContentRuntimeProvider, type ContentAction } from './ContentRuntime';
import {
    useState,
    useEffect,
    useRef,
    useId,
    useMemo,
    useCallback,
    type ReactNode,
} from "react";

type InteractionState = Readonly<{ open?: boolean; selected?: string }>;
type InteractionBlock = Readonly<{ type?: string; props: Readonly<{ id: string; parentId?: string | null; eventKey?: string | null }> }>;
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
            resetKey={resetKey}
            authoring={authoring}
            playbackActive={playbackActive}
            onAction={onAction}
            canExecute={canExecute}
            blocks={blocks}
            selectedId={selectedId}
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
    const [state, setState] = useState<
        Readonly<Record<string, InteractionState>>
    >(() =>
        Object.fromEntries(
            (blocks ?? []).flatMap((block) =>
                "defaultOpen" in block.props &&
                typeof block.props.defaultOpen === "boolean"
                    ? [[block.props.id, { open: block.props.defaultOpen }]]
                    : [],
            ),
        ),
    );
    const previousReveal = useRef<string>();
    useEffect(() => {
        if (!authoring || !selectedId) { previousReveal.current = undefined; return; }
        const ancestors: InteractionBlock[] = [];
        const visited = new Set<string>();
        let item = blocks?.find(block => block.props.id === selectedId);
        while (item && !visited.has(item.props.id)) {
            ancestors.push(item); visited.add(item.props.id);
            item = blocks?.find(block => block.props.id === item?.props.parentId);
        }
        const patches: Record<string, InteractionState> = {};
        const revealedDropdowns = new Set(ancestors.filter(block => block.type === 'Dropdown').map(block => block.props.id));
        for (const block of blocks ?? []) {
            if (block.type === 'Dropdown') patches[block.props.id] = { open: revealedDropdowns.has(block.props.id) };
        }
        for (const [index, block] of ancestors.entries()) {
            if (!block.props.eventKey) continue;
            const ownerType = block.type === 'TabPane' ? 'TabContainer' : block.type === 'Tab' ? 'Tabs' : block.type === 'AccordionItem' ? 'Accordion' : undefined;
            if (!ownerType) continue;
            const owner = ancestors.slice(index + 1).find(ancestor => ancestor.type === ownerType);
            if (owner) patches[owner.props.id] = { selected: block.props.eventKey };
        }
        // Hosts may recreate their block array when native controls select a canvas node.
        // Reveal a selection once; rerenders must not reopen a menu the user just closed.
        const revealKey = JSON.stringify([resetKey, selectedId, patches]);
        if (previousReveal.current === revealKey) return;
        previousReveal.current = revealKey;
        if (Object.keys(patches).length) setState(current => ({ ...current, ...patches }));
    }, [authoring, selectedId, blocks, resetKey]);
    const scopeId = useId();
    const previousReset = useRef(resetKey);
    useEffect(() => {
        if (previousReset.current === resetKey) return;
        previousReset.current = resetKey;
        setState(
            Object.fromEntries(
                (blocks ?? []).flatMap((block) =>
                    "defaultOpen" in block.props &&
                    typeof block.props.defaultOpen === "boolean"
                        ? [[block.props.id, { open: block.props.defaultOpen }]]
                        : [],
                ),
            ),
        );
    }, [resetKey, blocks]);
    const update = useCallback((id: string, patch: InteractionState) =>
        setState((current) => ({
            ...current,
            [id]: { ...current[id], ...patch },
        })), []);
    const execute = useCallback((action: ContentAction) => {
        if (authoring) return;
        onAction?.(action);
        if (!action.targetId) return;
        if (action.action === "select-tab" && action.targetKey)
            update(action.targetId, { selected: action.targetKey });
        if (
            action.action === "show" ||
            action.action === "hide" ||
            action.action === "toggle"
        ) {
            const id = action.targetId;
            setState((current) => ({
                ...current,
                [id]: {
                    ...current[id],
                    open:
                        action.action === "toggle"
                            ? !(current[id]?.open ?? false)
                            : action.action === "show",
                },
            }));
        }
    }, [authoring, onAction, update]);
    const blockOrder = useMemo(() => (blocks ?? []).map((block) => block.props.id), [blocks]);
    const value = useMemo(() => ({
        authoring,
        playbackActive,
        canExecute,
        scopeId,
        revision: resetKey,
        blockOrder,
        state,
        update,
        execute,
    }), [authoring, playbackActive, canExecute, scopeId, resetKey, blockOrder, state, update, execute]);
    return (
        <ContentRuntimeProvider value={value}>{children}</ContentRuntimeProvider>
    );
}
