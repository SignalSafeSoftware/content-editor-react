// @vitest-environment node
import { ESLint } from 'eslint';
import { expect, it } from 'vitest';
import configuration from '../../eslint.config.mjs';

const eslint = new ESLint({ overrideConfigFile: true, overrideConfig: configuration });

it('rejects forwarding exports at the authored TypeScript boundary', async () => {
    const [result] = await eslint.lintText("export { value } from './owner';", { filePath: 'src/lint-policy-fixture.ts' });
    expect(result.messages.map(message => message.ruleId)).toContain('no-restricted-syntax');
});

it('enforces accessible authored JSX while allowing Node build globals', async () => {
    const [invalid] = await eslint.lintText('export const picture = <img src="photo.png" />;', { filePath: 'src/lint-policy-fixture.tsx' });
    expect(invalid.messages.map(message => message.ruleId)).toContain('jsx-a11y/alt-text');
    const [tool] = await eslint.lintText('console.log(process.cwd());', { filePath: 'scripts/lint-policy-fixture.mjs' });
    expect(tool.messages).toEqual([]);
});

it('keeps generated contracts and retained vendor assets under their existing owners', async () => {
    expect(await eslint.isPathIgnored('src/contracts/types.gen.ts')).toBe(true);
    expect(await eslint.isPathIgnored('assets/public/jsoneditor/jsoneditor.min.js')).toBe(true);
    expect(await eslint.isPathIgnored('src/editor/chrome/EditorTabs.tsx')).toBe(false);
});
