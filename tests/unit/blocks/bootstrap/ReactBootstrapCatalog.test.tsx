import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, expect, it } from 'vitest';
import { createContentDocument, parseContentDocument } from "../../../../showcase/src/document/contentDocument";
import { BootstrapBlockRenderer } from "../../../../src/blocks/bootstrap/BootstrapBlockRenderer";
import { createBootstrapFamily } from "../../../../src/blocks/bootstrap/bootstrapFamilies";
import { BOOTSTRAP_BLOCK_TYPES, bootstrapBlockGroups, createBootstrapBlock, isBootstrapBlock } from "../../../../src/blocks/bootstrap/bootstrapRegistry";
import { BootstrapProperties } from "../../../../src/editor/inspector/BootstrapProperties";
import { ContentInteractionProvider } from "../../../../src/runtime/ContentInteractionProvider";
afterEach(cleanup);
it('covers every React Bootstrap component documentation family with shared portable blocks', () => {
    const catalog = [
        ['Accordion'], ['Alert'], ['Badge'], ['Breadcrumb'], ['ButtonGroup'], ['Button'], ['Card'],
        ['Carousel'], ['CloseButton'], ['Dropdown'], ['Figure'], ['Image'], ['ListGroup'], ['Modal'],
        ['Navbar'], ['Nav', 'Tabs'], ['Offcanvas'], ['Tooltip', 'Popover'], ['Pagination'],
        ['Placeholder', 'PlaceholderButton'], ['Progress'], ['Spinner'], ['Table'], ['Tabs'], ['Toast'],
    ];
    const available: readonly string[] = BOOTSTRAP_BLOCK_TYPES;
    for (const family of catalog) expect(family.every(type=>available.includes(type))).toBe(true);
    expect(bootstrapBlockGroups.find(group=>group.label==='Content')?.types).toContain('Image');
});
it('renders editable placeholders with native responsive, animation and size classes', () => {
    const placeholder=createBootstrapBlock('Placeholder','placeholder');
    placeholder.props.xs=8;placeholder.props.md=4;placeholder.props.size='lg';placeholder.props.animation='wave';
    const button=createBootstrapBlock('PlaceholderButton','button');button.props.variant='success';
    const {container}=render(<><BootstrapBlockRenderer block={placeholder}/><BootstrapBlockRenderer block={button}/></>);
    expect(container.querySelector('.placeholder-wave .placeholder.col-8.col-md-4.placeholder-lg')).toBeInTheDocument();
    expect(container.querySelector('.btn-success.placeholder')).toHaveAttribute('disabled');
    const document=createContentDocument([placeholder,button]);
    expect(parseContentDocument(JSON.parse(JSON.stringify(document))).data).toEqual(document);
});
it('dismisses an alert through its close part in playback and keeps it editable in authoring', async () => {
    const alert=createBootstrapBlock('Alert','alert');const close=createBootstrapBlock('CloseButton','close','alert');
    const tree=(authoring:boolean)=><ContentInteractionProvider authoring={authoring} blocks={[alert,close]}><BootstrapBlockRenderer block={alert}>Notice<BootstrapBlockRenderer block={close}/></BootstrapBlockRenderer></ContentInteractionProvider>;
    render(tree(false));fireEvent.click(screen.getByRole('button',{name:'Close'}));await waitFor(()=>expect(screen.queryByRole('alert')).not.toBeInTheDocument());
    cleanup();render(tree(true));fireEvent.click(screen.getByRole('button',{name:'Close'}));expect(screen.getByRole('alert')).toHaveTextContent('Notice');
});
it('shares standalone Image properties and supplies editable image/caption parts for figures and ratios', () => {
    const image=createBootstrapBlock('Image','image');image.props.src='/photo.jpg';image.props.alt='Photo';image.props.roundedCircle=true;
    const {container}=render(<BootstrapBlockRenderer block={image}/>);
    expect(container.querySelector('img.img-fluid.rounded-circle')).toHaveAttribute('alt','Photo');
    cleanup();render(<BootstrapProperties block={image} onChange={()=>undefined}/>);
    expect(screen.getByLabelText('Image URL')).toHaveValue('/photo.jpg');
    expect(screen.getByLabelText('Circular image')).toBeChecked();
    for(const type of ['Figure','Ratio'] as const){
        const family=createBootstrapFamily(type,undefined,(id,parentId)=>createBootstrapBlock('Image',id,parentId));
        expect(family.additions.some(block=>block.type==='Image')).toBe(true);
        expect(parseContentDocument(createContentDocument(family.additions.filter(isBootstrapBlock))).success).toBe(true);
    }
});
