import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, expect, it } from 'vitest';
import {
    BootstrapInlineText,
    safeBootstrapUrl,
    sanitizeBootstrapHtml,
} from '@signalsafe/content-editor-react/BootstrapInlineText';
afterEach(cleanup);
it('retains distinct semantic emphasis, abbreviations, links and inline attributes', () => {
    const html =
        '<em>emphasis</em><strong>strong</strong><b>bold</b><i>idiom</i><abbr title="Application programming interface">API</abbr><a href="https://example.test" target="_blank" title="Reference">Read</a><sub>2</sub><sup>3</sup>';
    const { container } = render(<BootstrapInlineText text={html} format="html" />);
    for (const tag of ['em', 'strong', 'b', 'i', 'abbr', 'sub', 'sup'])
        expect(container.querySelector(tag)).not.toBeNull();
    expect(screen.getByText('API')).toHaveAttribute('title', 'Application programming interface');
    expect(screen.getByRole('link', { name: 'Read' })).toHaveAttribute(
        'rel',
        'noopener noreferrer'
    );
    expect(sanitizeBootstrapHtml(html)).toContain(
        '<abbr title="Application programming interface">'
    );
});
it('drops executable content, unsafe URLs and arbitrary attributes in both editor and display', () => {
    const html =
        '<script>alert(1)</script><svg onload="alert(2)"></svg><a href="javascript:alert(3)" onclick="alert(4)">Safe text</a><span style="position:fixed" class="host" data-secret="x">Words</span><img src="x" onerror="alert(5)">';
    const sanitized = sanitizeBootstrapHtml(html);
    expect(sanitized).toBe('<a>Safe text</a><span>Words</span>');
    const { container } = render(<BootstrapInlineText text={html} format="html" />);
    expect(container.innerHTML).toBe(sanitized);
});
it('keeps plain text literal and unwraps unsupported formatting safely', () => {
    const { container, rerender } = render(<BootstrapInlineText text="<strong>literal</strong>" />);
    expect(container.querySelector('strong')).toBeNull();
    rerender(<BootstrapInlineText text="<section><em>Kept</em></section>" format="html" />);
    expect(container.innerHTML).toBe('<em>Kept</em>');
});
it.each([
    'javascript:alert(1)',
    'data:text/html,x',
    'vbscript:test',
    'java\nscript:alert(1)',
    'file:///tmp/test',
    '//example.test/path',
    'https://user:secret@example.test',
    '/path\\escape',
])('rejects unsafe navigation %s', (value) => {
    expect(safeBootstrapUrl(value)).toBeUndefined();
});
it.each([
    '/relative/path',
    '#section',
    'https://example.test',
    'mailto:person@example.test',
    'tel:+15551234567',
])('keeps safe navigation %s', (value) => {
    expect(safeBootstrapUrl(value)).toBe(value);
});

 it('preserves editor underline and strikethrough as semantic tags without retaining CSS', () => {
    const html = sanitizeBootstrapHtml('<span style="text-decoration: underline; position: fixed; color: red">Under</span><span style="text-decoration-line: underline line-through">Both</span>');
    expect(html).toBe('<span><u>Under</u></span><span><s><u>Both</u></s></span>');
    expect(html).not.toContain('style=');
});
