/** Convert the MIT-licensed Bootswatch examples into portable, editable component trees.
 * No upstream scripts, event handlers, stylesheets or arbitrary HTML execute in the editor.
 */
import { JSDOM } from 'jsdom';
import { createHash } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { importBootstrapGrid } from '../../src/bootstrapGridImport.ts';
const inlineTags = new Set(['a', 'abbr', 'b', 'br', 'cite', 'code', 'em', 'i', 'small', 'span', 'strong']);
const variants = ['primary', 'secondary', 'success', 'info', 'warning', 'danger', 'light', 'dark'];
const whitespace = value => value.replace(/\s+/g, ' ').trim();
const variant = (element, prefix, fallback = 'primary') => variants.find(value => element.classList.contains(`${prefix}${value}`)) ?? fallback;
const size = element => element.classList.contains('btn-lg') || element.classList.contains('form-control-lg') || element.classList.contains('pagination-lg') ? 'lg' : element.classList.contains('btn-sm') || element.classList.contains('form-control-sm') || element.classList.contains('pagination-sm') ? 'sm' : undefined;
const safeClasses = element => [...element.classList].filter(name => !['show', 'fade', 'active', 'disabled', 'collapse'].includes(name)).join(' ');
function inlineMarkup(element) {
    const clone = element.cloneNode(true);
    clone.querySelectorAll('button').forEach(node => node.remove());
    for (const node of clone.querySelectorAll('*')) {
        if (!inlineTags.has(node.localName)) { node.replaceWith(...node.childNodes); continue; }
        for (const attr of [...node.attributes]) if (!['title', 'class', 'href', 'lang', 'dir'].includes(attr.name)) node.removeAttribute(attr.name);
    }
    return clone.innerHTML.replace(/\s+/g, ' ').trim();
}
function isInline(element) { return [...element.querySelectorAll('*')].every(node => inlineTags.has(node.localName)); }


export function convertSandstone(html) {
    const document = new JSDOM(html).window.document;
    const blocks = [];
    const skipped = new Set();
    const originalIds = new Map();
    const pendingTargets = [];
    const pendingLabels = [];
    function add(type, element, parentId, properties = {}) {
        const id = `sandstone-${blocks.length + 1}`;
        const props = { id, ...(parentId ? { parentId } : {}), cssClasses: element ? safeClasses(element) : '', ...properties };
        if (element?.id) originalIds.set(element.id, id);
        if (element?.getAttribute('data-bs-theme')) props.colorMode = element.getAttribute('data-bs-theme');
        if (element?.getAttribute('aria-label')) props.ariaLabel = element.getAttribute('aria-label');
        for (const name of ['maxWidth', 'minHeight', 'maxHeight', 'minWidth']) if (element?.style[name]) props[name] = element.style[name];
        const block = { type, props }; blocks.push(block); return block;
    }
    function text(element, parentId, elementName = element.localName) {
        return add('Text', element, parentId, { text: inlineMarkup(element), format: 'html', element: ['p', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'div', 'span', 'legend', 'label', 'small'].includes(elementName) ? elementName : 'span' });
    }
    function contentText(element, parentId, elementName = 'span') {
        const block = text(element, parentId, elementName);
        block.props.cssClasses = '';
        return block;
    }
    function walkChildren(element, parentId) {
        const componentClasses = new Set(['badge', 'card-link', 'nav-link', 'navbar-brand', 'btn', 'dropdown-item', 'dropdown-header', 'input-group-text', 'card-title', 'card-subtitle', 'card-text', 'list-group-item']);
        let run = [];
        function flush() {
            if (!run.length) return;
            const elements = run.filter(node => node.nodeType === 1);
            if (elements.length === 1 && ['small', 'span'].includes(elements[0].localName) && run.every(node => node.nodeType !== 3 || !whitespace(node.textContent))) {
                walk(elements[0], parentId);
            } else if (run.every(node => node.nodeType === 3)) {
                const value = whitespace(run.map(node => node.textContent).join(''));
                if (value) add('Text', null, parentId, { text: value, format: 'plain', element: 'span' });
            } else {
                const span = document.createElement('span');
                span.append(...run.map(node => node.cloneNode(true)));
                if (whitespace(span.textContent) || span.querySelector('br')) contentText(span, parentId);
            }
            run = [];
        }
        for (const node of element.childNodes) {
            const inline = node.nodeType === 1 && inlineTags.has(node.localName) && ![...node.classList].some(name => componentClasses.has(name));
            if (node.nodeType === 3 || inline) run.push(node);
            else { flush(); if (node.nodeType === 1) walk(node, parentId); }
        }
        flush();
    }
    function container(type, element, parentId, props = {}) { const block = add(type, element, parentId, props); walkChildren(element, block.props.id); return block; }
    function dropdown(element, parentId) {
        const toggle = element.querySelector('[data-bs-toggle="dropdown"]');
        if (!toggle) throw new Error('Dropdown has no toggle');
        const block = add('Dropdown', element, parentId, { text: whitespace(toggle.textContent), variant: variant(toggle, 'btn-', 'secondary'), nav: toggle.classList.contains('nav-link'), size: size(toggle) });
        for (const item of element.querySelectorAll('.dropdown-item, .dropdown-header, .dropdown-divider')) {
            if (item.classList.contains('dropdown-divider')) add('DropdownDivider', item, block.props.id);
            else if (item.classList.contains('dropdown-header')) add('DropdownHeader', item, block.props.id, { text: inlineMarkup(item), format: 'html' });
            else {
                const key = item.getAttribute('href')?.slice(1);
                add('DropdownItem', item, block.props.id, { text: whitespace(item.textContent), action: 'none', ...(key ? { eventKey: key } : {}) });
            }
        }
        return block;
    }
    function formControl(element, parentId) {
        const label = element.id ? document.querySelector(`label[for="${element.id}"]`) : undefined;
        if (label && ['checkbox', 'radio'].includes(element.type)) skipped.add(label);
        const wrapper = element.parentElement;
        const help = wrapper.querySelector('.form-text');
        const feedback = wrapper.querySelector('.valid-feedback, .invalid-feedback');

        if (element.localName === 'select') {
            const options = [...element.options].map(option => ({ label: option.textContent, value: option.value, disabled: option.disabled }));
            add('FormSelect', element, parentId, { label: whitespace(label?.textContent ?? ''), options, defaultValue: element.value, disabled: element.disabled, multiple: element.multiple }); return;
        }
        if (['checkbox', 'radio'].includes(element.type)) {
            const block = add('PracticeCheck', null, parentId, { label: whitespace(label?.textContent ?? ''), type: wrapper.classList.contains('form-switch') ? 'switch' : element.type, defaultChecked: element.checked, disabled: element.disabled, name: element.name, cssClasses: element.classList.contains('btn-check') ? `btn-check ${safeClasses(label)}` : '' });
            return block;
        }
        if (element.type === 'range') { add('FormRange', element, parentId, { label: whitespace(label?.textContent ?? ''), min: Number(element.min || 0), max: Number(element.max || 100), step: Number(element.step || 1), defaultValue: element.hasAttribute('value') ? Number(element.value) : (Number(element.min || 0) + Number(element.max || 100)) / 2, disabled: element.disabled }); return; }
        const controlOnly = true;
        add('FormControl', element, parentId, {
            label: whitespace(label?.textContent ?? ''), type: element.localName === 'textarea' ? 'textarea' : element.type,
            placeholder: element.getAttribute('placeholder') ?? '', defaultValue: element.type === 'file' ? '' : element.value,
            disabled: element.disabled, readOnly: element.readOnly, plaintext: element.classList.contains('form-control-plaintext'),
            floating: false, controlOnly, size: size(element),
            validation: element.classList.contains('is-valid') ? 'valid' : element.classList.contains('is-invalid') ? 'invalid' : undefined,
            rows: element.rows ?? 3, helpText: whitespace(help?.textContent ?? ''), feedback: whitespace(feedback?.textContent ?? ''),
            cssClasses: safeClasses(element),
        });
    }
    function button(element, parentId) {
        const toggle = element.getAttribute('data-bs-toggle');
        if (toggle === 'tooltip' || toggle === 'popover') {
            add(toggle === 'tooltip' ? 'Tooltip' : 'Popover', element, parentId, { text: element.getAttribute(toggle === 'tooltip' ? 'title' : 'data-bs-content') ?? '', ...(toggle === 'popover' ? { title: element.title } : {}), triggerText: whitespace(element.textContent), placement: ({left:'start',right:'end'})[element.getAttribute('data-bs-placement')] ?? element.getAttribute('data-bs-placement') ?? 'top' }); return;
        }
        const block = add('Button', element, parentId, { text: whitespace(element.textContent), variant: element.classList.contains('btn-link') ? 'link' : variant(element, element.className.includes('btn-outline-') ? 'btn-outline-' : 'btn-'), outline: element.className.includes('btn-outline-'), disabled: element.disabled || element.classList.contains('disabled'), size: size(element), action: 'none', active: element.classList.contains('active') });
        if (toggle === 'offcanvas') pendingTargets.push({ block, target: (element.getAttribute('data-bs-target') ?? element.getAttribute('href')).slice(1) });
        return block;
    }
    function tabs(element, parentId) {
        const active = element.querySelector('.nav-link.active');
        const owner = add('TabContainer', element, parentId, { defaultActiveKey: active?.getAttribute('href')?.slice(1) ?? 'home' });
        walkChildren(element, owner.props.id);
    }
    function walk(element, parentId) {
        if (skipped.has(element) || ['script','style'].includes(element.localName)) return;
        const c = element.classList, tag = element.localName;
        if (tag === 'label') {
            const control = element.htmlFor ? document.getElementById(element.htmlFor) : undefined;
            if (control && ['checkbox', 'radio'].includes(control.type)) return;
            const block = add('FormLabel', element, parentId, {text: inlineMarkup(element), format:'html'});
            if (element.htmlFor) pendingLabels.push({block,target:element.htmlFor});
            return;
        }
        if (c.contains('navbar')) {
            const block = add('Navbar', element, parentId, { expand: 'lg' });
            const inner = element.querySelector(':scope > .container-fluid');
            walkChildren(inner ?? element, block.props.id); return;
        }
        if (c.contains('navbar-brand')) { add('NavbarBrand', element, parentId, { text: whitespace(element.textContent), href: element.getAttribute('href') ?? '#' }); return; }
        if (c.contains('navbar-toggler')) { add('NavbarToggle', element, parentId); return; }
        if (c.contains('navbar-collapse')) { container('NavbarCollapse', element, parentId); return; }
        if (c.contains('dropdown') || (c.contains('btn-group') && element.querySelector(':scope > [data-bs-toggle="dropdown"]'))) { dropdown(element, parentId); return; }
        if (c.contains('nav-item')) { walkChildren(element, parentId); return; }
        if (c.contains('bs-component') && element.querySelector(':scope > .nav-tabs') && element.querySelector(':scope > .tab-content')) { tabs(element, parentId); return; }
        if (c.contains('nav') || c.contains('navbar-nav')) {
            const active = element.querySelector('.nav-link.active');
            const nav = container('Nav', element, parentId, { navbar: c.contains('navbar-nav'), vertical: c.contains('flex-column'), variant: c.contains('nav-tabs') ? 'tabs' : c.contains('nav-pills') ? 'pills' : c.contains('nav-underline') ? 'underline' : undefined, defaultActiveKey: active?.getAttribute('href')?.slice(1) || '' }); const first = blocks.find(item => item.type === 'NavLink' && item.props.parentId === nav.props.id && item.props.active); if (first) nav.props.defaultActiveKey = first.props.eventKey ?? first.props.id; return;
        }
        if (c.contains('nav-link')) { const visible = element.cloneNode(true); visible.querySelectorAll('.visually-hidden').forEach(node => node.remove()); const eventKey = element.getAttribute('data-bs-toggle') === 'tab' ? element.getAttribute('href')?.slice(1) : undefined; add('NavLink', element, parentId, { text: whitespace(visible.textContent), ...(element.querySelector('.visually-hidden') ? { ariaLabel: whitespace(element.textContent) } : {}), href: eventKey ? '#' : element.getAttribute('href') ?? '#', eventKey, active: c.contains('active'), disabled: c.contains('disabled') }); return; }
        if (c.contains('tab-content')) { container('TabContent', element, parentId); return; }
        if (c.contains('tab-pane')) { container('TabPane', element, parentId, { eventKey: element.id }); return; }
        if (c.contains('pagination')) { container('Pagination', element, parentId, { size: size(element) }); return; }
        if (c.contains('page-item')) { add('PaginationItem', element, parentId, { text: whitespace(element.textContent), active: c.contains('active'), disabled: c.contains('disabled') }); return; }
        if (c.contains('breadcrumb')) { container('Breadcrumb', element, parentId); return; }
        if (c.contains('breadcrumb-item')) { add('BreadcrumbItem', element, parentId, { text: whitespace(element.textContent), active: c.contains('active'), href: element.querySelector('a')?.getAttribute('href') ?? undefined }); return; }
        if (c.contains('accordion')) { const block = add('Accordion', element, parentId, { defaultActiveKey: '0' }); for (const [index,item] of [...element.querySelectorAll(':scope > .accordion-item')].entries()) { const child = add('AccordionItem', item, block.props.id, { eventKey: String(index), title: whitespace(item.querySelector('.accordion-button').textContent) }); const body = item.querySelector('.accordion-body'); if (isInline(body)) contentText(body, child.props.id); else walkChildren(body, child.props.id); } return; }
        if (c.contains('modal')) { const block = add('Modal', null, parentId, { title: whitespace(element.querySelector('.modal-title').textContent), inline: true, size: 'lg', centered: false }); for (const part of element.querySelectorAll('.modal-body, .modal-footer')) container('Group', part, block.props.id, { element: 'div' }); return; }
        if (c.contains('offcanvas')) { const block = add('Offcanvas', element, parentId, { title: whitespace(element.querySelector('.offcanvas-title').textContent), placement: 'start' }); walkChildren(element.querySelector('.offcanvas-body'), block.props.id); return; }
        if (c.contains('toast')) { const block = add('Toast', element, parentId, { title: whitespace(element.querySelector('.toast-header strong').textContent), subtitle: whitespace(element.querySelector('.toast-header small').textContent), defaultOpen: true }); walkChildren(element.querySelector('.toast-body'), block.props.id); return; }
        if (c.contains('alert')) { const block = add('Alert', element, parentId, { variant: variant(element, 'alert-'), dismissible: c.contains('alert-dismissible') }); const clone = element.cloneNode(true); clone.querySelectorAll('.btn-close').forEach(node => node.remove()); if (isInline(clone)) contentText(clone, block.props.id); else walkChildren(clone, block.props.id); return; }
        if (c.contains('badge')) { add('Badge', element, parentId, { text: whitespace(element.textContent), variant: variant(element, 'bg-'), pill: c.contains('rounded-pill') }); return; }
        if (c.contains('progress')) { const bars = [...element.querySelectorAll(':scope > .progress-bar')]; if (bars.length > 1) { const group = add('ProgressGroup', element, parentId); bars.forEach(bar => progress(bar, group.props.id)); } else if (bars[0]) progress(bars[0], parentId); return; }
        if (c.contains('btn-group') || c.contains('btn-group-vertical')) { container('ButtonGroup', element, parentId, { vertical: c.contains('btn-group-vertical'), size: size(element) }); return; }
        if (c.contains('input-group')) { container('InputGroup', element, parentId); return; }
        if (c.contains('input-group-text')) { add('InputGroupText', element, parentId, { text: inlineMarkup(element), format: 'html' }); return; }
        if (['input','textarea','select'].includes(tag)) { formControl(element, parentId); return; }
        if (c.contains('form-check')) { walkChildren(element, parentId); return; }
        if (c.contains('list-group')) { container('ListGroup', element, parentId); return; }
        if (c.contains('list-group-item')) { container('ListGroupItem', element, parentId, { active: c.contains('active'), disabled: c.contains('disabled'), variant: variant(element,'list-group-item-',null) }); return; }
        if (c.contains('card')) { container('Card', element, parentId); return; }
        for (const [className,type] of [['card-header','CardHeader'],['card-body','CardBody'],['card-footer','CardFooter']]) if (c.contains(className)) { const block = add(type, element, parentId); if (isInline(element) && !element.querySelector('.card-link, .badge')) { const child = contentText(element, block.props.id, /^h[1-6]$/.test(tag) ? tag : 'span'); if (/^h[1-6]$/.test(tag)) child.props.cssClasses = 'mb-0'; } else walkChildren(element, block.props.id); return; }
        for (const [className,type] of [['card-title','CardTitle'],['card-subtitle','CardSubtitle'],['card-text','CardText']]) if (c.contains(className)) { add(type, element, parentId, { text: inlineMarkup(element), format: 'html', ...(type !== 'CardText' ? { element: tag } : {}) }); return; }
        if (c.contains('card-link')) { add('CardLink', element, parentId, { text: whitespace(element.textContent), href: element.getAttribute('href') ?? '#' }); return; }
        if (tag === 'svg') { add('CardImage', null, parentId, { src: '/sandstone-placeholder.svg', alt: 'Image cap', position: 'top', minHeight: '200px', maxHeight: '200px', objectFit: 'cover', cssClasses: safeClasses(element) }); return; }
        if (tag === 'button' || c.contains('btn')) { button(element, parentId); return; }
        const table = { table:'Table', thead:'TableHead', tbody:'TableBody', tfoot:'TableFoot', tr:'TableRow', th:'TableHeader', td:'TableCell' }[tag];
        if (table) { const block = add(table, element, parentId, tag === 'table' ? { hover: c.contains('table-hover'), responsive: false } : tag === 'th' ? {scope: element.getAttribute('scope') || 'col', colSpan: element.colSpan, rowSpan: element.rowSpan} : tag === 'td' ? {colSpan: element.colSpan, rowSpan: element.rowSpan} : {}); if (tag === 'td' || tag === 'th') contentText(element, block.props.id); else walkChildren(element, block.props.id); return; }
        if (tag === 'figure') { container('Figure', element, parentId); return; }
        if (tag === 'blockquote') { container('Blockquote', element, parentId); return; }
        if (tag === 'figcaption') { const block = add('Figcaption', element, parentId); contentText(element, block.props.id); return; }
        if (['h1','h2','h3','h4','h5','h6','p','legend','small','a','span','strong','em','abbr','cite','code'].includes(tag) && isInline(element)) { text(element, parentId); return; }
        if (tag === 'br') { add('Text', null, parentId, { text:'<br>', format:'html', element:'span' }); return; }
        if (tag === 'ul' || tag === 'ol') { container('ContentList', element, parentId, { ordered: tag === 'ol', unstyled: c.contains('list-unstyled') }); return; }
        if (tag === 'li') { container('ContentListItem', element, parentId); return; }
        if (['div','form','fieldset','nav','p'].includes(tag)) { container('Group', element, parentId, { element: ['form','fieldset','nav'].includes(tag) ? tag : 'div' }); return; }
        throw new Error(`Unmapped reference element: ${element.outerHTML.slice(0,150)}`);
    }
    function progress(element,parentId) { add('Progress', element, parentId, { cssClasses: '', value:Number(element.getAttribute('aria-valuenow')), min:0,max:100,label:whitespace(element.textContent),variant:variant(element,'bg-'),striped:element.classList.contains('progress-bar-striped'),animated:element.classList.contains('progress-bar-animated') }); }
    const sections = [...document.querySelectorAll('.bs-docs-section')];
    for (const section of sections) container('Group', section, undefined, { element:'section' });
    for (const {block,target} of pendingLabels) { const id = originalIds.get(target); if (id) block.props.htmlFor=id; }
    for (const {block,target} of pendingTargets) { const id = originalIds.get(target); if (!id) throw new Error(`Missing trigger target ${target}`); block.props.action='show';block.props.targetId=id; }
    return { source:'https://bootswatch.com/sandstone/', sha256:createHash('sha256').update(html).digest('hex'), sections:sections.map(section => section.querySelector('h1').textContent), blocks: importBootstrapGrid(blocks) };
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    const html = await readFile(new URL('./sandstone.html',import.meta.url),'utf8');
    const fixture = convertSandstone(html);
    const output = JSON.stringify(fixture,null,2)+'\n';
    const destination = new URL('./sandstone.json',import.meta.url);
    if (process.argv.includes('--check')) { if (await readFile(destination,'utf8') !== output) throw new Error('Sandstone fixture drift'); }
    else await writeFile(destination,output);
    const svg = new JSDOM(html).window.document.querySelector('.bs-docs-section svg');
    if (!svg) throw new Error('Missing reference placeholder');
    const image = new URL('../public/sandstone-placeholder.svg', import.meta.url);
    if (process.argv.includes('--check')) { if (await readFile(image,'utf8') !== svg.outerHTML + '\n') throw new Error('Reference image drift'); }
    else await writeFile(image, svg.outerHTML + '\n');
    console.log(`Sandstone reference: ${fixture.sections.length} sections, ${fixture.blocks.length} editable components.`);
}
