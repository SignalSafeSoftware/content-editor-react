import { fireEvent, screen, within } from '@testing-library/react';
/** Navigate the category tabs before querying the visible component action. */
export function pickerButton(name: string): HTMLElement {
    const dialog = screen.getByRole('dialog', { name: 'Add element' });
    const item = within(dialog).getByRole('button', { name, exact: true, hidden: true });
    const tabId = item.closest('[role="tabpanel"]')?.getAttribute('aria-labelledby');
    const tab = tabId ? document.getElementById(tabId) : null;
    if (!tab) throw new Error(`Missing picker category for ${name}`);
    fireEvent.click(tab);
    return within(dialog).getByRole('button', { name, exact: true });
}
