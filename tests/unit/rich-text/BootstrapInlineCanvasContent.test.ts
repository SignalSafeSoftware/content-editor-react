import { expect, it } from 'vitest';
import { createBootstrapBlock } from "../../../src/blocks/bootstrap/bootstrapRegistry";
import { hasBootstrapInlineTextContent } from "../../../src/rich-text/BootstrapInlineCanvasEditor";
it('preserves authored inline breaks while retaining placeholders for empty editable paragraphs', () => {
    const text = createBootstrapBlock('Text', 'text');
    expect(hasBootstrapInlineTextContent({ ...text, props: { ...text.props, element: 'span', format: 'html', text: '<br>' } })).toBe(true);
    expect(hasBootstrapInlineTextContent({ ...text, props: { ...text.props, format: 'html', text: '<p><br></p>' } })).toBe(false);
    expect(hasBootstrapInlineTextContent({ ...text, props: { ...text.props, format: 'html', text: '&nbsp;' } })).toBe(false);
    expect(hasBootstrapInlineTextContent({ ...text, props: { ...text.props, format: 'html', text: '<code>inline</code>' } })).toBe(true);
    expect(hasBootstrapInlineTextContent(createBootstrapBlock('Card', 'card'))).toBe(false);
});
