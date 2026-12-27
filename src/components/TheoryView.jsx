import { useEffect, useMemo, useState } from 'react';
import {
  Search,
  Bookmark,
  CheckCircle2,
  Circle,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  CheckSquare,
  Lightbulb,
  X,
  FileDown,
  List,
} from 'lucide-react';
import { renderInlineMarkdown } from '../utils/renderInlineMarkdown';

function stripMarkdownFormatting(text) {
  return (text || '').replace(/\*\*(.*?)\*\*/g, '$1').replace(/\*(.*?)\*/g, '$1').replace(/`(.*?)`/g, '$1');
}

function extractSectionText(section) {
  return section.blocks
    .map((block) => {
      if (block.type === 'list') {
        return block.items
          .map((item) => (typeof item === 'string' ? item : item.text))
          .join(' ');
      }
      if (block.type === 'terms') {
        return block.items.map((i) => `${i.term} ${i.definition}`).join(' ');
      }
      return `${block.title || ''} ${block.text || ''} ${block.source || ''}`;
    })
    .join(' ');
}

function renderBlock(block, idx) {
  switch (block.type) {
    case 'paragraph':
      return (
        <p key={idx} className="block-paragraph">
          {renderInlineMarkdown(block.text)}
        </p>
      );
    case 'heading':
      return (
        <h4 key={idx} className="block-heading">
          {renderInlineMarkdown(block.text)}
        </h4>
      );
    case 'list': {
      const Tag = block.ordered ? 'ol' : 'ul';
      return (
        <Tag key={idx} className="block-list">
          {block.items.map((item, i) => {
            const text = typeof item === 'string' ? item : item.text;
            const level = typeof item === 'string' ? 0 : item.level || 0;
            return (
              <li key={i} className={level > 0 ? 'sub-item' : undefined}>
                {renderInlineMarkdown(text)}
              </li>
            );
          })}
        </Tag>
      );
    }
    case 'quote':
      return (
        <blockquote key={idx} className="block-quote">
          <p>{renderInlineMarkdown(block.text)}</p>
          {block.source && <footer>— {renderInlineMarkdown(block.source)}</footer>}
        </blockquote>
      );
    case 'callout':
      return (
        <div key={idx} className="block-callout">
          {block.title && (
            <div className="block-callout-title">
              <Lightbulb size={14} />
              <span>{renderInlineMarkdown(block.title)}</span>
            </div>
          )}
          <p>{renderInlineMarkdown(block.text)}</p>
        </div>
      );
    case 'terms':
      return (
        <div key={idx} className="terms-list">
          {block.items.map((item, i) => (
            <div key={i} className="term-item">
              <div className="term-title">{renderInlineMarkdown(item.term)}</div>
              <div className="term-def">
                {renderInlineMarkdown(item.definition)}
              </div>
            </div>
          ))}
        </div>
      );
    default:
      return null;
  }
}

export function TheoryView({
  chapters,
  activeChapterId,
  onSelectChapter,
  completedChapters,
  onToggleCompleteChapter,
  bookmarks,
  onToggleBookmark,
  bookmarkNamespace = 'theory',
  sectionBadge,
  questionsCountByChapter,
  onStartQuizForChapter,
  sourceUrl,
  showChapterSwitcher = false,
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [fontSize, setFontSize] = useState('md');
  const [mobileTocOpen, setMobileTocOpen] = useState(false);
  const [showScrollTop, setShowScrollTop] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setShowScrollTop(window.scrollY > 380);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileTocOpen(false);
  }, [activeChapterId]);

  const activeIndex = Math.max(
    0,
    chapters.findIndex((c) => c.id === activeChapterId)
  );
  const chapter = chapters[activeIndex] || chapters[0];

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];

    const matches = [];
    chapters.forEach((ch) => {
      ch.sections.forEach((sec) => {
        const plainContent = stripMarkdownFormatting(
          `${ch.title} ${sec.title} ${extractSectionText(sec)}`
        );
        const lower = plainContent.toLowerCase();
        const matchIdx = lower.indexOf(q);
        if (matchIdx !== -1) {
          const plainSection = stripMarkdownFormatting(extractSectionText(sec));
          const snippet =
            plainSection.length > 170
              ? `${plainSection.slice(0, 170)}…`
              : plainSection;
          matches.push({
            chapterId: ch.id,
            chapterLabel: ch.label || `Chương ${ch.number}`,
            chapterShortTitle: ch.shortTitle || ch.title,
            sectionId: sec.id,
            sectionTitle: sec.title,
            snippet,
          });
        }
      });
    });
    return matches;
  }, [chapters, searchQuery]);

  if (!chapter) {
    return (
      <div className="page-container">
        <div className="empty-state">
          <h3>Chưa có tài liệu lý thuyết</h3>
          <p>
            Hãy kiểm tra file tổng hợp <code>public/lithuyet.md</code>.
          </p>
        </div>
      </div>
    );
  }

  const isCompleted = completedChapters.includes(chapter.id);
  const prevChapter = activeIndex > 0 ? chapters[activeIndex - 1] : null;
  const nextChapter =
    activeIndex < chapters.length - 1 ? chapters[activeIndex + 1] : null;
  const chapterQuizCount = questionsCountByChapter[chapter.id] || 0;

  const handleJumpToResult = (chapterId, sectionId) => {
    onSelectChapter(chapterId);
    setSearchQuery('');
    requestAnimationFrame(() => {
      setTimeout(() => {
        const el = document.getElementById(sectionId);
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 50);
    });
  };

  return (
    <div className="page-container">
      <div className="theory-toolbar">
        <div className="search-box">
          <Search size={15} />
          <input
            type="text"
            className="search-input"
            placeholder="Tìm khái niệm, mốc thời gian, trích dẫn..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
          {searchQuery && (
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => setSearchQuery('')}
            >
              <X size={14} />
              Xóa tìm kiếm
            </button>
          )}

          {sourceUrl && (
            <a
              href={sourceUrl}
              target="_blank"
              rel="noreferrer"
              className="btn btn-secondary btn-sm"
              style={{ textDecoration: 'none' }}
              title="Mở file Markdown lý thuyết tổng hợp"
            >
              <FileDown size={14} />
              File tổng hợp (.md)
            </a>
          )}

          <div className="font-size-control" role="group" aria-label="Cỡ chữ">
            {[
              { id: 'sm', label: 'A-' },
              { id: 'md', label: 'A' },
              { id: 'lg', label: 'A+' },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                className={`font-size-btn ${fontSize === item.id ? 'active' : ''}`}
                onClick={() => setFontSize(item.id)}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {!searchQuery.trim() && (
        <div className="mobile-theory-nav">
          <select
            className="mobile-chapter-select"
            value={chapter.id}
            onChange={(e) => {
              onSelectChapter(e.target.value);
              window.scrollTo({ top: 0, behavior: 'auto' });
            }}
            aria-label="Chọn nhanh chương"
          >
            {chapters.map((ch) => (
              <option key={ch.id} value={ch.id}>
                {ch.label}: {ch.shortTitle || ch.title}
              </option>
            ))}
          </select>

          <button
            type="button"
            className={`btn btn-secondary btn-sm ${mobileTocOpen ? 'active-outline' : ''}`}
            onClick={() => setMobileTocOpen((prev) => !prev)}
          >
            <List size={14} />
            Mục lục ({chapter.sections.length})
          </button>
        </div>
      )}

      {mobileTocOpen && !searchQuery.trim() && (
        <div className="mobile-toc-panel">
          <div className="toc-title" style={{ marginBottom: '8px' }}>
            Nhảy nhanh trong {chapter.label}
          </div>
          <div className="mobile-toc-links">
            {chapter.sections.map((sec) => (
              <a
                key={sec.id}
                href={`#${sec.id}`}
                className="mobile-toc-item"
                onClick={() => setMobileTocOpen(false)}
              >
                {sec.title}
              </a>
            ))}
          </div>
        </div>
      )}

      {showChapterSwitcher && !searchQuery.trim() && (
        <div className="filter-pills" style={{ marginBottom: '22px' }}>
          {chapters.map((ch) => (
            <button
              key={ch.id}
              type="button"
              className={`filter-pill ${ch.id === chapter.id ? 'active' : ''}`}
              onClick={() => {
                onSelectChapter(ch.id);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            >
              {ch.label}: {ch.shortTitle}
            </button>
          ))}
        </div>
      )}

      {searchQuery.trim() ? (
        <section>
          <div className="section-heading">
            <h2>
              Kết quả tìm kiếm cho “{searchQuery.trim()}” ({searchResults.length})
            </h2>
          </div>

          {searchResults.length === 0 ? (
            <div className="empty-state">
              <h3>Không tìm thấy nội dung phù hợp</h3>
              <p>Thử tìm bằng từ khóa ngắn hơn hoặc kiểm tra lại dấu tiếng Việt.</p>
            </div>
          ) : (
            <div className="search-results-box">
              {searchResults.map((item) => (
                <button
                  key={`${item.chapterId}-${item.sectionId}`}
                  type="button"
                  className="search-result-card"
                  onClick={() =>
                    handleJumpToResult(item.chapterId, item.sectionId)
                  }
                >
                  <div className="eyebrow" style={{ marginBottom: '4px' }}>
                    <span>{item.chapterLabel}</span>
                    <span>·</span>
                    <span>{item.chapterShortTitle}</span>
                  </div>
                  <div
                    style={{
                      fontWeight: 600,
                      fontSize: '15px',
                      marginBottom: '6px',
                    }}
                  >
                    {item.sectionTitle}
                  </div>
                  <div
                    style={{
                      fontSize: '13.5px',
                      color: 'var(--text-secondary)',
                      lineHeight: 1.55,
                    }}
                  >
                    {item.snippet}
                  </div>
                </button>
              ))}
            </div>
          )}
        </section>
      ) : (
        <div className="theory-layout">
          <article className={`article-column size-${fontSize}`}>
            <header className="article-header">
              <div className="chapter-row-meta">
                <span className="pill">
                  {chapter.label || `Chương ${chapter.number}`}
                </span>
                {sectionBadge && <span className="pill">{sectionBadge}</span>}
                {isCompleted && (
                  <span className="pill pill-success">
                    <CheckCircle2 size={12} />
                    Đã hoàn thành
                  </span>
                )}
              </div>
              <h1 className="article-title">{chapter.title}</h1>
              {chapter.summary && (
                <p className="article-summary">
                  {renderInlineMarkdown(chapter.summary)}
                </p>
              )}
            </header>

            {chapter.sections.map((section) => {
              const bookmarkKey = `${bookmarkNamespace}::${chapter.id}::${section.id}`;
              const isSaved = bookmarks.includes(bookmarkKey);

              return (
                <section
                  key={section.id}
                  id={section.id}
                  className="theory-section"
                >
                  <div className="theory-section-header">
                    <h2 className="theory-section-title">{section.title}</h2>
                    <button
                      type="button"
                      className={`bookmark-btn ${isSaved ? 'saved' : ''}`}
                      onClick={() => onToggleBookmark(bookmarkKey)}
                      title={isSaved ? 'Bỏ lưu mục này' : 'Lưu mục này để ôn lại'}
                      aria-label={isSaved ? 'Bỏ lưu mục này' : 'Lưu mục này'}
                    >
                      <Bookmark
                        size={17}
                        fill={isSaved ? 'currentColor' : 'none'}
                      />
                    </button>
                  </div>

                  {section.blocks.map((block, idx) => renderBlock(block, idx))}
                </section>
              );
            })}

            <footer className="article-footer">
              <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className={`btn ${isCompleted ? 'btn-secondary' : 'btn-primary'}`}
                  onClick={() => onToggleCompleteChapter(chapter.id)}
                >
                  {isCompleted ? (
                    <>
                      <CheckCircle2 size={16} />
                      Đã học xong chương này
                    </>
                  ) : (
                    <>
                      <Circle size={16} />
                      Đánh dấu đã học xong
                    </>
                  )}
                </button>

                {chapterQuizCount > 0 && (
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => onStartQuizForChapter(chapter.id)}
                  >
                    <CheckSquare size={15} />
                    Làm trắc nghiệm ({chapterQuizCount} câu)
                  </button>
                )}
              </div>

              <div style={{ display: 'flex', gap: '8px' }}>
                {prevChapter && (
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={() => {
                      onSelectChapter(prevChapter.id);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                  >
                    <ArrowLeft size={14} />
                    {prevChapter.label || `Chương ${prevChapter.number}`}
                  </button>
                )}
                {nextChapter && (
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={() => {
                      onSelectChapter(nextChapter.id);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                  >
                    {nextChapter.label || `Chương ${nextChapter.number}`}
                    <ArrowRight size={14} />
                  </button>
                )}
              </div>
            </footer>
          </article>

          <aside className="toc-aside" aria-label="Mục lục chương">
            <div className="toc-title">Trong phần này</div>
            <ul className="toc-list">
              {chapter.sections.map((section) => (
                <li key={section.id}>
                  <a href={`#${section.id}`} className="toc-link">
                    {section.title}
                  </a>
                </li>
              ))}
            </ul>
          </aside>
        </div>
      )}

      {showScrollTop && (
        <button
          type="button"
          className="scroll-top-btn"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          aria-label="Cuộn lên đầu trang"
          title="Lên đầu trang"
        >
          <ArrowUp size={17} />
        </button>
      )}
    </div>
  );
}
