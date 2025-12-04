/**
 * Markdown editor component using Monaco Editor
 */

import React, { Suspense, lazy } from 'react';
import './MarkdownEditor.css';

const MonacoEditor = lazy(() =>
  import('@monaco-editor/react').then((mod) => ({ default: mod.Editor }))
);

interface MarkdownEditorProps {
  value: string;
  onChange: (value: string) => void;
  height?: string;
  readOnly?: boolean;
}

export function MarkdownEditor({
  value,
  onChange,
  height = '500px',
  readOnly = false,
}: MarkdownEditorProps) {
  return (
    <Suspense fallback={<div className="editor-loading">Loading editor...</div>}>
      <div className="markdown-editor">
        <MonacoEditor
          height={height}
          language="markdown"
          theme="vs-dark"
          value={value}
          onChange={(val) => onChange(val || '')}
          options={{
            readOnly,
            minimap: { enabled: false },
            lineNumbers: 'on',
            wordWrap: 'on',
            scrollBeyondLastLine: false,
            fontSize: 14,
            fontFamily: "'SF Mono', 'Fira Code', 'Consolas', monospace",
            automaticLayout: true,
            tabSize: 2,
          }}
        />
      </div>
    </Suspense>
  );
}
