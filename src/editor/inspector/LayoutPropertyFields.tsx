import { useId } from 'react';
import { Form } from 'react-bootstrap';
import { bootstrapPropertyValue, type BootstrapPropertyDefinition, type BootstrapPropertyValue } from '../../blocks/bootstrap/bootstrapRegistry';
import { responsiveColumnProperties, responsiveRowProperties } from '../../document/appearance/responsiveLayout';
import type { ContentBlock } from '../../document/contentModel';
const numeric = (name: string, label: string, min: number, max: number): BootstrapPropertyDefinition => ({ name, label, kind: 'number', min, max, step: 1 });
const ROW_FIELDS: readonly BootstrapPropertyDefinition[] = [
    numeric('gap', 'Spacing', 0, 5), numeric('horizontalGap', 'Horizontal gap', 0, 5), numeric('verticalGap', 'Vertical gap', 0, 5),
    { name: 'alignment', label: 'Vertical alignment', kind: 'select', options: ['start', 'center', 'end', 'stretch'].map(value => ({ label: value, value })) },
    { name: "justify", label: "Horizontal distribution", kind: "select", options: ["start", "center", "end", "between", "around", "evenly"].map(value => ({label: value, value})) },
    ...responsiveRowProperties,
];
const COLUMN_FIELDS: readonly BootstrapPropertyDefinition[] = [
    numeric('mobileWidth', 'Mobile width (out of 12)', 1, 12),
    numeric('smallWidth', 'Small width (out of 12)', 1, 12),
    numeric('width', 'Desktop width (out of 12)', 1, 12),
    numeric('mediumWidth', 'Medium width (out of 12)', 1, 12),
    numeric('largeWidth', 'Large width (out of 12)', 1, 12),
    numeric('extraLargeWidth', 'Extra large width (out of 12)', 1, 12),
    numeric('offset', 'Column offset', 0, 11), numeric('order', 'Column order', -1, 12),
    ...responsiveColumnProperties,
];
export function LayoutPropertyFields({ block, onChange }: Readonly<{
    block: Extract<ContentBlock, { type: 'Row' | 'Column' }>;
    onChange: (name: string, value: BootstrapPropertyValue) => void;
}>) {
    const id = useId();
    return (block.type === 'Row' ? ROW_FIELDS : COLUMN_FIELDS).map(field => {
        const value = bootstrapPropertyValue(block, field.name);
        const controlId = `${id}-${field.name}`;
        if (field.kind === 'boolean') return <Form.Check key={field.name} id={controlId} className="mb-2" label={field.label} checked={value === true} onChange={event => onChange(field.name, event.currentTarget.checked)} />;
        return <Form.Group key={field.name} controlId={controlId} className="mb-2">
            <Form.Label>{field.label}</Form.Label>
            {field.kind === 'select' ? <Form.Select value={value === null ? '' : String(value)} onChange={event => onChange(field.name, event.currentTarget.value || null)}>
                <option value="">Default</option>
                {field.options?.map(option => <option key={option.value} value={option.value}>{option.label}</option>)}
            </Form.Select> : <Form.Control type="number" value={typeof value === 'number' ? value : ''} min={field.min} max={field.max} step={field.step} onChange={event => {
                const text = event.currentTarget.value;
                if (!text.trim()) { onChange(field.name, null); return; }
                const number = Number(text);
                // The closed row/column inventories create every numeric field with both bounds.
                const bounds = field as BootstrapPropertyDefinition & Readonly<{ min: number; max: number }>;
                if (Number.isInteger(number) && number >= bounds.min && number <= bounds.max) onChange(field.name, number);
            }} />}
        </Form.Group>;
    });
}
