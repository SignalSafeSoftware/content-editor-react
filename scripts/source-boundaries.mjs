import { readFileSync, readdirSync, existsSync } from 'node:fs';
import path from 'node:path';
import { parseSync, Visitor } from 'oxc-parser';

/** Resolve and inspect every nested module; type-only imports do not enter runtime closures. */
export function inspectSourceBoundaries(root) {
    const sources = new Map();
    const violations = [];
    function visit(directory) {
        for (const entry of readdirSync(directory, { withFileTypes: true })) {
            const filename = path.join(directory, entry.name);
            if (entry.isDirectory()) visit(filename);
            else if (/\.tsx?$/.test(entry.name)) sources.set(filename, []);
        }
    }
    visit(root);
    function dependency(filename, specifier, runtime) {
        const generatedRuntime = ['contracts/semantics.gen.ts', 'contracts/zod.gen.ts'].includes(path.relative(root, filename)) && specifier === '@signalsafe/api-philosophy/runtime';
        if (specifier.startsWith('@signalsafe/') && !generatedRuntime) violations.push(`${path.relative(root, filename)}: host dependency ${specifier}`);
        if (!specifier.startsWith('.')) return { specifier, runtime };
        const base = path.resolve(path.dirname(filename), specifier);
        if (path.relative(root, base).split(path.sep).includes('..')) violations.push(`${path.relative(root, filename)}: source escape ${specifier}`);
        const resolved = [base, base + '.ts', base + '.tsx', base + '.d.ts', path.join(base, 'index.ts')].find(existsSync);
        return { specifier, runtime, resolved };
    }
    for (const [filename, edges] of sources) {
        const source = parseSync(filename, readFileSync(filename, 'utf8'));
        if (source.errors.length) throw new SyntaxError(`Cannot inspect ${path.relative(root, filename)}: ${source.errors[0].message}`);
        const forward = node => {
            if (node.source) violations.push(`${path.relative(root, filename)}: forwarding export`);
        };
        new Visitor({
            ExportAllDeclaration: forward,
            ExportNamedDeclaration: forward,
            ImportDeclaration(node) {
                const runtime = node.importKind !== 'type' && (node.specifiers.length === 0 || node.specifiers.some(specifier => specifier.type !== 'ImportSpecifier' || specifier.importKind !== 'type'));
                edges.push(dependency(filename, node.source.value, runtime));
            },
            ImportExpression(node) {
                if (node.source.type === 'Literal' && typeof node.source.value === 'string') edges.push(dependency(filename, node.source.value, true));
            },
        }).visit(source.program);
    }
    function runtimeDependencies(entry, visited = new Set()) {
        if (visited.has(entry)) return [];
        visited.add(entry);
        return (sources.get(entry) ?? []).filter(edge => edge.runtime).flatMap(edge => [edge.specifier, ...(edge.resolved ? runtimeDependencies(edge.resolved, visited) : [])]);
    }
    return { files: [...sources.keys()], violations, runtimeDependencies };
}
