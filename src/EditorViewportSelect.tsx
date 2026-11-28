export const EDITOR_VIEWPORT_PRESETS = [
    { width: 375, label: 'xs (<576px)' },
    { width: 576, label: 'sm (576px)' },
    { width: 768, label: 'md (768px)' },
    { width: 992, label: 'lg (992px)' },
    { width: 1200, label: 'xl (1200px)' },
    { width: 1400, label: 'xxl (1400px)' },
] as const;

/** Hosts retain their document values; canvas controls share one presentation. */
export function EditorViewportSelect<Value extends string>({ label, value, options, onChange }: Readonly<{
    label: string;
    value: Value;
    options: readonly Readonly<{ id: Value; label: string; width?: number }>[];
    onChange: (value: Value) => void;
}>) {
    return <select aria-label={label} className="form-select form-select-sm w-auto" value={value} onChange={event => {
            const option = options.find(item => item.id === event.currentTarget.value);
            if (option) onChange(option.id);
        }}>{options.map(option => <option key={option.id} value={option.id}>{option.label}</option>)}</select>;
}
