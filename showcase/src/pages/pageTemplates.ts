import { authoringUuid } from '@signalsafe/content-editor-react/authoringUuid';
import { createBootstrapBlock, type BootstrapBlock } from '@signalsafe/content-editor-react/bootstrapRegistry';
import { createContentPage } from '../../../src/page-editor/contentDocument';

export const PAGE_TEMPLATES = [
    {id:'blank', label:'Blank page', icon:'Container'},
    {id:'introduction', label:'Introduction', icon:'Text'},
    {id:'two-column', label:'Two column', icon:'Row'},
    {id:'comparison', label:'Comparison', icon:'Column'},
    {id:'summary', label:'Summary', icon:'ContentList'},
] as const;
export type PageTemplateId = typeof PAGE_TEMPLATES[number]['id'];
/** A template adds a fresh page and never replaces authored elements. */
export function createPageTemplate(template: PageTemplateId) {
    const blocks: BootstrapBlock[] = [];
    const text = (value: string, element: 'h1' | 'h2' | 'p' = 'p', parentId?: string) => {
        const block = createBootstrapBlock('Text', authoringUuid(), parentId);
        block.props.text = value; block.props.element = element; blocks.push(block);
    };
    const definition = PAGE_TEMPLATES.find(item => item.id === template);
    if (template === 'introduction') { text('Your page title','h1'); text('Introduce the main idea and what readers will discover.'); }
    if (template === 'two-column' || template === 'comparison') {
        text(template === 'comparison' ? 'Compare your options' : 'Your page title','h1');
        const row = createBootstrapBlock('Row', authoringUuid()); blocks.push(row);
        for (const title of template === 'comparison' ? ['Option A','Option B'] : ['Main idea','Supporting explanation']) {
            const column = createBootstrapBlock('Column', authoringUuid(),row.props.id);
            column.props.width = 6; column.props.mobileWidth = 12; blocks.push(column);
            text(title,'h2',column.props.id); text('Add your explanation here.','p',column.props.id);
        }
    }
    if (template === 'summary') {
        text('Key points','h1');
        const list = createBootstrapBlock('ContentList',authoringUuid()); blocks.push(list);
        for (const title of ['Your first key point','Your second key point','Your next action']) {
            const item = createBootstrapBlock('ContentListItem',authoringUuid(),list.props.id); blocks.push(item); text(title,'p',item.props.id);
        }
    }
    return createContentPage(authoringUuid(),definition?.label ?? 'Page',blocks);
}
