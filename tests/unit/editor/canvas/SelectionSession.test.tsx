import { act, cleanup, renderHook } from '@testing-library/react';

import { afterEach, expect, it } from 'vitest';

import { useContentSelection } from "../../../../src/editor/canvas/useContentSelection";

import { useContentRuntime } from "../../../../src/runtime/ContentRuntime";

afterEach(cleanup);

it('keeps selection local and resets the selected and inline identities when the host changes documents', () => {
    const hook=renderHook(({revision})=>useContentSelection(revision),{initialProps:{revision:1}});
    act(()=>{hook.result.current.setSelectedId('one');hook.result.current.setInlineId('one');hook.result.current.toggleBranch('one');});
    expect(hook.result.current.collapsedBlocks.has('one')).toBe(true);
    act(()=>hook.result.current.toggleBranch('one'));expect(hook.result.current.collapsedBlocks.size).toBe(0);
    hook.rerender({revision:2});expect(hook.result.current.selectedId).toBe('');expect(hook.result.current.inlineId).toBe('');
    const runtime=renderHook(()=>useContentRuntime());expect(runtime.result.current.execute({action:'none'})).toBeUndefined();expect(runtime.result.current.update('id',{})).toBeUndefined();
});
