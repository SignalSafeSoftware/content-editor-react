import { render, screen } from '@testing-library/react';
import { expect, it } from 'vitest';
import { MarkdownContent } from "../../../src/rich-text/MarkdownContent";
import { headingMarkdown } from "../../../src/rich-text/headingMarkdown";
it('renders rich Markdown, preserves safe underline and sanitizes executable HTML', () => {
    const { container } = render(<MarkdownContent>{'**Strong** <u>underline</u><script>alert(1)</script><img src="x" onerror="alert(1)" />'}</MarkdownContent>);
    expect(screen.getByText('Strong').tagName).toBe('STRONG');
    expect(screen.getByText('underline').tagName).toBe('U');
    expect(container.querySelector('script, [onerror]')).toBeNull();
});
it('maps Markdown headings to the requested portable heading level', () => {
    const { rerender } = render(<MarkdownContent components={headingMarkdown(3, 'title')}>{'# Heading'}</MarkdownContent>);
    expect(screen.getByRole('heading', { level: 3 })).toHaveClass('title');
    rerender(<MarkdownContent components={headingMarkdown(undefined)}>{'Paragraph'}</MarkdownContent>);
    expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent('Paragraph');
});
