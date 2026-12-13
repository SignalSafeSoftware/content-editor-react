import { useId, useRef, useState } from 'react';
import { Button } from 'react-bootstrap';
import { useEditorControlContrast } from '../../appearance/contrast/useEditorControlContrast';
import { EditorTabs } from '../chrome/EditorTabs';
import { ComponentPickerIcon } from './ComponentPickerIcon';
import { componentPickerFamilies } from './componentPickerFamilies';

export function ComponentPicker<Type extends string>({ groups, label, canInsert, full, onInsert }: Readonly<{
    groups: readonly Readonly<{ label: string; types: readonly Type[] }>[];
    label: (type: Type) => string;
    canInsert: (type: Type) => boolean;
    full: boolean | ((type: Type) => boolean);
    onInsert: (type: Type) => void;
}>) {
    const contrast=useRef<HTMLDivElement>(null);
    useEditorControlContrast(contrast);
    const id = useId();
    const available = groups.filter(group => group.types.length > 0);
    const [requested, setRequested] = useState(available[0]?.label ?? '');
    const active = available.some(group => group.label === requested) ? requested : available[0]?.label ?? '';
    const panelId = (name: string) => `${id}-panel-${encodeURIComponent(name)}`;
    return <div ref={contrast} className="component-picker">
        <EditorTabs id={id} label="Component categories" items={available.map(group => group.label)} value={active} onChange={setRequested} panelId={panelId} />
        {available.map((group, index) => <section key={group.label} role="tabpanel" id={panelId(group.label)} aria-labelledby={`${id}-${index}`} hidden={active !== group.label} className="component-picker-panel" tabIndex={0}>
            {componentPickerFamilies(group.types, label).map((family, familyIndex) => <section key={family.id} className={`component-picker-family${family.types.length > 2 ? ' component-picker-family-wide' : ''}`} aria-labelledby={`${panelId(group.label)}-family-${familyIndex}`}>
                <h3 id={`${panelId(group.label)}-family-${familyIndex}`} className="component-picker-heading">{family.label}</h3>
                <div className="component-picker-grid">
                    {family.types.map(type => {
                        const allowed = canInsert(type);
                        const atLimit = typeof full === 'function' ? full(type) : full;
                        return <Button key={type} type="button" variant="outline-secondary" className="component-picker-item"
                            disabled={!allowed || atLimit}
                            title={insertionTitle(atLimit, allowed, label(type))}
                            onClick={() => onInsert(type)}><ComponentPickerIcon type={type} /><span>{label(type)}</span></Button>;
                    })}
                </div>
            </section>)}
        </section>)}
    </div>;
}

function insertionTitle(atLimit: boolean, allowed: boolean, label: string): string {
    if (atLimit) return 'Component limit reached';
    return allowed ? `Add ${label}` : 'Select an owning component in the outline first';
}
