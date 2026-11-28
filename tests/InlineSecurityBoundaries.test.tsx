import { cleanup, render } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { BootstrapInlineText, sanitizeBootstrapHtml } from '@signalsafe/content-editor-react/BootstrapInlineText';
import { validInlineMarkup, validContentUrl } from '@signalsafe/content-editor-react/inlineMarkup';

afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
});
it('preserves the extra NEL, backslash and ASCII control URL rejection policy', () => {
    for (const character of ['\u0085', '\\', '\u0000', '\u0001', '\u007f', ' ', '\t'])
        expect(validContentUrl(`https://example.test/${character}`)).toBe(false);
    expect(validContentUrl('https://example.test/😀')).toBe(true);
    expect(validContentUrl('https://[')).toBe(false);
});
it('accepts safe quoted attributes and rejects malformed assignment or duplicate names before DOM repair', () => {
    for (const source of [
        '<span title="a b">x</span>',
        "<span title='a b'>x</span>",
        '<span title=plain>x</span>',
        '<span title="">x</span>',
    ])
        expect(validInlineMarkup(source)).toBe(true);
    for (const source of [
        '<span title=>x</span>',
        '<span title>x</span>',
        '<span title="a" title="b">x</span>',
        '<span /title="a">x</span>',
        '<span title="x" / >x</span>',
    ])
        expect(validInlineMarkup(source)).toBe(false);
});
it('counts Unicode code points at authoring attribute limits', () => {
    expect(validInlineMarkup(`<span title="${'😀'.repeat(2048)}">x</span>`)).toBe(true);
    expect(validInlineMarkup(`<span title="${'😀'.repeat(2049)}">x</span>`)).toBe(false);
});
it('rebuilds supported display metadata and removes unsupported or excessive attributes', () => {
    const html = sanitizeBootstrapHtml(
        '<q cite="https://example.test" title="Quotation" lang="en" dir="auto">quote</q><time datetime="today">date</time><a href="/safe" target="_self">same</a><a target="_blank">new</a>',
    );
    expect(html).toContain('cite="https://example.test"');
    expect(html).toContain('datetime="today"');
    expect(html).toContain('dir="auto"');
    expect(html).toContain('rel="noopener noreferrer"');
    const excessive = 'a'.repeat(2049);
    expect(
        sanitizeBootstrapHtml(
            `<q cite="/${excessive}" title="${excessive}" lang="${excessive}" dir="wrong">quote</q><time datetime="${excessive}">date</time><a href="/${excessive}" target="wrong">link</a>`,
        ),
    ).toBe('<q>quote</q><time>date</time><a>link</a>');
    expect(sanitizeBootstrapHtml('<span><!-- comment --><br><wbr><q>no citation</q></span>')).toBe(
        '<span><br><wbr><q>no citation</q></span>',
    );
    const view = render(
        <BootstrapInlineText
            format="html"
            text="<span><!--comment--><br><wbr></span><q cite='/safe'>quote</q><time datetime='today'>date</time>"
        />,
    );
    expect(view.container.querySelector('q')).toHaveAttribute('cite', '/safe');
    expect(view.container.querySelector('time')).toHaveAttribute('datetime', 'today');
});
it('uses escaped literal text when no HTML parser exists', () => {
    vi.stubGlobal('DOMParser', undefined);
    expect(sanitizeBootstrapHtml('&<tag>"\'')).toBe('&amp;&lt;tag&gt;&quot;&#39;');
    const view = render(<BootstrapInlineText format="html" text="<strong>literal</strong>" />);
    expect(view.container.textContent).toBe('<strong>literal</strong>');
});
