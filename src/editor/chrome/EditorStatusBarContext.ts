import { createContext } from 'react';

/** Undefined preserves the inline status bar for standalone canvas hosts. */
export const EditorStatusBarContext = createContext<HTMLElement | null | undefined>(undefined);
