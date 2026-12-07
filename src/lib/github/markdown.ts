// Xmemos — Official Website
// Copyright (C) 2026 Xmemos Contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

/**
 * Zero-dependency, allowlist-only GitHub Flavored Markdown (GFM) renderer
 * for official release notes.
 *
 * Security model:
 * - Every input character is HTML-escaped BEFORE any Markdown syntax transform.
 * - Links are restricted strictly to `https:` and `http:` protocols.
 * - Supports fenced code blocks, responsive GFM tables, h1-h5 headings,
 *   blockquotes, horizontal rules, ordered/unordered lists, bold, italic,
 *   and inline code with zero raw HTML passthrough.
 */

function escapeHtml(input: string): string {
  return input
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function isSafeHttpUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function renderInline(rawText: string): string {
  const escaped = escapeHtml(rawText);
  const codeTokens: string[] = [];

  // 1. Protect inline `code` spans first so *, _, and links inside code are untouched.
  let out = escaped.replace(/`([^`]+)`/g, (_match, code: string) => {
    const idx = codeTokens.length;
    codeTokens.push(
      `<code class="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-xs text-[#0056d2] break-words">${code}</code>`,
    );
    return `\u0000CODE${idx}\u0000`;
  });

  // 2. Markdown links: [label](https://...)
  out = out.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_match, label: string, url: string) => {
    const decodedUrl = url.replaceAll('&amp;', '&');
    if (!isSafeHttpUrl(decodedUrl)) {
      return label;
    }
    return `<a href="${escapeHtml(decodedUrl)}" target="_blank" rel="noopener noreferrer" class="text-[#0a84ff] underline hover:text-[#0056d2]">${label}</a>`;
  });

  // 3. Bold: **text**
  out = out.replace(/\*\*([^*]+)\*\*/g, '<strong class="font-semibold text-slate-900">$1</strong>');

  // 4. Italic: *text* (non-greedy, avoids stray single asterisks)
  out = out.replace(/(^|[\s(>])\*([^*\n]+)\*(?=[\s.,;:!?)]|$)/g, '$1<em class="italic text-slate-700">$2</em>');

  // 5. Restore protected inline code spans.
  out = out.replace(/\u0000CODE(\d+)\u0000/g, (_match, idxStr: string) => {
    return codeTokens[Number(idxStr)] ?? '';
  });

  return out;
}

function splitTableRow(line: string): string[] {
  const trimmed = line.trim().replace(/^\|/, '').replace(/\|$/, '');
  return trimmed.split('|').map((cell) => cell.trim());
}

function isTableSeparatorRow(line: string): boolean {
  const cells = splitTableRow(line);
  return cells.length > 0 && cells.every((cell) => /^:?-{3,}:?$/.test(cell));
}

function parseTableAlignments(separatorLine: string): readonly string[] {
  return splitTableRow(separatorLine).map((cell) => {
    if (cell.startsWith(':') && cell.endsWith(':')) return 'text-center';
    if (cell.endsWith(':')) return 'text-right';
    return 'text-left';
  });
}

function isHorizontalRule(trimmed: string): boolean {
  return /^(-{3,}|\*{3,}|_{3,})$/.test(trimmed);
}

export function renderSafeReleaseNotes(markdown: string | null | undefined): string {
  if (!markdown || markdown.trim().length === 0) {
    return '<p class="text-sm text-slate-500">No release notes provided for this version.</p>';
  }

  const lines = markdown.replace(/\r\n/g, '\n').split('\n');
  const htmlParts: string[] = [];

  let listType: 'ul' | 'ol' | null = null;
  let inBlockquote = false;
  let inCodeBlock = false;
  let codeLang = '';
  let codeLines: string[] = [];

  const closeList = (): void => {
    if (listType) {
      htmlParts.push(`</${listType}>`);
      listType = null;
    }
  };

  const closeBlockquote = (): void => {
    if (inBlockquote) {
      htmlParts.push('</blockquote>');
      inBlockquote = false;
    }
  };

  const flushCodeBlock = (): void => {
    const langLabel = codeLang
      ? `<div class="border-b border-slate-800 bg-slate-950/60 px-3.5 py-1.5 font-mono text-[11px] text-slate-300">${escapeHtml(codeLang)}</div>`
      : '';
    const escapedCode = escapeHtml(codeLines.join('\n'));
    htmlParts.push(
      `<div class="my-4 overflow-hidden rounded-lg border border-slate-800 bg-slate-900">${langLabel}<pre class="overflow-x-auto p-3.5 font-mono text-xs leading-relaxed text-slate-100"><code>${escapedCode}</code></pre></div>`,
    );
    inCodeBlock = false;
    codeLang = '';
    codeLines = [];
  };

  for (let i = 0; i < lines.length; i += 1) {
    const rawLine = lines[i] ?? '';
    const trimmed = rawLine.trim();

    // 1. Fenced code block open / close (protects `#` comments inside bash/powershell)
    const fenceMatch = /^```([a-zA-Z0-9_-]*)\s*$/.exec(trimmed);
    if (fenceMatch) {
      if (!inCodeBlock) {
        closeList();
        closeBlockquote();
        inCodeBlock = true;
        codeLang = fenceMatch[1] ?? '';
        codeLines = [];
      } else {
        flushCodeBlock();
      }
      continue;
    }

    if (inCodeBlock) {
      codeLines.push(rawLine);
      continue;
    }

    // 2. Empty line resets open list / blockquote
    if (trimmed.length === 0) {
      closeList();
      closeBlockquote();
      continue;
    }

    // 3. Horizontal rule (--- / ***)
    if (isHorizontalRule(trimmed)) {
      closeList();
      closeBlockquote();
      htmlParts.push('<hr class="my-5 border-slate-200" />');
      continue;
    }

    // 4. Responsive GFM Table (header line + | :--- | separator on next line)
    const nextLine = lines[i + 1]?.trim() ?? '';
    if (trimmed.includes('|') && isTableSeparatorRow(nextLine)) {
      closeList();
      closeBlockquote();

      const headers = splitTableRow(trimmed);
      const alignments = parseTableAlignments(nextLine);
      const bodyRows: string[][] = [];

      i += 1; // Consume separator row
      while (i + 1 < lines.length) {
        const candidate = lines[i + 1]?.trim() ?? '';
        if (candidate.length === 0 || !candidate.includes('|')) break;
        bodyRows.push(splitTableRow(candidate));
        i += 1;
      }

      const theadCells = headers
        .map(
          (cell, idx) =>
            `<th class="whitespace-nowrap px-3.5 py-2.5 text-xs font-semibold text-slate-700 ${alignments[idx] ?? 'text-left'}">${renderInline(cell)}</th>`,
        )
        .join('');

      const tbodyRows = bodyRows
        .map((row) => {
          const tds = headers
            .map((_, idx) => {
              const value = row[idx] ?? '';
              return `<td class="px-3.5 py-2.5 text-xs text-slate-600 ${alignments[idx] ?? 'text-left'}">${renderInline(value)}</td>`;
            })
            .join('');
          return `<tr class="border-t border-slate-200/80">${tds}</tr>`;
        })
        .join('');

      htmlParts.push(
        `<div class="my-4 overflow-x-auto rounded-lg border border-slate-200"><table class="table table-sm w-full"><thead><tr class="bg-slate-50">${theadCells}</tr></thead><tbody>${tbodyRows}</tbody></table></div>`,
      );
      continue;
    }

    // 5. Blockquotes (> ...)
    if (trimmed.startsWith('>')) {
      closeList();
      if (!inBlockquote) {
        htmlParts.push(
          '<blockquote class="my-4 space-y-1.5 border-l-2 border-[#0a84ff] bg-slate-50/80 py-2.5 pr-4 pl-4 text-sm leading-relaxed text-slate-700">',
        );
        inBlockquote = true;
      }
      const quoteBody = trimmed.replace(/^>\s?/, '');
      if (quoteBody.length > 0) {
        htmlParts.push(`<p>${renderInline(quoteBody)}</p>`);
      }
      continue;
    }
    closeBlockquote();

    // 6. Headings (# through #####)
    const headingMatch = /^(#{1,5})\s+(.+)$/.exec(trimmed);
    if (headingMatch) {
      closeList();
      const level = headingMatch[1]?.length ?? 3;
      const content = renderInline(headingMatch[2] ?? '');
      if (level <= 2) {
        htmlParts.push(`<h3 class="mt-6 mb-2 text-base font-bold text-slate-900">${content}</h3>`);
      } else if (level === 3) {
        htmlParts.push(`<h4 class="mt-5 mb-1.5 text-sm font-bold text-slate-900">${content}</h4>`);
      } else {
        htmlParts.push(`<h5 class="mt-4 mb-1.5 text-sm font-semibold text-slate-800">${content}</h5>`);
      }
      continue;
    }

    // 7. Unordered list (- or *)
    if (/^[-*]\s+/.test(trimmed)) {
      if (listType !== 'ul') {
        closeList();
        htmlParts.push('<ul class="my-2.5 list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-slate-600">');
        listType = 'ul';
      }
      htmlParts.push(`<li>${renderInline(trimmed.replace(/^[-*]\s+/, ''))}</li>`);
      continue;
    }

    // 8. Ordered list (1. )
    if (/^\d+\.\s+/.test(trimmed)) {
      if (listType !== 'ol') {
        closeList();
        htmlParts.push('<ol class="my-2.5 list-decimal space-y-1.5 pl-5 text-sm leading-relaxed text-slate-600">');
        listType = 'ol';
      }
      htmlParts.push(`<li>${renderInline(trimmed.replace(/^\d+\.\s+/, ''))}</li>`);
      continue;
    }

    // 9. Standard paragraph
    closeList();
    htmlParts.push(`<p class="my-2 text-sm leading-relaxed text-slate-600">${renderInline(trimmed)}</p>`);
  }

  if (inCodeBlock) {
    flushCodeBlock();
  }
  closeList();
  closeBlockquote();

  return htmlParts.join('\n');
}
