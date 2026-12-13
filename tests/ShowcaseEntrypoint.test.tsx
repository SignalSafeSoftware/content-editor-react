import { afterEach, expect, it, vi } from 'vitest';

const mounting = vi.hoisted(() => ({ render: vi.fn(), createRoot: vi.fn() }));
vi.mock('react-dom/client', () => ({ createRoot: mounting.createRoot }));
vi.mock('../showcase/App', () => ({ App: () => null }));

afterEach(() => {
    document.body.replaceChildren();
    vi.resetModules();
    vi.clearAllMocks();
});

it('mounts the showcase in the declared page root', async () => {
    const root = document.createElement('main');
    root.id = 'root';
    document.body.append(root);
    mounting.createRoot.mockReturnValue({ render: mounting.render });
    await import('../showcase/main');
    expect(mounting.createRoot).toHaveBeenCalledWith(root);
    expect(mounting.render).toHaveBeenCalledOnce();
    expect(mounting.render.mock.calls[0][0].type).toBe((await import('../showcase/App')).App);
});

it('fails explicitly when the built page loses its root element', async () => {
    await expect(import('../showcase/main')).rejects.toThrow('Missing showcase root.');
    expect(mounting.createRoot).not.toHaveBeenCalled();
});
