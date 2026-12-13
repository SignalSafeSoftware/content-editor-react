import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { JSDOM } from 'jsdom';
import { expect, it } from 'vitest';
import { convertSandstone } from "../../../showcase/reference/convert.mjs";
import { BootstrapInlineText } from "../../../src/rich-text/BootstrapInlineText";

const source = readFileSync(path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../showcase/reference/sandstone.html"), 'utf8');
const normalized = text => text.replace(/\s+/g, ' ').trim();
it('preserves every reference prose emphasis, code, abbreviation, citation and small-text element', () => {
    const reference = new JSDOM(source).window.document;
    const blocks = convertSandstone(source).blocks;
    const markup = blocks.filter(block => typeof block.props.text === 'string').map(block => renderToStaticMarkup(createElement(block.props.element === 'small' ? 'small' : 'div', {className:block.props.cssClasses}, createElement(BootstrapInlineText, {text:block.props.text,format:block.props.format ?? 'plain'})))).join('');
    const rendered = new JSDOM(markup).window.document;
    const elements = reference.querySelectorAll('.bs-docs-section strong, .bs-docs-section em, .bs-docs-section small, .bs-docs-section abbr, .bs-docs-section cite, .bs-docs-section code, .bs-docs-section a.alert-link');
    expect(elements.length).toBeGreaterThan(30);
    for (const element of elements) {
        if (element.closest('.toast-header')) continue; // Toast owns its native strong title and small timestamp.
        const matches = [...rendered.querySelectorAll(element.localName)].filter(node => normalized(node.textContent) === normalized(element.textContent));
        expect(matches.some(node => ['title','href'].every(attribute => !element.hasAttribute(attribute) || node.getAttribute(attribute) === element.getAttribute(attribute)) && [...element.classList].every(name => node.classList.contains(name))), element.outerHTML).toBe(true);
    }
    const toast = blocks.find(block => block.type === 'Toast');
    expect(toast.props).toMatchObject({title:'Bootstrap',subtitle:'11 mins ago'});
});
it('keeps a mixed inline run in one editable text component while preserving component siblings', () => {
    const blocks = convertSandstone('<section class="bs-docs-section"><h1>Sample</h1><div><strong>Bold</strong> text <code>code</code>, <abbr title="attribute">attr</abbr> and <a href="#">link</a>.<span class="badge bg-primary">Badge</span><p>Next paragraph.</p></div></section>').blocks;
    const prose = blocks.find(block => block.type === 'Text' && block.props.text.includes('<strong>'));
    expect(prose.props).toMatchObject({format:'html',text:'<strong>Bold</strong> text <code>code</code>, <abbr title="attribute">attr</abbr> and <a href="#">link</a>.'});
    expect(blocks.filter(block => block.props.parentId === prose.props.parentId).map(block => block.type)).toEqual(['Text','Badge','Text']);
});
it('keeps visually-hidden navigation text accessible without displaying it', () => {
    const links = convertSandstone(source).blocks.filter(block => block.type === 'NavLink' && block.props.active);
    expect(links.slice(0,4).map(block => [block.props.text,block.props.ariaLabel])).toEqual(Array.from({length:4},()=>['Home','Home (current)']));
});
it('has no reference prose split into multiple sibling span components', () => {
    const counts = new Map();
    for (const block of convertSandstone(source).blocks) {
        if (block.type === 'Text' && block.props.element === 'span') counts.set(block.props.parentId, (counts.get(block.props.parentId) ?? 0) + 1);
    }
    expect([...counts.entries()].filter(([, count]) => count > 1)).toEqual([]);
});
it('keeps each reference prose paragraph, heading, caption and accordion body in one editable field', () => {
    const reference = new JSDOM(source).window.document;
    const blocks = convertSandstone(source).blocks;
    const proseDocument = new JSDOM('').window.document;
    const fields = new Set(blocks.flatMap(block => ['text','title','subtitle','label'].flatMap(key => {
        const value = block.props[key];
        if (typeof value !== 'string') return [];
        proseDocument.body.innerHTML = value;
        return [normalized(proseDocument.body.textContent)];
    })));
    const units = [...reference.querySelectorAll('.bs-docs-section p, .bs-docs-section h1, .bs-docs-section h2, .bs-docs-section h3, .bs-docs-section h4, .bs-docs-section h5, .bs-docs-section h6, .bs-docs-section figcaption, .bs-docs-section .accordion-body')].filter(element => !element.querySelector('button,input,select,textarea,.btn,.badge,.dropdown'));
    expect(units.length).toBeGreaterThan(80);
    for (const unit of units) expect(fields.has(normalized(unit.textContent)), unit.outerHTML).toBe(true);
});
