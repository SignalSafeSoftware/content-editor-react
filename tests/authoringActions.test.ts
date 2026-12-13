import { expect, it } from 'vitest';
import { blockLabel } from '@signalsafe/content-editor-react/authoringActions';

it('normalizes text labels and falls back to the block type for empty content', () => {
    expect(blockLabel({ type: 'Heading', props: { id: 'heading', text: '<b>Read</b> [the guide](/guide)' } })).toBe('Heading · Read the guide');
    expect(blockLabel({ type: 'Paragraph', props: { id: 'empty', text: '# **\n' } })).toBe('Paragraph');
});

it('uses image alt text before the caption and retains exact 48-code-unit truncation', () => {
    const image = {
        type: 'Image',
        props: { id: 'image', src: '/cover.png', alt: 'Alt text', caption: 'Caption', size: 'full', alignment: 'center' },
    } as const;
    expect(blockLabel(image)).toBe('Image · Alt text');
    expect(blockLabel({ ...image, props: { ...image.props, alt: '' } })).toBe('Image · Caption');
    const text = 'a'.repeat(47) + '😀' + 'after';
    // Build the lone surrogate at runtime so Sonar can serialize the source AST as UTF-8.
    const trailingHighSurrogate = String.fromCharCode(0xd83d);
    expect(blockLabel({ type: 'Paragraph', props: { id: 'long', text } })).toBe(`Paragraph · ${'a'.repeat(47)}${trailingHighSurrogate}`);
});
