import { generateCanvasThemes } from './canvas-themes.mjs';
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { createRequire } from "node:module";
import { cp, mkdir, readdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";
const require = createRequire(import.meta.url);
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const output = path.join(root, "dist");
const FILE_CONCURRENCY = 8;
await generateCanvasThemes({ root, check: true });
await rm(output, { recursive: true, force: true });
execFileSync(
    process.execPath,
    [
        require.resolve("typescript/bin/tsc"),
        "-p",
        path.join(root, "tsconfig.json"),
    ],
    { stdio: "inherit" },
);
const extension = (text) =>
    text.replace(
        /((?:from\s*|import\s*\(\s*|import\s*)['"])(\.[^'"]+)(['"])/g,
        (match, prefix, specifier, suffix) =>
            /\.(?:css|js|json)$/.test(specifier)
                ? match
                : `${prefix}${specifier}.js${suffix}`,
    );
async function mapFiles(files, operation) {
    const results = [];
    async function processBatch(offset) {
        const batch = files.slice(offset, offset + FILE_CONCURRENCY);
        if (batch.length === 0) return;
        results.push(...(await Promise.all(batch.map(operation))));
        await processBatch(offset + FILE_CONCURRENCY);
    }
    await processBatch(0);
    return results;
}
async function sourceEntries(directory, prefix = "") {
    const entries = await readdir(directory, { withFileTypes: true });
    const groups = await mapFiles(entries, async (entry) => {
        const file = {
            input: path.join(directory, entry.name),
            relative: path.posix.join(prefix, entry.name),
            directory: entry.isDirectory(),
        };
        return file.directory
            ? [file, ...(await sourceEntries(file.input, file.relative))]
            : [file];
    });
    return groups.flat();
}
const entries = await sourceEntries(path.join(root, "src"));
await mapFiles(entries, async ({ input, relative, directory }) => {
    const destination = path.join(output, relative);
    if (directory) {
        await mkdir(destination, { recursive: true });
    } else {
        await mkdir(path.dirname(destination), { recursive: true });
        if (/\.tsx?$/.test(relative) && !relative.endsWith(".d.ts")) {
            const source = await readFile(input, "utf8");
            const result = ts.transpileModule(source, {
                fileName: input,
                compilerOptions: {
                    target: ts.ScriptTarget.ES2022,
                    module: ts.ModuleKind.ESNext,
                    jsx: ts.JsxEmit.ReactJSX,
                    isolatedModules: true,
                },
            });
            await writeFile(
                destination.replace(/\.tsx?$/, ".js"),
                extension(result.outputText),
            );
            const declaration = destination.replace(/\.tsx?$/, ".d.ts");
            await writeFile(
                declaration,
                extension(await readFile(declaration, "utf8")),
            );
        } else await cp(input, destination);
    }
});
const fingerprintFiles = [
    ...entries
        .filter((entry) => !entry.directory)
        .map(({ input, relative }) => ({
            input,
            relative: path.posix.join("src", relative),
        })),
    ...["package.json", "tsconfig.json", "scripts/build.mjs", "scripts/canvas-themes.mjs", "assets/theme-integrity.json"].map((relative) => ({
        input: path.join(root, relative),
        relative,
    })),
];
const fingerprints = Object.fromEntries(
    await mapFiles(fingerprintFiles, async ({ input, relative }) => [
        relative,
        createHash("sha256").update(await readFile(input)).digest("hex"),
    ]),
);
await writeFile(
    path.join(output, "source-manifest.json"),
    JSON.stringify(fingerprints, null, 2) + "\n",
);
console.log("Built portable ESM and strict declarations.");
