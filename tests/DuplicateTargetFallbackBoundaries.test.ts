import { expect, it } from 'vitest';
import { duplicateBlocks } from '@signalsafe/content-editor-react/authoringActions';
import { createBootstrapBlock } from '@signalsafe/content-editor-react/bootstrapRegistry';
it('retains unavailable local draft keys and neutralizes every external tab-action reference when copying', () => {
    const tabs = createBootstrapBlock('Tabs', 'tabs');
    tabs.props.defaultActiveKey = 'unfinished-key';
    const button = createBootstrapBlock('Button', 'button');
    button.props.action = 'select-tab';
    button.props.targetId = 'external-tabs';
    button.props.targetKey = 'external-key';
    const source = [tabs, button],
        before = structuredClone(source);
    const copied = duplicateBlocks(
        source,
        new Map([
            ['tabs', 'copied-tabs'],
            ['button', 'copied-button'],
        ]),
        true,
    );
    expect(copied[0]?.props).toMatchObject({
        id: 'copied-tabs',
        defaultActiveKey: 'unfinished-key',
    });
    expect(copied[1]?.props).toMatchObject({
        id: 'copied-button',
        action: 'none',
        targetId: null,
        targetKey: null,
    });
    expect(source).toEqual(before);
});
