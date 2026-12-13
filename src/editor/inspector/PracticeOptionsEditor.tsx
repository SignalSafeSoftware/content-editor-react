import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { Form } from 'react-bootstrap';
import { useInspectorDraft } from './InspectorDrafts';

type PracticeOption = Readonly<{
    value: string;
    label: string;
    disabled?: boolean;
}>;
type PracticeOptionRow = Readonly<{ key: string; option: PracticeOption }>;

/** Keep client row identities out of saved choices, including incomplete duplicate values. */
function reconcileOptionRows(
    previous: readonly PracticeOptionRow[],
    options: readonly PracticeOption[],
    create: (option: PracticeOption) => PracticeOptionRow,
): PracticeOptionRow[] {
    const available = [...previous];
    const matches = options.map((option) => takeMatchingOptionRow(available, option));
    return options.map((option, index) => {
        let reusable = matches[index];
        const positional = previous[index];
        if (!reusable && positional && available.includes(positional)) {
            reusable = positional;
            available.splice(available.indexOf(positional), 1);
        }
        if (!reusable) return create(option);
        return { key: reusable.key, option };
    });
}

function takeMatchingOptionRow(
    available: PracticeOptionRow[], option: PracticeOption,
): PracticeOptionRow | undefined {
    let index = available.findIndex((row) => row.option === option);
    if (index < 0)
        index = available.findIndex((row) =>
            row.option.value === option.value && row.option.label === option.label &&
            row.option.disabled === option.disabled
        );
    if (index < 0) return undefined;
    return available.splice(index, 1)[0];
}

function sameOptions(left: readonly PracticeOption[], right: readonly PracticeOption[]) {
    return left.length === right.length && left.every((option, index) => {
        const other = right[index];
        return option.label === other.label && option.value === other.value && Boolean(option.disabled) === Boolean(other.disabled);
    });
}

export function PracticeOptionsEditor({
    options,
    onChange,
}: Readonly<{
    options: readonly PracticeOption[];
    onChange: (options: PracticeOption[]) => void;
}>) {
    const id = useId();
    const nextRowId = useRef(options.length);
    const createRow = useCallback((option: PracticeOption): PracticeOptionRow => ({
        key: `${id}-choice-${nextRowId.current++}`,
        option,
    }), [id]);
    const [rows, setRows] = useState(() => options.map((option, index) => ({ key: `${id}-choice-${index}`, option })));
    const accepted = useRef(options);
    useEffect(() => {
        if (!sameOptions(accepted.current, options))
            setRows(previous => reconcileOptionRows(previous, options, createRow));
        accepted.current = options;
    }, [options, createRow]);
    const draft = rows.map((row) => row.option);
    const valid =
        draft.length <= 50 &&
        new Set(draft.map((option) => option.value)).size === draft.length;
    const changeOptions = (next: readonly PracticeOption[]) =>
        setRows((previous) => reconcileOptionRows(previous, next, createRow));
    const apply = () => onChange([...draft]);
    const dirty = !sameOptions(draft, options);
    const field = useInspectorDraft<HTMLFieldSetElement>(dirty, valid, apply);
    return (
        <fieldset ref={field} tabIndex={-1} aria-invalid={!valid || undefined} className="mb-3">
            <legend className="h6">Choices</legend>
            {rows.map(({ option, key }, index) => (
                <div key={key} className="border rounded p-2 mb-2">
                    <Form.Group controlId={`${id}-${index}-label`}>
                        <Form.Label>Choice {index + 1} label</Form.Label>
                        <Form.Control
                            value={option.label}
                            onChange={(event) =>
                                changeOptions(
                                    draft.map((entry, position) =>
                                        position === index
                                            ? {
                                                  ...entry,
                                                  label: event.currentTarget
                                                      .value,
                                              }
                                            : entry,
                                    ),
                                )
                            }
                        />
                    </Form.Group>
                    <Form.Group controlId={`${id}-${index}-value`}>
                        <Form.Label>Choice {index + 1} value</Form.Label>
                        <Form.Control
                            value={option.value}
                            onChange={(event) =>
                                changeOptions(
                                    draft.map((entry, position) =>
                                        position === index
                                            ? {
                                                  ...entry,
                                                  value: event.currentTarget
                                                      .value,
                                              }
                                            : entry,
                                    ),
                                )
                            }
                        />
                    </Form.Group>
                    <Form.Check
                        id={`${id}-${index}-disabled`}
                        label="Disabled"
                        checked={option.disabled ?? false}
                        onChange={(event) =>
                            changeOptions(
                                draft.map((entry, position) =>
                                    position === index
                                        ? {
                                              ...entry,
                                              disabled:
                                                  event.currentTarget.checked,
                                          }
                                        : entry,
                                ),
                            )
                        }
                    />
                    <button
                        type="button"
                        className="btn btn-outline-danger btn-sm"
                        onClick={() =>
                            changeOptions(
                                draft.filter(
                                    (_, position) => position !== index,
                                ),
                            )
                        }
                    >
                        Remove choice {index + 1}
                    </button>
                </div>
            ))}
            <button
                type="button"
                className="btn btn-primary btn-sm me-2"
                disabled={!valid}
                onClick={apply}
            >
                Apply choices
            </button>
            <button
                type="button"
                className="btn btn-outline-primary btn-sm"
                disabled={draft.length >= 50}
                onClick={() =>
                    changeOptions([
                        ...draft,
                        {
                            label: `Choice ${draft.length + 1}`,
                            value: `choice-${draft.length + 1}`,
                            disabled: false,
                        },
                    ])
                }
            >
                Add choice
            </button>
        </fieldset>
    );
}
