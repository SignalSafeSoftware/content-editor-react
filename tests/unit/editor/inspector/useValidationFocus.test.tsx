import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { afterEach, expect, it } from 'vitest';
import { useValidationFocus } from "../../../../src/editor/inspector/useValidationFocus";
afterEach(cleanup);
function Example() {
    const [message, setMessage] = useState('');
    const { validationRef, requestValidationFocus } = useValidationFocus();
    return <>
        {message && <p role="alert" ref={validationRef} tabIndex={-1}>{message}</p>}
        <button onClick={() => { setMessage('Correct the fields.'); requestValidationFocus(); }}>Review</button>
        <button onClick={() => setMessage('Saved.')}>Success</button>
    </>;
}
it('focuses newly rendered validation and repeated identical failures', () => {
    render(<Example />);
    const review = screen.getByRole('button', { name: 'Review' });
    fireEvent.click(review);
    expect(screen.getByRole('alert')).toHaveFocus();
    review.focus();
    fireEvent.click(review);
    expect(screen.getByRole('alert')).toHaveFocus();
});
it('leaves focus alone for ordinary status changes', () => {
    render(<Example />);
    const success = screen.getByRole('button', { name: 'Success' });
    success.focus();
    fireEvent.click(success);
    expect(success).toHaveFocus();
});

it('does not move focus to background validation while another dialog is active', () => {
    function DialogExample() {
        const { validationRef, requestValidationFocus } = useValidationFocus();
        return <><p ref={validationRef} tabIndex={-1}>Background error</p><div role="dialog"><button onClick={requestValidationFocus}>Validate</button></div></>;
    }
    render(<DialogExample />);
    const action = screen.getByRole('button', { name: 'Validate' });
    action.focus();
    fireEvent.click(action);
    expect(action).toHaveFocus();
});

it.each(['hidden', 'inert', 'aria-hidden'])('does not focus validation inside %s content', (attribute) => {
    function HiddenExample() {
        const { validationRef, requestValidationFocus } = useValidationFocus();
        return <><div ref={element => { if (attribute === 'inert') element?.setAttribute('inert', ''); }} hidden={attribute === 'hidden'} aria-hidden={attribute === 'aria-hidden' || undefined}><p ref={validationRef} tabIndex={-1}>Hidden error</p></div><button onClick={requestValidationFocus}>Validate</button></>;
    }
    render(<HiddenExample />);
    const action = screen.getByRole('button', {name: 'Validate'});
    action.focus();
    fireEvent.click(action);
    expect(action).toHaveFocus();
});
