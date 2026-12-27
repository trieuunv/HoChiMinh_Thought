/**
 * Chuyển đổi 1 file Markdown tổng hợp (public/lithuyet.md) thành cấu trúc chapters
 * để ứng dụng hiển thị động, không hardcode nội dung trong code React.
 */

function slugify(str) {
  return str
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function parseMetaComment(line) {
  const match = line.match(/^<!--\s*(.+?)\s*-->$/);
  if (!match) return null;
  const meta = {};
  match[1].split('|').forEach((part) => {
    const colonIdx = part.indexOf(':');
    if (colonIdx !== -1) {
      const key = part.slice(0, colonIdx).trim();
      const val = part.slice(colonIdx + 1).trim();
      meta[key] = val;
    }
  });
  return meta;
}

function parseBlocks(lines) {
  const blocks = [];
  let i = 0;

  while (i < lines.length) {
    const raw = lines[i];
    const trimmed = raw.trim();

    if (!trimmed || trimmed === '---') {
      i += 1;
      continue;
    }

    // Tiểu mục ###
    if (trimmed.startsWith('### ')) {
      blocks.push({
        type: 'heading',
        text: trimmed.slice(4).trim(),
      });
      i += 1;
      continue;
    }

    // Blockquote hoặc Callout (> [!NOTE] ...)
    if (trimmed.startsWith('>')) {
      const quoteLines = [];
      while (i < lines.length && lines[i].trim().startsWith('>')) {
        quoteLines.push(lines[i].trim().replace(/^>\s?/, ''));
        i += 1;
      }

      const firstLine = quoteLines[0] || '';
      const calloutMatch = firstLine.match(/^\[!(NOTE|TIP|IMPORTANT|WARNING)\]\s*(.*)$/i);

      if (calloutMatch) {
        const title = calloutMatch[2].trim() || 'Ghi nhớ trọng tâm';
        const body = quoteLines.slice(1).join('\n').trim();
        blocks.push({
          type: 'callout',
          title,
          text: body,
        });
      } else {
        let source = '';
        const contentLines = [...quoteLines];
        const lastLine = contentLines[contentLines.length - 1] || '';
        if (lastLine.startsWith('— ') || lastLine.startsWith('- ')) {
          source = lastLine.replace(/^[—-]\s*/, '').trim();
          contentLines.pop();
        }
        blocks.push({
          type: 'quote',
          text: contentLines.join('\n').trim(),
          source,
        });
      }
      continue;
    }

    // Danh sách không thứ tự (- hoặc *)
    if (/^\s*[-*]\s+/.test(raw)) {
      const items = [];
      while (i < lines.length) {
        const cur = lines[i];
        const ulMatch = cur.match(/^(\s*)[-*]\s+(.*)$/);
        if (ulMatch) {
          const indent = ulMatch[1].length;
          items.push({
            text: ulMatch[2].trim(),
            level: indent >= 2 ? 1 : 0,
          });
          i += 1;
        } else if (cur.trim() === '') {
          // Cho phép dừng danh sách khi gặp dòng trống
          break;
        } else {
          break;
        }
      }
      blocks.push({
        type: 'list',
        ordered: false,
        items,
      });
      continue;
    }

    // Danh sách có thứ tự (1. 2. ...)
    if (/^\s*\d+\.\s+/.test(raw)) {
      const items = [];
      while (i < lines.length) {
        const cur = lines[i];
        const olMatch = cur.match(/^(\s*)\d+\.\s+(.*)$/);
        if (olMatch) {
          const indent = olMatch[1].length;
          items.push({
            text: olMatch[2].trim(),
            level: indent >= 2 ? 1 : 0,
          });
          i += 1;
        } else {
          break;
        }
      }
      blocks.push({
        type: 'list',
        ordered: true,
        items,
      });
      continue;
    }

    // Đoạn văn bản thường (gộp các dòng liền nhau)
    const paraLines = [];
    while (
      i < lines.length &&
      lines[i].trim() !== '' &&
      !lines[i].trim().startsWith('#') &&
      !lines[i].trim().startsWith('>') &&
      lines[i].trim() !== '---' &&
      !/^\s*[-*]\s+/.test(lines[i]) &&
      !/^\s*\d+\.\s+/.test(lines[i])
    ) {
      paraLines.push(lines[i].trim());
      i += 1;
    }

    if (paraLines.length > 0) {
      blocks.push({
        type: 'paragraph',
        text: paraLines.join(' '),
      });
    }
  }

  return blocks;
}

export function parseTheoryMarkdown(markdown) {
  if (!markdown || !markdown.trim()) return [];

  const normalized = markdown.replace(/\r\n/g, '\n');
  const lines = normalized.split('\n');

  const rawChapters = [];
  let current = null;

  for (const line of lines) {
    if (line.startsWith('# ')) {
      if (current) rawChapters.push(current);
      current = {
        rawHeading: line.slice(2).trim(),
        lines: [],
      };
    } else if (current) {
      current.lines.push(line);
    }
  }
  if (current) rawChapters.push(current);

  return rawChapters.map((ch, idx) => {
    const number = idx + 1;
    let meta = {};
    const bodyLines = [...ch.lines];

    // Kiểm tra dòng comment metadata ngay dưới tiêu đề #
    while (bodyLines.length > 0 && bodyLines[0].trim() === '') {
      bodyLines.shift();
    }
    if (bodyLines.length > 0) {
      const parsedMeta = parseMetaComment(bodyLines[0].trim());
      if (parsedMeta) {
        meta = parsedMeta;
        bodyLines.shift();
      }
    }

    // Tách nhãn "Chương X", "Trọng tâm X" hoặc "Chuyên đề X" khỏi tiêu đề
    const headingMatch = ch.rawHeading.match(
      /^(Chương\s+\d+|Trọng tâm(?:\s+\d+)?|Chuyên đề(?:\s+\d+)?)\s*:\s*(.+)$/i
    );
    const label = headingMatch ? headingMatch[1] : `Chương ${number}`;
    const title = headingMatch ? headingMatch[2].trim() : ch.rawHeading;
    const shortBadge = meta.badge || String(number);

    const chapterId = meta.id || slugify(label) || `chuong-${number}`;
    const shortTitle = meta.short || title;

    // Tách phần giới thiệu chương (trước ## đầu tiên) và các sections (##)
    const introLines = [];
    const rawSections = [];
    let currentSection = null;

    for (const line of bodyLines) {
      if (line.startsWith('## ')) {
        if (currentSection) rawSections.push(currentSection);
        currentSection = {
          title: line.slice(3).trim(),
          lines: [],
        };
      } else if (currentSection) {
        currentSection.lines.push(line);
      } else {
        introLines.push(line);
      }
    }
    if (currentSection) rawSections.push(currentSection);

    const summary = introLines
      .map((l) => l.trim())
      .filter((l) => l && l !== '---')
      .join(' ');

    const sections = rawSections.map((sec, sIdx) => ({
      id: `${chapterId}-${slugify(sec.title) || `muc-${sIdx + 1}`}`,
      title: sec.title,
      blocks: parseBlocks(sec.lines),
    }));

    // Ước tính thời gian đọc dựa trên tổng số từ (~220 từ/phút)
    const wordCount = bodyLines.join(' ').trim().split(/\s+/).filter(Boolean).length;
    const estimatedMinutes = Math.max(2, Math.round(wordCount / 220));

    return {
      id: chapterId,
      number,
      label,
      shortBadge,
      title,
      shortTitle,
      summary,
      estimatedMinutes,
      isSample: false,
      sections,
    };
  });
}
