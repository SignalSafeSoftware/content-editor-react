import { expect } from '@playwright/test';
import { readReferenceBlocks } from '../../support/reference-fixture.js';
import { appendFixture } from '../support/editor-fixtures.js';
import { selectSiteChoice } from '../support/site-menu.js';
import { test } from '../support/test.js';
const url = 'http://127.0.0.1:4286';
async function preview(page: import('@playwright/test').Page) {
    await page.goto(url);
    await page.getByRole('button', {name: 'Preview', exact: true}).click();
}
test('all official sections and ten local themes are available', async ({page}) => {
    await page.goto(url);
    const sections = page.locator('.page-content > section');
    await expect(sections).toHaveCount(10);
    expect(await sections.locator('.page-header h1, .page-header [role=heading][aria-level="1"]').allTextContents()).toEqual(['Navbars','Buttons','Typography','Tables','Forms','Navs','Indicators','Progress','Containers','Dialogs']);
    await page.getByRole('button', {name:'Layout', exact:true}).click();
    await page.getByRole('menuitem', {name:'Theme', exact:true}).click();
    await expect(page.getByRole('menu', {name:'Layout', exact:true}).getByRole('menu', {name:'Theme', exact:true}).getByRole('menuitemradio')).toHaveCount(10);
    await page.getByRole('button', {name:'Layout', exact:true}).press('Escape');
    for (const name of ['Flatly','Darkly','Litera','Lux','Minty','Slate','Superhero','Cyborg']) {
        await selectSiteChoice(page, name);
        await expect(page.locator('html')).toHaveAttribute('data-bs-theme', 'light');
        await expect(page.locator('html')).toHaveAttribute('data-editor-color-scheme', ['Darkly','Slate','Superhero','Cyborg'].includes(name) ? 'dark' : 'light');
        const link = page.locator('#showcase-theme');
        await expect(link).toHaveAttribute('href', new RegExp(`${name.toLowerCase()}\\.min\\.css$`));
        const href = await link.getAttribute('href');
        if (!href) throw new Error('Missing theme stylesheet');
        expect((await page.request.get(href)).ok()).toBe(true);
    }
    await selectSiteChoice(page, 'Sandstone');
});
test('reference navbar and dropdown remain interactive in Preview', async ({page}) => {
    await page.setViewportSize({width:1200,height:900}); await preview(page);
    const navbar = page.locator('.page-content .navbar').first();
    await navbar.locator('.navbar-toggler').click();
    await expect(navbar.locator('.navbar-collapse')).toHaveClass(/show/);
    const search = navbar.locator('form button');
    await expect(search).toHaveCSS('overflow-wrap', 'normal');
    const dimensions = await search.evaluate(element => {
        const style = getComputedStyle(element);
        return { height: element.getBoundingClientRect().height, singleLineHeight: parseFloat(style.lineHeight) + parseFloat(style.paddingTop) + parseFloat(style.paddingBottom) + parseFloat(style.borderTopWidth) + parseFloat(style.borderBottomWidth) };
    });
    expect(dimensions.height).toBeGreaterThanOrEqual(dimensions.singleLineHeight);
    expect(dimensions.height).toBeLessThanOrEqual(dimensions.singleLineHeight + 2);

    await navbar.locator('.dropdown-toggle').click();
    await expect(navbar.locator('.dropdown-menu')).toBeVisible();
    await navbar.getByText('Another action', {exact:true}).click();
    await expect(navbar.locator('.dropdown-menu')).not.toBeVisible();
});
test('reference tabs switch their original content and form controls retain their states', async ({page}) => {
    await preview(page);
    const body = page.locator('.page-content .accordion-body').first();
    await expect(body.locator('code')).toHaveText('.accordion-body');
    await expect(body.locator('strong')).toHaveText("This is the first item's accordion body.");
    await expect(body).toContainText('within the .accordion-body, though');
    await page.locator('.page-content .nav-tabs').getByRole('tab', {name:'Profile',exact:true}).click();
    await expect(page.locator('.page-content .tab-pane.active')).toContainText('Food truck fixie');
    const email = page.getByPlaceholder('Enter email', {exact:true});
    await email.fill('editor@example.test'); await expect(email).toHaveValue('editor@example.test');
    await expect(page.locator('.page-content input[type=file]')).toHaveCount(1);
    await expect(page.locator('.page-content select[multiple]')).toHaveCount(1);
    await expect(page.locator('.page-content .form-floating input')).toHaveCount(2);
    await expect(page.locator('.page-content .is-valid')).toHaveCount(1);
    await expect(page.locator('.page-content .is-invalid')).toHaveCount(1);
});
test('reference heading remains editable with undo', async ({page}) => {
    await page.goto(url);
    await page.getByRole('heading', {name:'Navbars',exact:true}).click();
    await page.locator('.content-inline-editor [contenteditable=true]').fill('Edited navbars');
    await page.getByRole('button',{name:'Done editing',exact:true}).click();
    await expect(page.getByRole('heading',{name:'Edited navbars',exact:true})).toBeVisible();
    await page.getByRole('button',{name:'Undo',exact:true}).click();
    await expect(page.getByRole('heading',{name:'Navbars',exact:true})).toBeVisible();
});
for (const width of [390,900,1600]) test(`reference content stays inside the ${width}px canvas`, async ({page}) => {
    await page.setViewportSize({width,height:1000}); await preview(page);
    const scroller = page.locator('.preview-scroll');
    const overflow = await scroller.evaluate(el => {
        const right = el.getBoundingClientRect().right;
        return {width: el.clientWidth, scroll: el.scrollWidth, nodes: Array.from(el.querySelectorAll('[data-block-id]')).filter(node => node.getBoundingClientRect().right > right + 1).slice(0,8).map(node => ({classes:node.className, width:node.getBoundingClientRect().width}))};
    });
    expect(overflow.scroll, JSON.stringify(overflow)).toBeLessThanOrEqual(overflow.width + 1);
    const group = page.locator('.page-content .progress').filter({has:page.locator('.progress-bar')});
    expect(await group.count()).toBeGreaterThan(5);
    await expect(page.locator('.page-content .progress .progress')).toHaveCount(0);
});
test('reference wrapper styling appears once and toggle labels stay connected', async ({page}) => {
    await preview(page);
    await expect(page.locator('.page-content .alert .alert')).toHaveCount(0);
    await expect(page.locator('.page-content .breadcrumb .breadcrumb')).toHaveCount(0);
    await expect(page.locator('.page-content ol.breadcrumb')).toHaveCount(3);
    await expect(page.locator('.page-content .card-header .card-header')).toHaveCount(0);
    await expect(page.locator('.page-content .blockquote-footer .blockquote-footer')).toHaveCount(0);
    await expect(page.locator('.page-content .btn-group > input.btn-check + label.btn')).toHaveCount(6);
    await expect(page.getByRole('heading',{name:'Card header',exact:true})).toHaveCount(1);
});
test('reference breakpoints follow the canvas width including its content inset', async ({page}) => {
    await page.setViewportSize({width:1600,height:1000}); await preview(page);
    const surface = page.locator('.preview-surface');
    const column = page.locator('.page-content .lesson-layout-column').filter({has: page.getByRole('heading', {name:'Heading 1', exact:true})}).last();
    for (const width of [991,992]) {
        await surface.evaluate((el,width) => {el.style.width = `${width}px`;},width);
        const ratio = await column.evaluate(el => el.getBoundingClientRect().width / (el.parentElement?.getBoundingClientRect().width || 1));
        if (width < 992) expect(ratio).toBeGreaterThan(.9);
        else expect(ratio).toBeLessThan(.4);
    }
    await page.setViewportSize({width:900,height:1000});
    await surface.evaluate(el => {el.style.width = '1024px';});
    await expect(page.locator('.page-content .navbar').first().locator('.navbar-toggler')).not.toBeVisible();
    await expect(page.locator('.page-content .navbar').first().locator('.navbar-collapse')).toBeVisible();
});
test('editing preserves dropdown buttons and reveals the selected item in the outline', async ({page}) => {
    await page.goto(url);
    const buttons = page.locator('.page-content > section').nth(1);
    const dropdown = buttons.locator('.dropdown').first();
    await expect(dropdown.locator('.dropdown-toggle')).toBeVisible();
    await expect(dropdown.locator('.dropdown-menu')).toBeHidden();
    await dropdown.locator('.dropdown-toggle').click();
    await expect(dropdown.locator('.dropdown-menu')).toBeVisible();
    const menuBounds = await dropdown.locator('.dropdown-menu').boundingBox();
    const toggleBounds = await dropdown.locator('.dropdown-toggle').boundingBox();
    // Bootstrap's native Popper offset leaves a two-pixel menu gap.
    expect(menuBounds?.y).toBeCloseTo((toggleBounds?.y ?? 0) + (toggleBounds?.height ?? 0) + 2, 0);
    const item = dropdown.locator('.dropdown-item').first();
    await item.click();
    const selected = page.locator('.content-outline [data-outline-block][aria-pressed=true]');
    await expect(selected).toHaveCount(1);
    await expect(selected).toHaveAttribute('data-outline-block', (await item.getAttribute('data-block-id')) ?? 'missing-item-id');
    const visible = await selected.evaluate(el => {
        const panel = el.closest('.editor-tree-list');
        if (!panel) throw new Error('Missing outline scroller');
        const row = el.getBoundingClientRect(), bounds = panel.getBoundingClientRect();
        return row.top >= bounds.top - 1 && row.bottom <= bounds.bottom + 1;
    });
    expect(visible).toBe(true);
});

test('editing guides avoid outlining nested layout wrappers', async ({page}) => {
    await page.goto(url);
    const section = page.locator('.page-content > section').first();
    expect(await section.evaluate(el => getComputedStyle(el).outlineStyle)).toBe('none');
    const heading = page.getByRole('heading', {name:'Navbars', exact:true});
    expect(await heading.evaluate(el => ({style:getComputedStyle(el).outlineStyle,offset:getComputedStyle(el).outlineOffset}))).toEqual({style:'dashed',offset:'0px'});
    await page.locator('.content-outline [data-outline-block]').first().click();
    expect(await section.evaluate(el => ({style:getComputedStyle(el).outlineStyle,width:getComputedStyle(el).outlineWidth}))).toEqual({style:'solid',width:'2px'});
});

for (const width of [390, 1600]) test(`form editing guides align with content at ${width}px`, async ({page}) => {
    await page.setViewportSize({width,height:1000});
    await page.goto('http://127.0.0.1:4286');
    const label = page.locator('.page-content label.col-form-label').first();
    const regular = page.locator('.page-content label.form-label').filter({hasText:'Email address'}).first();
    const positions = await label.evaluate(el=>{
        const css=getComputedStyle(el), guide=getComputedStyle(el,'::after'), box=el.getBoundingClientRect();
        const range=document.createRange(); range.selectNodeContents(el);
        const insetGuide = guide.content !== 'none' && guide.content !== 'normal';
        return {guideLeft:box.x+parseFloat(insetGuide ? guide.left : css.outlineOffset),textLeft:range.getBoundingClientRect().x,outline:css.outlineStyle,insetGuide};
    });
    expect(positions.outline).toBe(positions.insetGuide ? 'none' : 'dashed');
    await label.hover();
    expect(await label.evaluate(el=>getComputedStyle(el).outlineStyle)).toBe(positions.outline);
    expect(Math.abs(positions.guideLeft-positions.textLeft)).toBeLessThanOrEqual(1);
    const regularBox = await regular.boundingBox();
    if (!regularBox) throw new Error('Missing regular form label');
    expect(Math.abs(positions.guideLeft-regularBox.x)).toBeLessThanOrEqual(1);
    expect(await page.locator('.page-content input.form-control-plaintext').evaluate(el=>getComputedStyle(el).outlineOffset)).toBe('0px');
    expect(await regular.evaluate(el=>getComputedStyle(el).outlineOffset)).toBe('0px');
});
test('saved legacy accordion fragments retain code semantics through inline editing', async ({page}) => {
    await page.goto(url);
    await expect.poll(() => page.evaluate(() => Object.keys(localStorage).find(key => key.endsWith(':draft:sandstone-reference-v3')))).toBeTruthy();
    const saved = await page.evaluate(() => {
        const key = Object.keys(localStorage).find(key => key.endsWith(':draft:sandstone-reference-v3'));
        if (!key) throw new Error('Missing saved sample');
        const draft = JSON.parse(localStorage.getItem(key) ?? '');
        const blocks = draft.document.pages[0].blocks;
        const accordion = blocks.find((block: {type: string}) => block.type === 'Accordion');
        const item = blocks.find((block: {type: string}) => block.type === 'AccordionItem');
        delete accordion.props.parentId;
        item.props.id = 'sandstone-878'; item.props.parentId = accordion.props.id;
        draft.document.pages[0].blocks = [accordion, item, ...["This is the first item's accordion body.", 'Text within the', '<code>.accordion-body</code>', ', though the transition does limit overflow.'].map((text,index) => ({type:'Text',props:{id:`sandstone-${879+index}`,parentId:item.props.id,element:'span',text,format:'html'}}))];
        draft.selection = {activePageId:draft.document.pages[0].id,selectedId:'sandstone-881'};
        return {key, draft: JSON.stringify(draft)};
    });
    await page.addInitScript(({key,draft}) => localStorage.setItem(key,draft), saved);
    await page.reload();
    const code = page.locator('.page-content .accordion-body code');
    await expect(code).toHaveText('.accordion-body');
    await expect(page.locator('.page-content .accordion-body [data-block-id]')).toHaveCount(1);
    await expect(page.locator('.page-content .accordion-body')).toContainText('Text within the .accordion-body, though');
    await code.click();
    await expect(page.locator('.content-inline-editor [contenteditable=true] code')).toHaveText('.accordion-body');
    await page.getByRole('button',{name:'Done editing',exact:true}).click();
    await expect(code).toHaveText('.accordion-body');
});
test('reference inline semantics remain editable through changes and undo', async ({page}) => {
    await page.goto(url);
    const semantics = [
        ['small.text-body-secondary','small','class','text-body-secondary'],
        ['abbr','abbr','title','attribute'],
        ['figcaption cite','cite','title','Source Title'],
        ['.alert strong','strong',null,null],
        ['.lesson-bootstrap-paragraph em','em',null,null],
        ['a.alert-link','a','href','#'],
    ] as const;
    await expect(page.locator('.page-content small.text-body-secondary').first()).toBeVisible();
    const ids = await page.locator('.page-content').evaluate((node, selectors) => selectors.map(selector => {
        const id = node.querySelector(selector)?.closest('[data-block-id]')?.getAttribute('data-block-id');
        if (!id) throw new Error(`Missing reference component ${selector}`);
        return id;
    }), [...semantics.map(([selector]) => selector), '.navbar']);
    const navbarId = ids.at(-1);
    if (!navbarId) throw new Error('Missing reference navbar');
    const reference = await readReferenceBlocks();
    const navbarFamily = new Set([navbarId]);
    for (const block of reference) if (block.props.parentId && navbarFamily.has(block.props.parentId)) navbarFamily.add(block.props.id);
    const keep = new Set<string>();
    const byId = new Map(reference.map(block => [block.props.id, block]));
    for (const seed of [...ids, ...navbarFamily]) {
        let id: string | undefined = seed;
        while (id && !keep.has(id)) {
            const block = byId.get(id);
            if (!block) throw new Error(`Missing reference ancestor ${id}`);
            keep.add(id);
            id = block.props.parentId;
        }
    }
    await appendFixture(page, reference.filter(block => keep.has(block.props.id)), true);
    for (const [selector, tag, attribute, value] of semantics) {
        const target = page.locator(`.page-content ${selector}`).first();
        const id = await target.evaluate(element => element.closest('[data-block-id]')?.getAttribute('data-block-id'));
        await target.click();
        const editable = page.locator('.content-inline-editor [contenteditable=true]').first();
        await expect(editable.locator(tag)).toHaveCount(1);
        if (attribute && value) await expect(editable.locator(tag)).toHaveAttribute(attribute,value);
        await editable.press('ControlOrMeta+End');
        await editable.press('!');
        await page.getByRole('button',{name:'Done editing',exact:true}).click();
        const restored = page.locator(`.page-content [data-block-id="${id}"] ${tag}`);
        await expect(restored).toHaveCount(1);
        if (attribute && value) await expect(restored).toHaveAttribute(attribute,value);
        await page.getByRole('button',{name:'Undo',exact:true}).click();
        await expect(target).toBeVisible();
    }
    await page.getByRole('button',{name:'Preview',exact:true}).click();
    const navbar = page.locator('.page-content .navbar').first();
    const toggle = navbar.locator('.navbar-toggler');
    if (await toggle.isVisible()) await toggle.click();
    const home = navbar.locator('.nav-link').first();
    await expect(home).toHaveText('Home');
    await expect(home).toHaveAccessibleName('Home (current)');
});
