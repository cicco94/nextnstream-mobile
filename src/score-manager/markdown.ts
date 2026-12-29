/**
 * Minimal markdown of the agent's answers: **bold**, *italic*, `code`, bullet and numbered lists, paragraphs.
 * Same rules as the web chat, but the result is data (rendered with <Text>) instead of HTML.
 */
export interface Span {
  text: string;
  style?: 'bold' | 'italic' | 'code';
}
export type Block = { type: 'paragraph'; spans: Span[] } | { type: 'item'; marker: string; spans: Span[] };

export function parseMarkdown(text: string): Block[] {
  const blocks: Block[] = [];
  let paragraph: string[] = [];
  let number = 0;

  const flush = () => {
    if (paragraph.length) blocks.push({ type: 'paragraph', spans: parseInline(paragraph.join('\n')) });
    paragraph = [];
  };

  for (const line of text.replace(/\r\n?/g, '\n').split('\n')) {
    const bullet = /^\s*[-*+]\s+(.*)$/.exec(line);
    const numbered = /^\s*\d+[.)]\s+(.*)$/.exec(line);
    if (bullet || numbered) {
      flush();
      number = numbered ? number + 1 : 0;
      blocks.push({ type: 'item', marker: numbered ? `${number}.` : '•', spans: parseInline((bullet ?? numbered)![1]) });
    } else {
      number = 0;
      if (line.trim()) paragraph.push(line);
      else flush();
    }
  }
  flush();
  return blocks;
}

const INLINE =
  /`([^`]+)`|\*\*(?=\S)(.+?)(?<=\S)\*\*|__(?=\S)(.+?)(?<=\S)__|(?<![*\w])\*(?=\S)(.+?)(?<=\S)\*(?![*\w])|(?<![_\w])_(?=\S)(.+?)(?<=\S)_(?![_\w])/g;

function parseInline(text: string): Span[] {
  const spans: Span[] = [];
  let end = 0;
  for (const match of text.matchAll(INLINE)) {
    if (match.index > end) spans.push({ text: text.slice(end, match.index) });
    const [all, code, bold1, bold2, italic1, italic2] = match;
    if (code !== undefined) spans.push({ text: code, style: 'code' });
    else if (bold1 ?? bold2) spans.push({ text: (bold1 ?? bold2)!, style: 'bold' });
    else spans.push({ text: (italic1 ?? italic2)!, style: 'italic' });
    end = match.index + all.length;
  }
  if (end < text.length) spans.push({ text: text.slice(end) });
  return spans;
}
