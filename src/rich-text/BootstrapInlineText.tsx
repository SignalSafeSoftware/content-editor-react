import { createElement, type ReactNode } from 'react';

import { INLINE_ELEMENTS, validContentUrl, validInlineClasses } from './inlineMarkup';

const OMIT_ELEMENTS = new Set([
    'script',
    'style',
    'iframe',
    'object',
    'embed',
    'svg',
    'math',
    'template',
]);

/** Only navigation URLs are accepted; executable and embedded-data schemes never render. */
export function safeBootstrapUrl(value: string, allowContact = true): string | undefined {
    return validContentUrl(value, allowContact) ? value : undefined;
}
function linkAttributes(node: Element, props: Record<string, string>): void {
    const href = safeBootstrapUrl(node.getAttribute('href') ?? '');
    if (href && href.length <= 2048) props.href = href;
    const target = node.getAttribute('target');
    if (target === '_self' || target === '_blank') props.target = target;
    if (target === '_blank') props.rel = 'noopener noreferrer';
}
function inlineAttributes(node: Element, tag: string): Record<string, string> {
    const props: Record<string, string> = {};
    for (const attribute of ['title', 'lang']) {
        const value = node.getAttribute(attribute);
        if (value && value.length <= 2048) props[attribute] = value;
    }
    const classes = node.getAttribute('class');
    if (classes && validInlineClasses(classes)) props.className = classes;
    const dir = node.getAttribute('dir');
    if (dir === 'ltr' || dir === 'rtl' || dir === 'auto') props.dir = dir;
    if (tag === 'a') linkAttributes(node, props);
    semanticInlineAttributes(node, tag, props);
    return props;
}
function semanticInlineAttributes(node: Element, tag: string, props: Record<string, string>): void {
    if (tag === 'q') {
        const cite = safeBootstrapUrl(node.getAttribute('cite') ?? '', false);
        if (cite && cite.length <= 2048) props.cite = cite;
    }
    if (tag === 'time') {
        const dateTime = node.getAttribute('datetime');
        if (dateTime && dateTime.length <= 2048) props.dateTime = dateTime;
    }
}

function inlineNode(node: Node, key: string): ReactNode {
    if (node.nodeType === Node.TEXT_NODE) return node.textContent;
    if (!(node instanceof Element)) return null;
    const tag = node.tagName.toLowerCase();
    if (OMIT_ELEMENTS.has(tag)) return null;
    const children = Array.from(node.childNodes, (child, index) =>
        inlineNode(child, `${key}.${index}`)
    );
    if (!INLINE_ELEMENTS.has(tag)) return children;
    const props = { ...inlineAttributes(node, tag), key };
    return createElement(tag, props, ...(tag === 'br' || tag === 'wbr' ? [] : children));
}
/** Inline semantics are rebuilt as React nodes, with no raw HTML or arbitrary attributes. */
export function BootstrapInlineText({
    text,
    format = 'plain',
}: Readonly<{
    text: string;
    format?: 'plain' | 'html';
}>) {
    if (format === 'plain' || typeof DOMParser === 'undefined') return <>{text}</>;
    const document = new DOMParser().parseFromString(text, 'text/html');
    return (
        <>
            {Array.from(document.body.childNodes, (node, index) => inlineNode(node, String(index)))}
        </>
    );
}

function sanitizedNodes(node: Node, document: Document): Node[] {
    if (node.nodeType === Node.TEXT_NODE) return [node.cloneNode(false)];
    if (!(node instanceof Element)) return [];
    const tag = node.tagName.toLowerCase();
    if (OMIT_ELEMENTS.has(tag)) return [];
    const children = Array.from(node.childNodes).flatMap((child) =>
        sanitizedNodes(child, document)
    );
    if (!INLINE_ELEMENTS.has(tag)) return children;
    const element = document.createElement(tag);
    for (const [name, value] of Object.entries(inlineAttributes(node, tag)))
        element.setAttribute(inlineAttributeName(name), value);
    appendSanitizedChildren(element, node, tag, children, document);
    return [element];
}
/** The editor uses the exact display allowlist when initializing or serializing rich text. */
export function sanitizeBootstrapHtml(html: string): string {
    if (typeof DOMParser === 'undefined')
        return html
            .replaceAll('&', '&amp;')
            .replaceAll('<', '&lt;')
            .replaceAll('>', '&gt;')
            .replaceAll('"', '&quot;')
            .replaceAll("'", '&#39;');
    const document = new DOMParser().parseFromString(html, 'text/html');
    const nodes = Array.from(document.body.childNodes).flatMap((node) =>
        sanitizedNodes(node, document)
    );
    document.body.replaceChildren(...nodes);
    return document.body.innerHTML;
}

function inlineAttributeName(name: string): string {
    if (name === 'dateTime') return 'datetime';
    return name === 'className' ? 'class' : name;
}

function appendSanitizedChildren(element: HTMLElement, node: Element, tag: string, children: Node[], document: Document) {
    if (tag !== 'br' && tag !== 'wbr') {
        // Lexical exports underline/strike as CSS on spans. Store only their semantic tags.
        const style = tag === 'span' ? document.createElement('span') : null;
        if (style) style.setAttribute('style', node.getAttribute('style') ?? '');
        const decoration = `${style?.style.textDecorationLine ?? ''} ${style?.style.textDecoration ?? ''}`;
        let content = children;
        for (const [token, semantic] of [['underline', 'u'], ['line-through', 's']] as const) {
            if (!decoration.split(/\s+/).includes(token)) continue;
            const wrapper = document.createElement(semantic);
            wrapper.append(...content);
            content = [wrapper];
        }
        element.append(...content);
    }
}
