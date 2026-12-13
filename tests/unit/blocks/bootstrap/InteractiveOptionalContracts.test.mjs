import React from 'react';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { InteractiveBootstrapBlock } from "../../../../src/blocks/bootstrap/InteractiveBootstrapBlocks";
import { ContentInteractionProvider } from "../../../../src/runtime/ContentInteractionProvider";
import { createBootstrapBlock } from "../../../../src/blocks/bootstrap/bootstrapRegistry";
const observer = globalThis.ResizeObserver;
beforeEach(() => vi.stubGlobal('ResizeObserver', observer));
afterEach(() => { cleanup(); vi.restoreAllMocks(); vi.unstubAllGlobals(); });
function surface(type, props, authoring, shared = {}, children) {
  return React.createElement(ContentInteractionProvider, {authoring, playbackActive: true},
    React.createElement(InteractiveBootstrapBlock, {block: {type, props: {id: 'subject', ...props}}, shared}, children));
}
it.each([true, false])('renders optional interactive presentation in authoring=%s', async authoring => {
  for (const [type, props, child] of [
    ['Modal', {inline: true, title: 'Inline dialog', closeButton: false}, 'Dialog body'],
    ['Modal', {inline: true, title: 'Inline dialog'}, 'Dialog body'],
    ['Dropdown', {text: 'Split options', split: true, size: 'sm'}, 'Menu body'],
    ['Button', {text: 'Small button', size: 'sm'}, undefined],
    ['ButtonGroup', {size: 'sm'}, 'Grouped'],
    ['DropdownItem', {text: 'Item', eventKey: 'choice'}, undefined],
    ['BreadcrumbItem', {text: 'Active breadcrumb', active: true}, undefined],
    ['Toast', {defaultOpen: true, title: 'Notification', subtitle: 'Now', autohide: true, delay: 60000}, 'Message'],
    ['PracticeCheck', {type: 'switch', label: 'Switch'}, undefined],
    ['PracticeCheck', {type: 'radio', label: 'Radio'}, undefined],
    ['PracticeCheck', {type: 'radio', cssClasses: 'btn-check btn btn-primary', label: 'Toggle radio'}, undefined],
    ['FormSelect', {multiple: true, size: 'sm', defaultValue: 'a', options: [{value: 'a', label: 'Alpha'}]}, undefined],
    ['FormSelect', {multiple: true, size: 'sm', options: [{value: '', label: 'Empty'}]}, undefined],
    ['PracticeSelect', {label: 'Multiple choices', multiple: true, size: 'lg', defaultValue: 'a', options: [{value: 'a', label: 'Alpha'}]}, undefined],
    ['PracticeSelect', {label: 'Multiple choices', multiple: true, size: 'sm', options: [{value: '', label: 'Empty'}]}, undefined],
  ]) {
    const view = render(surface(type, props, authoring, {className: 'host-surface'}, child));
    await act(async () => { await Promise.resolve(); });
    expect(view.container.childElementCount).toBeGreaterThan(0);
    if (type === 'Modal') expect(screen.getByText('Dialog body')).toBeVisible();
    if (type === 'Dropdown') {
      const toggle = view.container.querySelector('.dropdown-toggle');
      fireEvent.keyDown(toggle, {key: 'ArrowDown'});
      fireEvent.keyDown(toggle, {key: 'Enter'});
      expect(screen.getByText('Split options')).toBeVisible();
    }
    if (type.endsWith('Select')) expect(view.container.querySelector('select')).toHaveAttribute('multiple');
    if (type === 'PracticeCheck') {
      const input = view.container.querySelector('input');
      fireEvent.click(input);
      expect(input.checked).toBe(true);
    }
    cleanup();
  }
});
it('plays learner media, handles rejected playback and pauses when inactive', async () => {
  const play = vi.spyOn(globalThis.HTMLMediaElement.prototype, 'play').mockRejectedValue(new Error('Gesture required'));
  const pause = vi.spyOn(globalThis.HTMLMediaElement.prototype, 'pause').mockImplementation(() => {});
  const block = {type: 'Video', props: {id: 'movie', src: '/movie.mp4', autoPlay: true}};
  const content = playbackActive => React.createElement(ContentInteractionProvider, {playbackActive}, React.createElement(InteractiveBootstrapBlock, {block, shared: {}}));
  const view = render(content(true));
  await act(async () => { await Promise.resolve(); });
  expect(play).toHaveBeenCalledOnce();
  view.rerender(content(false));
  expect(pause).toHaveBeenCalledOnce();
});
it('resets carousel playback state when the interaction revision changes', async () => {
  const block = createBootstrapBlock('Carousel', 'slides');
  block.props.fade = true;
  const content = resetKey => React.createElement(ContentInteractionProvider, {resetKey}, React.createElement(InteractiveBootstrapBlock, {block, shared: {}}, 'Slides'));
  const view = render(content('one'));
  expect(view.container.querySelector('.carousel-fade')).toBeInTheDocument();
  view.rerender(content('two'));
  expect(screen.getByText('Slides')).toBeInTheDocument();
});
