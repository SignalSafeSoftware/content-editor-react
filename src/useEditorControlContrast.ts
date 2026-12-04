import { useId, useLayoutEffect, type RefObject } from 'react';
import {
    observeControlContrast,
    type ControlContrastStates,
} from './useDropdownContrast';
import { BUTTON_OUTLINE_STATES, BUTTON_TEXT_STATES } from './ReadableButton';

const CONTROL_EVENTS = [
    'scroll', 'focusin', 'focusout', 'pointerover', 'pointerout',
    'pointerdown', 'pointerup', 'change', 'input',
] as const;

const TARGETS =
    'input:not([type=hidden], [type=range], [type=color]), textarea, select, button, [role=option], [role=menuitem], [role=menuitemradio], [role=menuitemcheckbox], summary.editor-panel-header, label, legend, .editor-panel-title, .form-text, h3, h4';
const TEXT_STATES = [['color', 'background-color']] as const;
const ICON_STATES = [['color', 'background-color', 3]] as const;
const SUMMARY_STATES = [
    ...TEXT_STATES,
    ['outline-color', 'background-color', 3],
] as const;
type Registration = Readonly<{
    stop: () => void;
    refresh: () => void;
    removeClass?: string;
}>;
function excluded(node: Element, portalClassName?: string) {
    if (
        node.closest(
            '[data-editor-contrast-owned], .content-text-content, [contenteditable=true], .simulator-app-page',
        )
    )
        return true;
    if (
        node.closest('.content-authoring-canvas') &&
        !node.closest('.content-text-toolbar')
    )
        return true;
    const popup = node.closest('.mdxeditor-popup-container');
    return Boolean(
        popup &&
        (!portalClassName || !popup.classList.contains(portalClassName)),
    );
}
/** Cover host-supplied property fields without replacing native controls or their event handlers. */
export function useEditorControlContrast(
    root: RefObject<HTMLElement | null>,
    portalClassName?: string,
) {
    const owner = useId();
    useLayoutEffect(() => {
        const surface = root.current;
        if (!surface) return;
        const scope = surface.closest<HTMLElement>('.modal-content') ?? surface;
        const registrations = new Map<HTMLElement, Registration>();
        let frame = 0;
        const scan = () => {
            const visible = visibleContrastTargets(scope, portalClassName, owner);
            for (const [node, registration] of registrations)
                if (!visible.has(node)) {
                    registration.stop();
                    registrations.delete(node);
                }
            for (const node of visible) {
                const existing = registrations.get(node);
                if (existing) {
                    if (
                        existing.removeClass &&
                        !node.classList.contains(existing.removeClass)
                    )
                        node.classList.add(existing.removeClass);
                    existing.refresh();
                    continue;
                }
                const registration = registerContrastTarget(node, owner);
                if (registration) registrations.set(node, registration);
            }
        };
        const schedule = () => {
            cancelAnimationFrame(frame);
            frame = requestAnimationFrame(scan);
        };
        const mutation = new MutationObserver(() => {
            schedule();
        });
        scan();
        mutation.observe(scope, {
            subtree: true,
            childList: true,
            attributes: true,
            attributeFilter: [
                'class',
                'disabled',
                'readonly',
                'aria-invalid',
                'aria-selected',
                'aria-pressed',
                'data-state',
                'data-highlighted',
                'open',
            ],
        });
        const resize = new ResizeObserver(schedule);
        resize.observe(scope);
        for (const event of CONTROL_EVENTS)
            scope.addEventListener(event, schedule, true);
        const portals = portalClassName
            ? new MutationObserver((records) => {
                  if (
                      records.some(
                          (record) =>
                              (record.target instanceof Element &&
                                  record.target.closest(
                                      `.mdxeditor-popup-container.${CSS.escape(portalClassName)}`,
                                  )) ||
                              [
                                  ...record.addedNodes,
                                  ...record.removedNodes,
                              ].some(
                                  (node) =>
                                      node instanceof Element &&
                                      node.matches(
                                          `.mdxeditor-popup-container.${CSS.escape(portalClassName)}`,
                                      ),
                              ),
                      )
                  )
                      schedule();
              })
            : null;
        portals?.observe(document.body, {
            subtree: true,
            childList: true,
            attributes: true,
            attributeFilter: [
                'class',
                'data-state',
                'data-highlighted',
                'aria-selected',
            ],
        });
        window.addEventListener('resize', schedule);
        return () => {
            mutation.disconnect();
            portals?.disconnect();
            resize.disconnect();
            cancelAnimationFrame(frame);
            window.removeEventListener('resize', schedule);
            for (const event of CONTROL_EVENTS)
                scope.removeEventListener(event, schedule, true);
            for (const registration of registrations.values())
                registration.stop();
        };
    }, [root, owner, portalClassName]);
}

function visibleContrastTargets(scope: HTMLElement, portalClassName: string | undefined, owner: string): Set<HTMLElement> {
            const scopes = [
                scope,
                ...(portalClassName
                    ? Array.from(
                          document.querySelectorAll<HTMLElement>(
                              `.mdxeditor-popup-container.${CSS.escape(portalClassName)}`,
                          ),
                      )
                    : []),
            ];
            const visible = new Set(
                scopes.flatMap((region) => {
                    const bounds =
                        region === scope
                            ? region.getBoundingClientRect()
                            : { top: 0, bottom: innerHeight };
                    return Array.from(
                        region.querySelectorAll<HTMLElement>(TARGETS),
                    ).filter((node) => {
                        if (
                            excluded(node, portalClassName) ||
                            (node.dataset.editorContrastOwner &&
                                node.dataset.editorContrastOwner !== owner) ||
                            !node.getClientRects().length
                        )
                            return false;
                        const box = node.getBoundingClientRect();
                        return (
                            box.bottom >= Math.max(0, bounds.top) &&
                            box.top <= Math.min(innerHeight, bounds.bottom) &&
                            box.right >= 0 &&
                            box.left <= innerWidth
                        );
                    });
                }),
            );
    return visible;
}

function registerContrastTarget(node: HTMLElement, owner: string): Registration | undefined {
                let states: ControlContrastStates = TEXT_STATES;
                let removeClass: string | undefined;
                if (node.matches('.btn')) {
                    states = node.className
                        .split(/\s+/)
                        .some((name) => name.startsWith('btn-outline-'))
                        ? BUTTON_OUTLINE_STATES
                        : BUTTON_TEXT_STATES;
                    if (!node.classList.contains('editor-readable-button')) {
                        node.classList.add('editor-readable-button');
                        removeClass = 'editor-readable-button';
                    }
                } else if (node.matches('button') && !node.textContent?.trim())
                    states = ICON_STATES;
                else if (node.matches('summary')) states = SUMMARY_STATES;
                node.dataset.editorContrastOwner = owner;
                const observer = observeControlContrast(node, states);
                if (!observer) {
                    delete node.dataset.editorContrastOwner;
                    return undefined;
                }
                return {
                    refresh: observer.refresh,
                    ...(removeClass === undefined ? {} : { removeClass }),
                    stop: () => {
                        observer.dispose();
                        delete node.dataset.editorContrastOwner;
                        if (removeClass) node.classList.remove(removeClass);
                    },
                };
}
