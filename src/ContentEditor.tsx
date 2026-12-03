import { Puck, createUsePuck, type Config, type Data, type UserGenerics } from '@puckeditor/core';
import { useEffect, useLayoutEffect, useRef } from 'react';
import { assertContentEditorInput } from './contentEditorInput';
import { contentEditorUpdate } from './contentEditorUpdate';

const useContentPuck = createUsePuck();

type ContentData<C extends Config> = UserGenerics<C>['UserData'];

/** Controlled canvas. Hosts own the palette, inspector, document validation and history. */
export type ContentEditorProps<C extends Config> = Readonly<{
    config: C;
    data: ContentData<C> & Data;
    /** Empty string selects the root; null retains a selection outside the content canvas. */
    selectedId: string | null;
    onSelect: (id: string) => void;
    onChange: (data: ContentData<C>) => void;
    /** Increment after rejecting an engine edit to restore the authoritative document. */
    rejectionRevision?: number;
}>;

function CanvasStateBridge<C extends Config>({
    data,
    selectedId,
    onSelect,
    rejectionRevision = 0,
}: Omit<ContentEditorProps<C>, 'config' | 'onChange'>) {
    const api = useContentPuck((state) => state);
    const { dispatch, selectedItem } = api;
    const latest = useRef({ api, onSelect, selectedId });
    useLayoutEffect(() => { latest.current = { api, onSelect, selectedId }; }, [api, onSelect, selectedId]);
    const engineId = selectedItem?.props.id ?? '';
    const previousSelection = useRef(engineId);
    const pendingSelection = useRef<string | undefined>(undefined);
    const serialized = JSON.stringify(data);
    const previous = useRef(serialized);
    const previousRejection = useRef(rejectionRevision);
    useEffect(() => {
        if (previous.current === serialized && previousRejection.current === rejectionRevision)
            return;
        previousRejection.current = rejectionRevision;
        previous.current = serialized;
        const current = latest.current.api;
        const action = contentEditorUpdate(current.appState.data, data, current.config, current.getSelectorForId);
        if (!action) return;
        pendingSelection.current = selectedId ?? '';
        dispatch(action);
    }, [serialized, data, dispatch, selectedId, rejectionRevision]);
    useEffect(() => {
        const current = latest.current.api;
        const selector = selectedId ? current.getSelectorForId(selectedId) : null;
        // A newly inserted item may not yet be in the engine's projection.
        if (selectedId && !selector) return;
        if (JSON.stringify(current.appState.ui.itemSelector) !== JSON.stringify(selector ?? null)) {
            pendingSelection.current = selectedId ?? '';
            current.dispatch({
                type: 'setUi',
                ui: { itemSelector: selector ?? null },
                recordHistory: false,
            });
        }
    }, [selectedId, api.appState.data]);
    useEffect(() => {
        if (pendingSelection.current !== undefined) {
            if (engineId !== pendingSelection.current) return;
            pendingSelection.current = undefined;
            previousSelection.current = engineId;
            return;
        }
        if (previousSelection.current === engineId) return;
        const current = latest.current;
        // Puck's native container listeners also see clicks from the rich-text toolbar.
        // Keep the authored selection while its editor or portalled menu owns focus.
        if (current.selectedId && document.activeElement?.closest('.content-inline-editor, .mdxeditor-popup-container')) {
            const selector = current.api.getSelectorForId(current.selectedId);
            if (selector) {
                pendingSelection.current = current.selectedId;
                current.api.dispatch({ type: 'setUi', ui: { itemSelector: selector }, recordHistory: false });
                return;
            }
        }
        previousSelection.current = engineId;
        if (!engineId && latest.current.selectedId === null) return;
        latest.current.onSelect(engineId);
    }, [engineId]);
    return null;
}

/** Uses the existing inline Puck canvas without imposing another editor shell. */
export function ContentEditor<C extends Config>({
    config,
    data,
    selectedId,
    onSelect,
    onChange,
    rejectionRevision,
}: ContentEditorProps<C>) {
    assertContentEditorInput(data, config);
    return (
        <Puck<C>
            config={config}
            data={data}
            iframe={{ enabled: false }}
            permissions={{ delete: false, duplicate: false, insert: false }}
            overrides={{ actionBar: EmptyActionBar }}
            onChange={onChange}
        >
            <CanvasStateBridge<C>
                data={data}
                selectedId={selectedId}
                onSelect={onSelect}
                {...(rejectionRevision === undefined ? {} : { rejectionRevision: rejectionRevision })}
            />
            <Puck.Preview />
        </Puck>
    );
}

function EmptyActionBar() {
    return <></>;
}
