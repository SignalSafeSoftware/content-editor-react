import { ListGroup } from 'react-bootstrap';
import type { ReactNode } from 'react';
import { EditorPanel } from './EditorPanel';

export function EditorIssuesPanel({ count, children }: Readonly<{count: number; children?: ReactNode}>) {
    return <EditorPanel label="Issues" title={`Issues (${count})`} fields={false} className="editor-issues-panel mt-3">
        {children ?? <ListGroup variant="flush" as="ul" className="list-unstyled"><ListGroup.Item as="li"><em className="text-muted">No issues</em></ListGroup.Item></ListGroup>}
    </EditorPanel>;
}
