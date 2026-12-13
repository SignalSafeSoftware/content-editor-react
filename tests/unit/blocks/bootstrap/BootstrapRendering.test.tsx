import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { BootstrapBlockRenderer } from "../../../../src/blocks/bootstrap/BootstrapBlockRenderer";
import { BOOTSTRAP_BLOCK_TYPES, createBootstrapBlock } from "../../../../src/blocks/bootstrap/bootstrapRegistry";
import { headingAppearance, slideAppearance } from "../../../../src/document/appearance/slideAppearance";
import { BootstrapProperties } from "../../../../src/editor/inspector/BootstrapProperties";
import { ContentInteractionProvider } from "../../../../src/runtime/ContentInteractionProvider";

afterEach(()=>{cleanup();vi.restoreAllMocks();vi.unstubAllGlobals();});
it('renders every configured non-table component safely in authoring mode without firing actions', () => {
    const action=vi.fn();
    for(const type of BOOTSTRAP_BLOCK_TYPES.filter((type)=>!type.startsWith('Table'))){
        const block=createBootstrapBlock(type,'example',type==='Column'?'row':undefined);
        const view=render(<ContentInteractionProvider authoring onAction={action}><BootstrapBlockRenderer block={block}/></ContentInteractionProvider>);
        expect(view.container.firstChild,type).not.toBeNull();view.unmount();
    }
    expect(action).not.toHaveBeenCalled();
});
it('preserves Bootstrap border, heading, font and responsive appearance choices', () => {
    for(const border of ['all','none','top','bottom','start','end'] as const)expect(slideAppearance({border})).toContain('border');
    expect(headingAppearance({fontSize:2,fontWeight:'bold',lineHeight:'sm',displayHeading:3})).toContain('display-3');
    expect(slideAppearance({fontWeight:'normal',shadow:'normal',rounded:'circle',borderColor:'primary',borderWidth:2,fontSize:1,textTransform:'uppercase',verticalAlign:'middle',widthValue:'50',heightValue:'100'})).toContain('w-50');
});
it('lets hosts choose container widths and row distribution without altering document identity', () => {
    const change=vi.fn();
    const view=render(<BootstrapProperties block={createBootstrapBlock('Container','container')} onChange={change}/>);
    for(const [value,expected] of [['fixed',false],['fluid',true],['sm','sm']] as const){fireEvent.change(screen.getByRole('combobox',{name:'Container width'}),{target:{value}});expect(change).toHaveBeenLastCalledWith({fluid:expected});}
    view.rerender(<BootstrapProperties block={createBootstrapBlock('Row','row')} onChange={change}/>);
    fireEvent.change(screen.getByRole('combobox',{name:'Horizontal distribution'}),{target:{value:'center'}});expect(change).toHaveBeenLastCalledWith({justify:'center'});
});
it('supports carousel pause, indicators and reduced-motion changes and catches rejected media playback', async () => {
    let changed: (()=>void)|undefined;
    const query={matches:false,addEventListener:(_type:string,listener:()=>void)=>{changed=listener;},removeEventListener:vi.fn()};
    vi.stubGlobal('matchMedia',()=>query);
    const carousel=createBootstrapBlock('Carousel','carousel');carousel.props.interval=500;
    const first=createBootstrapBlock('CarouselItem','first'),second=createBootstrapBlock('CarouselItem','second');
    first.props.eventKey='first';second.props.eventKey='second';
    const play=vi.spyOn(HTMLMediaElement.prototype,'play').mockRejectedValue(new Error('Playback blocked'));
    vi.spyOn(HTMLMediaElement.prototype,'pause').mockImplementation(()=>{});
    const video=createBootstrapBlock('Video','video');video.props.autoPlay=true;video.props.src='/clip.mp4';
    const practice=createBootstrapBlock('PracticeSelect','practice');practice.props.options=[{value:'one',label:'One'}];
    render(<ContentInteractionProvider playbackActive>
        <BootstrapBlockRenderer block={carousel}><BootstrapBlockRenderer block={first}>First</BootstrapBlockRenderer><BootstrapBlockRenderer block={second}>Second</BootstrapBlockRenderer></BootstrapBlockRenderer>
        <BootstrapBlockRenderer block={video}/><BootstrapBlockRenderer block={practice}/>
    </ContentInteractionProvider>);
    fireEvent.click(screen.getByRole('button',{name:'Pause slideshow'}));fireEvent.click(screen.getByRole('button',{name:'Resume slideshow'}));
    fireEvent.click(screen.getByRole('button',{name:'Show slide 2'}));
    act(()=>{query.matches=true;changed?.();});
    await act(async()=>{await Promise.resolve();});expect(play).toHaveBeenCalled();expect(screen.getByRole('option',{name:'One'})).toBeInTheDocument();
});

it('keeps authored pagination informational instead of following its placeholder URL', () => {
    const block=createBootstrapBlock('PaginationItem','page');block.props.text='Page one';
    render(<ul><BootstrapBlockRenderer block={block} /></ul>);
    const action=screen.getByRole('button',{name:'Page one'});
    expect(fireEvent(action,new MouseEvent('click',{bubbles:true,cancelable:true}))).toBe(false);
});
