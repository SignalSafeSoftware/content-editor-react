import { readFileSync, readdirSync, existsSync } from 'node:fs';
import path from 'node:path';
import ts from 'typescript';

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
        const source = ts.createSourceFile(filename, readFileSync(filename, 'utf8'), ts.ScriptTarget.Latest, true);
        function inspect(node) {
            if (ts.isExportDeclaration(node) && node.moduleSpecifier) violations.push(`${path.relative(root, filename)}: forwarding export`);
            if (ts.isImportDeclaration(node) && ts.isStringLiteral(node.moduleSpecifier)) {
                const clause = node.importClause;
                const runtime = !clause || (clause.phaseModifier !== ts.SyntaxKind.TypeKeyword && (Boolean(clause.name) || !clause.namedBindings || ts.isNamespaceImport(clause.namedBindings) || clause.namedBindings.elements.some(element => !element.isTypeOnly)));
                edges.push(dependency(filename, node.moduleSpecifier.text, runtime));
            }
            if (ts.isCallExpression(node) && node.expression.kind === ts.SyntaxKind.ImportKeyword && node.arguments[0] && ts.isStringLiteral(node.arguments[0])) edges.push(dependency(filename, node.arguments[0].text, true));
            ts.forEachChild(node, inspect);
        }
        inspect(source);
    }
    function runtimeDependencies(entry, visited = new Set()) {
        if (visited.has(entry)) return [];
        visited.add(entry);
        return (sources.get(entry) ?? []).filter(edge => edge.runtime).flatMap(edge => [edge.specifier, ...(edge.resolved ? runtimeDependencies(edge.resolved, visited) : [])]);
    }
    return { files: [...sources.keys()], violations, runtimeDependencies };
}
