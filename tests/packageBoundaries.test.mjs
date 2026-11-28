import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { expect, it } from 'vitest';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
it('keeps content authoring independent of lesson, simulator and host modules', () => {
    const manifest = JSON.parse(readFileSync(path.join(root, 'package.json'), 'utf8'));
    const dependencies = [
        ...Object.keys(manifest.dependencies),
        ...Object.keys(manifest.peerDependencies),
    ];
    expect(dependencies.filter((name) => /@signalsafe\/(?:lesson|simulator)/.test(name))).toEqual([]);
    for (const name of readdirSync(path.join(root, 'src')).filter((name) => /\.tsx?$/.test(name))) {
        const source = readFileSync(path.join(root, 'src', name), 'utf8');
        expect(source, name).not.toMatch(/(?:from|import)\s*['"](?:@signalsafe\/|\.\.\/)/);
        expect(source, name).not.toMatch(/ExportAllDeclaration|export\s+(?:\*|\{[^}]*\})\s+from\s/);
    }
});
