import type { ReactNode } from 'react';
import { useRef } from 'react';
import { useEditorControlContrast } from '../../appearance/contrast/useEditorControlContrast';

export const EDITOR_CONTAINER_WIDTHS = ['fluid', 'fixed', 'sm', 'md', 'lg', 'xl', 'xxl'] as const;
export type EditorContainerWidth = typeof EDITOR_CONTAINER_WIDTHS[number];
export function editorContainerFluid(width: EditorContainerWidth): boolean | 'sm' | 'md' | 'lg' | 'xl' | 'xxl' {
    if (width === 'fluid') return true;
    return width === 'fixed' ? false : width;
}

export const EDITOR_BACKGROUNDS = ['transparent', 'body', 'primary', 'secondary', 'success', 'info', 'warning', 'danger', 'light', 'dark'] as const;
export const EDITOR_PADDING = [0, 1, 2, 3, 4, 5] as const;
/** Root page/slide fields share labels, spacing and option presentation. */
export function EditorContainerFields({ title, name, width, padding, background, onWidth, onPadding, onBackground }: Readonly<{
    title: string;
    name: ReactNode;
    width: EditorContainerWidth;
    padding: number;
    background: string;
    onWidth: (value: EditorContainerWidth) => void;
    onPadding: (value: number) => void;
    onBackground: (value: typeof EDITOR_BACKGROUNDS[number]) => void;
}>) {
    const contrast=useRef<HTMLDivElement>(null);
    useEditorControlContrast(contrast);
    return <div ref={contrast} className="editor-container-fields">
        {name}
        <label>{title} container<select className="form-select" value={width} onChange={event => {
            const option = EDITOR_CONTAINER_WIDTHS.find(item => item === event.currentTarget.value);
            if (option) onWidth(option);
        }}>{EDITOR_CONTAINER_WIDTHS.map(option => <option key={option} value={option}>{containerWidthLabel(option)}</option>)}</select></label>
        <label>{title} padding<select className="form-select" value={padding} onChange={event => {
            const option = EDITOR_PADDING.find(item => String(item) === event.currentTarget.value);
            if (option !== undefined) onPadding(option);
        }}>{EDITOR_PADDING.map(value => <option key={value} value={value}>{value}</option>)}</select></label>
        <label>{title} background<select className="form-select" value={background} onChange={event => {
            const option = EDITOR_BACKGROUNDS.find(item => item === event.currentTarget.value);
            if (option) onBackground(option);
        }}>{EDITOR_BACKGROUNDS.map(value => <option key={value} value={value}>{value}</option>)}</select></label>
    </div>;
}

function containerWidthLabel(width: EditorContainerWidth): string {
    if (width === 'fluid') return 'Full width';
    return width === 'fixed' ? 'Responsive fixed width' : `Full width below ${width}`;
}
