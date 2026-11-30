import { createContext, useContext, useId } from 'react';

export type Path = readonly (string | number)[];
export type NumberRule = { min: number; max: number; fallback: number; integer?: boolean };
function record(value: unknown): value is Record<string, unknown> {
    return typeof value === 'object' && value !== null && !Array.isArray(value);
}
export function atPath(value: unknown, path: Path): unknown {
    return path.reduce<unknown>(
        (node, key) => {
            if (Array.isArray(node) && typeof key === 'number') return node[key];
            if (record(node)) return node[key];
            return undefined;
        },
        value
    );
}
export function replacePath(value: unknown, path: Path, replacement: unknown): unknown {
    const [key, ...rest] = path;
    if (key === undefined) return replacement;
    if (Array.isArray(value) && typeof key === 'number')
        return value.map((item, index) =>
            index === key ? replacePath(item, rest, replacement) : item
        );
    if (record(value)) return { ...value, [key]: replacePath(value[key], rest, replacement) };
    return value;
}
function identity(value: unknown): unknown {
    if (!record(value)) return undefined;
    return value.id ?? (record(value.props) ? value.props.id : undefined);
}
function remapPath(source: unknown, target: unknown, path: Path): Path | null {
    const [key, ...rest] = path;
    if (key === undefined) return [];
    let mapped = key;
    if (typeof key === 'number' && Array.isArray(source) && Array.isArray(target)) {
        const id = identity(source[key]);
        const index = id === undefined ? key : target.findIndex((item) => identity(item) === id);
        if (index < 0 || index >= target.length) return null;
        mapped = index;
    }
    const next = atPath(target, [mapped]);
    if (next === undefined) return null;
    const tail = remapPath(atPath(source, [key]), next, rest);
    return tail ? [mapped, ...tail] : null;
}
/** Invalid numeric text stays in serialized JSON; safe values are used only to render. */
export function projectNumericDraft(value: unknown, resolveRule: (node: Readonly<Record<string, unknown>>, path: Path, key: string) => NumberRule | undefined) {
    const pending: { path: Path; raw: unknown }[] = [];
    function visit(node: unknown, path: Path): unknown {
        if (Array.isArray(node)) return node.map((item, index) => visit(item, [...path, index]));
        if (!record(node)) return node;
        return Object.fromEntries(
            Object.entries(node).map(([key, child]) => {
                const rule = resolveRule(node, path, key);
                if (
                    rule &&
                    (typeof child !== 'number' ||
                        !Number.isFinite(child) ||
                        child < rule.min ||
                        child > rule.max ||
                        (rule.integer && !Number.isInteger(child)))
                ) {
                    pending.push({ path: [...path, key], raw: child });
                    return [key, rule.fallback];
                }
                return [key, visit(child, [...path, key])];
            })
        );
    }
    const projected = visit(value, []);
    return {
        projected,
        preserve(next: unknown) {
            return pending.reduce<unknown>((result, item) => {
                const path = remapPath(value, result, item.path);
                return path ? replacePath(result, path, item.raw) : result;
            }, next);
        },
    };
}
export const AuthoringNumbers = createContext<{
    value: unknown;
    change: (path: Path, value: string | number) => void;
} | null>(null);

export function AuthoringNumberField({
    path,
    label,
    value,
    onChange,
    scale = 1,
    min,
    max,
    step = 1,
    error,
}: Readonly<{
    path: Path;
    label: string;
    value: number;
    onChange: (value: number) => void;
    scale?: number;
    min: number;
    max: number;
    step?: number;
    error?: string;
}>) {
    const context = useContext(AuthoringNumbers);
    const id = useId();
    const raw = context ? atPath(context.value, path) : value * scale;
    let displayed = '';
    if (typeof raw === 'number') displayed = String(raw / scale);
    else if (typeof raw === 'string') displayed = raw;
    const number = Number(displayed);
    const invalid =
        !displayed.trim() ||
        !Number.isFinite(number) ||
        number < min ||
        number > max ||
        (step === 1 && !Number.isInteger(number));
    return (
        <label className="d-block">
            {label}
            <input
                className="form-control"
                type="number"
                min={min}
                max={max}
                step={step}
                value={displayed}
                aria-label={label}
                aria-invalid={invalid || Boolean(error)}
                aria-describedby={invalid || error ? id : undefined}
                onChange={(event) => {
                    const text = event.target.value;
                    const numeric = Number(text);
                    const valid =
                        text.trim() !== '' &&
                        Number.isFinite(numeric) &&
                        numeric >= min &&
                        numeric <= max &&
                        (step !== 1 || Number.isInteger(numeric));
                    if (context)
                        context.change(
                            path,
                            valid ? Math.round(numeric * scale * 1000) / 1000 : text
                        );
                    else if (valid) onChange(numeric);
                }}
            />
            {(invalid || error) && (
                <span id={id} role="alert" className="text-danger small">
                    {error ||
                        `Enter ${step === 1 ? 'a whole number' : 'a number'} from ${min} to ${max}.`}
                </span>
            )}
        </label>
    );
}
