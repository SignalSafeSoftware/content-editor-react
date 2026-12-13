import { canContainContentBlock } from '@signalsafe/content-editor-react/contentContainment';
import { describe, expect, it } from 'vitest';
import { contentBlockSchema } from "../../../src/document/validation/componentValidation";
import { reusableContentIssues } from "../../../src/document/validation/contentTreeValidation";
function block(type: string, id: string, props: Record<string, unknown> = {}) {
    return { type, props: { id, ...(type === 'Text' ? { text: '', element: 'p', format: 'plain' } : {}), ...props } };
}
function valid(...blocks: ReturnType<typeof block>[]) {
    const parsed = contentBlockSchema.array().safeParse(blocks);
    return parsed.success && reusableContentIssues(parsed.data).length === 0;
}
describe('shared portable content policy', () => {
    it.each([
        'Group',
        'Ratio',
        'Accordion',
        'Tabs',
        'Button',
        'ButtonGroup',
        'Reveal',
        'Tooltip',
        'Popover',
        'Carousel',
        'Progress',
        'Modal',
        'Offcanvas',
        'Dropdown',
        'Toast',
        'PracticeInput',
        'PracticeSelect',
        'PracticeCheck',
        'PracticeRange',
        'Breadcrumb',
        'Video',
        'Audio',
        'Embed',
    ])('accepts default %s blocks', (type) => {
        expect(valid(block(type, 'example'))).toBe(true);
        expect(valid(block(type, 'example', { unexpected: true }))).toBe(false);
    });
    it('enforces semantic children and structural restrictions', () => {
        expect(canContainContentBlock('Accordion', 'AccordionItem')).toBe(true);
        expect(canContainContentBlock('Accordion', 'Paragraph')).toBe(false);
        expect(canContainContentBlock(undefined, 'Tab')).toBe(false);
        expect(canContainContentBlock('Group', 'Row')).toBe(true);
        expect(
            valid(block('Tabs', 'tabs'), block('Tab', 'tab', { parentId: 'tabs', eventKey: 'one' }))
        ).toBe(true);
        expect(valid(block('Tab', 'tab', { eventKey: 'one' }))).toBe(false);
    });
    it('validates local visibility targets and enabled direct tab keys', () => {
        expect(
            valid(
                block('Reveal', 'reveal'),
                block('Button', 'button', {
                    action: 'toggle',
                    targetId: 'reveal',
                })
            )
        ).toBe(true);
        expect(
            valid(
                block('Button', 'button', {
                    action: 'toggle',
                    targetId: 'missing',
                })
            )
        ).toBe(false);
        const tabs = block('Tabs', 'tabs', { defaultActiveKey: 'one' });
        const child = block('Tab', 'tab', {
            parentId: 'tabs',
            eventKey: 'one',
        });
        const button = block('Button', 'button', {
            action: 'select-tab',
            targetId: 'tabs',
            targetKey: 'one',
        });
        expect(valid(tabs, child, button)).toBe(true);
        expect(
            valid(
                tabs,
                block('Tab', 'tab', {
                    parentId: 'tabs',
                    eventKey: 'one',
                    disabled: true,
                }),
                button
            )
        ).toBe(false);
        expect(
            valid(
                tabs,
                child,
                block('Tab', 'duplicate', {
                    parentId: 'tabs',
                    eventKey: 'one',
                })
            )
        ).toBe(false);
        expect(valid(tabs)).toBe(false);
    });
    it.each([
        ['Button', { action: 'link', href: 'javascript:alert(1)' }],
        ['Button', { action: 'none', href: '/safe' }],
        ['Button', { action: 'none', targetKey: 'one' }],
        ['Button', { action: 'link' }],
        ['Progress', { min: 10, max: 5 }],
        ['Progress', { value: 101 }],
        ['PracticeRange', { defaultValue: -1 }],
        ['PracticeRange', { step: 0 }],
        ['PracticeSelect', { defaultValue: 'missing' }],
        [
            'PracticeSelect',
            {
                options: [
                    { value: 'a', label: 'A' },
                    { value: 'a', label: 'B' },
                ],
            },
        ],
        ['Group', { marginMd: '1;display:none' }],
        ['Group', { marginMd: '0,,1' }],
        ['Group', { marginMd: '1,' }],
        ['Group', { paddingLg: '1,2,3,4,5' }],
        ['Embed', { src: 'https://evil.test/embed/1' }],
        ['Embed', { src: 'https://www.youtube-nocookie.com/watch?v=1' }],
        ['Embed', { src: 'http://player.vimeo.com/video/123' }],
        ['Embed', { src: 'https://www.youtube-nocookie.com:444/embed/123' }],
        ['Embed', { src: 'https://username@player.vimeo.com/video/123' }],
        ['Embed', { src: 'https://player.vimeo.com/video/123#fragment' }],
        ['Video', { src: 'javascript:alert(1)' }],
        ['Audio', { captionsSrc: '#not-media' }],
        ['BreadcrumbItem', { parentId: 'breadcrumb', href: 'javascript:alert(1)' }],
    ] as const)('rejects invalid %s data %#', (type, props) => {
        const parent = type === 'BreadcrumbItem' ? [block('Breadcrumb', 'breadcrumb')] : [];
        expect(valid(...parent, block(type, 'example', props))).toBe(false);
    });
    it.each(['', 'default', '0 1 1 0', 'default, 1rem', '0, 1, 1, 0'])('matches authoring responsive shorthand %s', (marginMd) => {
        expect(valid(block('Group', 'group', { marginMd }))).toBe(true);
    });
    it('accepts safe media providers, captions and responsive spacing', () => {
        expect(
            valid(
                block('Embed', 'youtube', {
                    src: 'https://www.youtube-nocookie.com/embed/123',
                }),
                block('Embed', 'vimeo', {
                    src: 'https://player.vimeo.com/video/123',
                }),
                block('Video', 'video', {
                    src: '/video.mp4',
                    captionsSrc: '/captions.vtt',
                }),
                block('Group', 'group', {
                    marginMd: '0,1,1,0',
                    paddingLg: '1.2rem,1.2rem',
                })
            )
        ).toBe(true);
    });
});

it('rejects invalid owners, cycles, deep trees, citations, figure captions and table section ordering', () => {
    expect(valid(block('Text', 'text', { parentId: 'missing', text: 'Text' }))).toBe(false);
    expect(valid(block('Group', 'a', { parentId: 'b' }), block('Group', 'b', { parentId: 'a' }))).toBe(false);
    expect(valid(...Array.from({ length: 13 }, (_, index) => block('Group', `node-${index}`, index ? { parentId: `node-${index - 1}` } : {})))).toBe(false);
    expect(valid(block('Group', 'group'), block('Tab', 'tab', { parentId: 'group', eventKey: 'tab' }))).toBe(false);
    expect(valid(block('Tabs', 'tabs'), block('Text', 'text', { parentId: 'tabs', text: 'Invalid child' }))).toBe(false);
    expect(valid(block('Blockquote', 'quote'), block('Cite', 'cite', { parentId: 'quote' }), block('Text', 'text', { parentId: 'cite', element: 'h1', text: 'Citation' }))).toBe(false);
    const figure = block('Figure', 'figure');
    const caption = block('Figcaption', 'caption', { parentId: 'figure' });
    const text = block('Text', 'text', { parentId: 'figure', text: 'Figure content' });
    expect(valid(figure, caption, text)).toBe(true);
    expect(valid(figure, text, caption, block('Text', 'last', { parentId: 'figure', text: 'More' }))).toBe(false);
    expect(valid(figure, caption, block('Figcaption', 'second', { parentId: 'figure' }))).toBe(false);
    const table = block('Table', 'table');
    expect(valid(table, block('TableFoot', 'foot', { parentId: 'table' }), block('TableHead', 'head', { parentId: 'table' }))).toBe(false);
    expect(valid(table, block('TableHead', 'head', { parentId: 'table' }), block('TableHead', 'again', { parentId: 'table' }))).toBe(false);
    expect(valid(table, block('TableCaption', 'caption', { parentId: 'table' }), block('Table', 'nested', { parentId: 'caption' }))).toBe(false);
    expect(valid(block('Text', 'html', { text: '<script>bad()</script>', format: 'html' }))).toBe(false);
    expect(valid(block('Text', 'html', { text: '<strong>Safe</strong>', format: 'html' }))).toBe(true);
    expect(valid(block('Button', 'target', { action: 'show' }))).toBe(false);
    expect(valid(block('Button', 'unused-target', { action: 'none', targetId: 'missing' }))).toBe(false);
    expect(valid(block('Button', 'tab-action', { action: 'select-tab', targetId: 'missing', targetKey: 'one' }))).toBe(false);
    expect(valid(block('Tabs', 'tabs'), block('Button', 'tab-action', { action: 'select-tab', targetId: 'tabs', targetKey: 'missing' }))).toBe(false);
    expect(valid(block('Tab', 'empty-key', { eventKey: '' }))).toBe(false);
});
