import { useId } from "react";
import { Form } from "react-bootstrap";
import {
    bootstrapBlockDefinition,
    bootstrapPropertyValue,
    isBootstrapBlock,
    type BootstrapPropertyDefinition,
    type BootstrapPropertyValue,
} from "../../blocks/bootstrap/bootstrapRegistry";
import { appearanceProperties } from "../../document/appearance/slideAppearance";
import type { ContentBlock } from "../../document/contentModel";
import { componentPropertyAccepted } from '../../document/validation/componentValidation';
import { ActionEditor } from './ActionEditor';
import { LayoutPresets } from './LayoutPresets';
import { LayoutPropertyFields } from './LayoutPropertyFields';
import { PracticeOptionsEditor } from './PracticeOptionsEditor';
import { renderPropertyInput } from './PropertyInput';
import { SpacingEditor } from "./SpacingEditor";
type Action = NonNullable<Extract<ContentBlock, { type: 'Button' }>['props']['action']>;
const DEFAULT_ACTIONS: readonly Action[] = ['none', 'link', 'toggle', 'show', 'hide', 'select-tab'];

function containerFluidValue(value: string): boolean | string {
    if (value === "fluid") return true;
    if (value === "fixed") return false;
    return value;
}

export function BootstrapProperties({
    block,
    onChange,
    onBlocksChange,
    blocks = [],
    acceptsValue = (name, value) => componentPropertyAccepted(block, name, value),
    properties,
    actions = DEFAULT_ACTIONS,
}: Readonly<{
    block: ContentBlock;
    onBlocksChange?: (blocks: readonly ContentBlock[], label: string) => void;
    acceptsValue?: (name: string, value: BootstrapPropertyValue) => boolean;
    properties?: readonly BootstrapPropertyDefinition[];
    actions?: readonly Action[];
    blocks?: readonly ContentBlock[];
    onChange: (patch: Readonly<Record<string, BootstrapPropertyValue>>) => void;
}>) {
    const id = useId();
    const change = (name: string, value: BootstrapPropertyValue) =>
        onChange({ [name]: value });
    const definition = isBootstrapBlock(block)
        ? bootstrapBlockDefinition(block.type)
        : {
              label: block.type,
              properties: [
                  ...appearanceProperties,
              ],
          };
    return (
        <section aria-label={`${definition.label} properties`}>
            <h3 className="h6">{definition.label} properties</h3>
            {onBlocksChange && <LayoutPresets selected={block} blocks={blocks} onChange={onBlocksChange} />}
            {(block.type === "Row" || block.type === "Column") && <LayoutPropertyFields block={block} onChange={(name, value) => { if (acceptsValue(name, value)) change(name, value); }} />}
            {(block.type === "PracticeSelect" || block.type === "FormSelect") ? (
                <PracticeOptionsEditor
                    key={`${block.props.id}-options`}
                    options={(block.props.options ?? []).map(({ disabled, ...option }) => ({ ...option, ...(disabled === undefined ? {} : { disabled }) }))}
                    onChange={(options) => {
                        const selected = options.find((option) => option.value === block.props.defaultValue);
                        onChange({ options, defaultValue: selected?.value ?? "" });
                    }}
                />
            ) : null}
            {block.type === "Button" || block.type === "DropdownItem" ? (
                <ActionEditor
                    key={block.props.id}
                    block={block}
                    actions={actions}
                    blocks={blocks}
                    onChange={onChange}
                />
            ) : null}
            {(properties ?? definition.properties).map((field) => {
                if (
                    (block.type === "Button" ||
                        block.type === "DropdownItem") &&
                    [
                        "action",
                        "targetId",
                        "targetKey",
                        "href",
                        "newWindow",
                    ].includes(field.name)
                )
                    return null;
                if (block.type === "Container" && field.name === "fluid")
                    return (
                        <Form.Group
                            key="fluid"
                            controlId={`${id}-fluid`}
                            className="mb-2"
                        >
                            <Form.Label>Container width</Form.Label>
                            <Form.Select
                                value={
                                    block.props.fluid === true
                                        ? "fluid"
                                        : block.props.fluid || "fixed"
                                }
                                onChange={(event) =>
                                    change(
                                        "fluid",
                                        containerFluidValue(event.currentTarget.value),
                                    )
                                }
                            >
                                <option value="fixed">Fixed</option>
                                <option value="fluid">Full width</option>
                                {["sm", "md", "lg", "xl", "xxl"].map(
                                    (value) => (
                                        <option key={value} value={value}>
                                            Full width below {value}
                                        </option>
                                    ),
                                )}
                            </Form.Select>
                        </Form.Group>
                    );

                if (field.name === "marginTop")
                    return (
                        <SpacingEditor
                            key={`${block.props.id}-spacing`}
                            block={block}
                            onChange={onChange}
                        />
                    );
                if (
                    /^(?:margin|padding)(?:Top|Bottom|Start|End)$/.test(
                        field.name,
                    )
                )
                    return null;
                const value = bootstrapPropertyValue(block, field.name);
                if (field.kind === "richText") return null;
                if (field.kind === "boolean")
                    return (
                        <Form.Check
                            key={field.name}
                            id={`${id}-${field.name}`}
                            className="mb-2"
                            label={field.label}
                            checked={value === true}
                            onChange={(event) =>
                                change(field.name, event.currentTarget.checked)
                            }
                        />
                    );
                return (
                    <Form.Group
                        key={field.name}
                        controlId={`${id}-${field.name}`}
                        className="mb-2"
                    >
                        <Form.Label>{field.label}</Form.Label>
                        {renderPropertyInput({
                            blockId: block.props.id,
                            field: { ...field, kind: field.kind },
                            value,
                            accepts: (candidate) => acceptsValue(field.name, candidate),
                            change: (candidate) => change(field.name, candidate),
                        })}
                    </Form.Group>
                );
            })}
        </section>
    );
}
