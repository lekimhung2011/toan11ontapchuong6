import React, { useMemo } from 'react';
import katex from 'katex';

/**
 * Normalize TeX before rendering with KaTeX so \lim_{...} always puts subscript below lim.
 */
export function normalizeTex(tex: string): string {
  return tex.replace(/\\lim(?!\\limits)\s*_/g, '\\lim\\limits_');
}

interface MathProps {
  tex: string;
  display?: boolean;
  className?: string;
}

export const MathFormula: React.FC<MathProps> = ({ tex, display = false, className = '' }) => {
  const { html, error } = useMemo(() => {
    const cleaned = normalizeTex(tex.trim());
    if (!cleaned) return { html: '', error: false };
    try {
      const rendered = katex.renderToString(cleaned, {
        displayMode: display,
        throwOnError: true,
        strict: false,
      });
      return { html: rendered, error: false };
    } catch {
      try {
        const fallback = katex.renderToString(cleaned, {
          displayMode: display,
          throwOnError: false,
          strict: false,
        });
        return { html: fallback, error: false };
      } catch {
        return { html: cleaned, error: true };
      }
    }
  }, [tex, display]);

  if (error) {
    return (
      <span className="text-red-500 dark:text-red-400 font-mono text-sm">
        {tex}
      </span>
    );
  }

  if (display) {
    return (
      <div
        className={`w-full overflow-x-auto py-1.5 ${className}`}
        dangerouslySetInnerHTML={{ __html: html }}
      />
    );
  }

  // CRITICAL: Inline math must stay a plain inline span — no overflow, no inline-block, no align-middle.
  return (
    <span
      style={{ display: 'inline' }}
      className={className}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
};

interface Segment {
  type: 'text' | 'inline-math' | 'block-math';
  content: string;
}

function tokenizeInline(line: string): Segment[] {
  const segments: Segment[] = [];
  let i = 0;
  let buf = '';

  const flushText = () => {
    if (buf) {
      segments.push({ type: 'text', content: buf });
      buf = '';
    }
  };

  while (i < line.length) {
    // Escaped dollar \$
    if (line[i] === '\\' && line[i + 1] === '$') {
      buf += '$';
      i += 2;
      continue;
    }

    // Block math $$...$$
    if (line[i] === '$' && line[i + 1] === '$') {
      const end = findClosingDelimiter(line, i + 2, '$$');
      if (end !== -1) {
        flushText();
        segments.push({ type: 'block-math', content: line.slice(i + 2, end) });
        i = end + 2;
        continue;
      }
    }

    // Inline math $...$
    if (line[i] === '$') {
      const end = findClosingDelimiter(line, i + 1, '$');
      if (end !== -1) {
        flushText();
        segments.push({ type: 'inline-math', content: line.slice(i + 1, end) });
        i = end + 1;
        continue;
      }
    }

    buf += line[i];
    i += 1;
  }

  flushText();
  return segments;
}

function findClosingDelimiter(str: string, start: number, delim: string): number {
  let i = start;
  while (i < str.length) {
    if (str[i] === '\\' && str[i + 1] === '$') {
      i += 2;
      continue;
    }
    if (delim === '$$' && str[i] === '$' && str[i + 1] === '$') {
      return i;
    }
    if (delim === '$' && str[i] === '$') {
      return i;
    }
    i += 1;
  }
  return -1;
}

function parseRichTextWithBlocks(text: string): Array<
  | { type: 'paragraph'; content: string }
  | { type: 'block-math'; content: string }
  | { type: 'table'; headers: string[]; rows: string[][] }
> {
  const blocks: Array<
    | { type: 'paragraph'; content: string }
    | { type: 'block-math'; content: string }
    | { type: 'table'; headers: string[]; rows: string[][] }
  > = [];

  // First extract multi-line $$...$$ blocks cleanly
  const normalized = text.replace(/\r\n/g, '\n');
  let i = 0;
  let chunk = '';

  const processTextChunk = (rawChunk: string) => {
    const lines = rawChunk.split('\n');
    let lineIdx = 0;
    while (lineIdx < lines.length) {
      const trimmed = lines[lineIdx].trim();
      if (trimmed.startsWith('|')) {
        const tableLines: string[] = [];
        while (lineIdx < lines.length && lines[lineIdx].trim().startsWith('|')) {
          tableLines.push(lines[lineIdx].trim());
          lineIdx += 1;
        }
        const parsedRows = tableLines
          .map((row) =>
            row
              .replace(/^\|/, '')
              .replace(/\|$/, '')
              .split('|')
              .map((cell) => cell.trim())
          )
          .filter((cells) => !cells.every((c) => /^:?-+:?$/.test(c)));
        if (parsedRows.length > 0) {
          blocks.push({
            type: 'table',
            headers: parsedRows[0],
            rows: parsedRows.slice(1),
          });
        }
        continue;
      }

      if (trimmed.length > 0) {
        blocks.push({ type: 'paragraph', content: lines[lineIdx] });
      }
      lineIdx += 1;
    }
  };

  while (i < normalized.length) {
    if (normalized[i] === '\\' && normalized[i + 1] === '$') {
      chunk += '\\$';
      i += 2;
      continue;
    }
    if (normalized[i] === '$' && normalized[i + 1] === '$') {
      const end = findClosingDelimiter(normalized, i + 2, '$$');
      if (end !== -1) {
        if (chunk.trim()) {
          processTextChunk(chunk);
        }
        chunk = '';
        blocks.push({
          type: 'block-math',
          content: normalized.slice(i + 2, end),
        });
        i = end + 2;
        continue;
      }
    }
    chunk += normalized[i];
    i += 1;
  }

  if (chunk.trim()) {
    processTextChunk(chunk);
  }

  return blocks;
}

function renderInlineSegments(text: string, keyPrefix: string): React.ReactNode {
  const segments = tokenizeInline(text);
  return segments.map((seg, idx) => {
    const key = `${keyPrefix}-${idx}`;
    if (seg.type === 'inline-math') {
      return <MathFormula key={key} tex={seg.content} display={false} />;
    }
    if (seg.type === 'block-math') {
      return <MathFormula key={key} tex={seg.content} display={true} />;
    }
    return <React.Fragment key={key}>{seg.content}</React.Fragment>;
  });
}

interface RichTextProps {
  text: string;
  className?: string;
  inline?: boolean;
}

export const RichText: React.FC<RichTextProps> = ({ text, className = '', inline = false }) => {
  const blocks = useMemo(() => (inline ? [] : parseRichTextWithBlocks(text)), [text, inline]);

  if (inline) {
    return (
      <span
        className={`wrap-anywhere ${className}`}
        style={{ lineHeight: '1.78', paddingBlock: '1px' }}
      >
        {renderInlineSegments(text, 'inline')}
      </span>
    );
  }

  return (
    <div className={`math-prose wrap-anywhere ${className}`}>
      {blocks.map((block, idx) => {
        if (block.type === 'block-math') {
          return <MathFormula key={`b-${idx}`} tex={block.content} display={true} />;
        }
        if (block.type === 'table') {
          return (
            <div key={`t-${idx}`} className="my-2 w-full overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-700">
              <table className="w-full border-collapse text-left text-sm">
                <thead className="bg-slate-100 dark:bg-slate-800/80">
                  <tr>
                    {block.headers.map((header, cIdx) => (
                      <th
                        key={`th-${cIdx}`}
                        className="border-b border-slate-200 dark:border-slate-700 px-3 py-2 font-semibold text-slate-800 dark:text-slate-100 whitespace-nowrap"
                      >
                        {renderInlineSegments(header, `th-${idx}-${cIdx}`)}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {block.rows.map((row, rIdx) => (
                    <tr
                      key={`tr-${rIdx}`}
                      className="border-b last:border-b-0 border-slate-200/80 dark:border-slate-800 odd:bg-white even:bg-slate-50/60 dark:odd:bg-slate-900 dark:even:bg-slate-900/60"
                    >
                      {row.map((cell, cIdx) => (
                        <td
                          key={`td-${cIdx}`}
                          className="px-3 py-2 text-slate-700 dark:text-slate-200 align-top"
                        >
                          {renderInlineSegments(cell, `td-${idx}-${rIdx}-${cIdx}`)}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          );
        }
        return (
          <p key={`p-${idx}`} className="py-0.5">
            {renderInlineSegments(block.content, `p-${idx}`)}
          </p>
        );
      })}
    </div>
  );
};
