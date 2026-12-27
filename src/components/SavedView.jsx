import { useState } from 'react';
import {
  Bookmark,
  AlertCircle,
  Play,
  Trash2,
  ArrowRight,
  Lightbulb,
} from 'lucide-react';

const OPTION_LABELS = ['A', 'B', 'C', 'D', 'E', 'F'];

export function SavedView({
  chapters,
  highlightChapters = [],
  questions,
  bookmarks,
  wrongQuestionIds,
  personalNotes,
  onToggleBookmark,
  onRemoveWrongQuestion,
  onJumpToSection,
  onPracticeWrongQuestions,
}) {
  const [subTab, setSubTab] = useState('wrong'); // 'wrong' | 'bookmarks' | 'notes'

  const wrongQuestions = questions.filter((q) =>
    wrongQuestionIds.includes(q.id)
  );

  const notedQuestions = questions.filter((q) => Boolean(personalNotes[q.id]));

  const savedSections = bookmarks
    .map((key) => {
      const parts = key.split('::');
      let sourceTab = 'theory';
      let chapterId = parts[0];
      let sectionId = parts[1];

      if (parts.length === 3) {
        [sourceTab, chapterId, sectionId] = parts;
      }

      const pool = sourceTab === 'highlights' ? highlightChapters : chapters;
      const chapter = pool.find((c) => c.id === chapterId);
      const section = chapter?.sections.find((s) => s.id === sectionId);
      if (!chapter || !section) return null;
      return { key, sourceTab, chapter, section };
    })
    .filter(Boolean);

  return (
    <div className="page-container">
      <header className="page-header">
        <div className="eyebrow">Ôn tập tập trung</div>
        <h1 className="page-title">Nội dung đã lưu & Câu làm sai</h1>
        <p className="page-desc">
          Tổng hợp các câu trắc nghiệm từng trả lời sai, mục lý thuyết đã đánh
          dấu và ghi chú gợi nhớ cá nhân của bạn.
        </p>
      </header>

      <div className="tabs-bar">
        <button
          type="button"
          className={`tab-btn ${subTab === 'wrong' ? 'active' : ''}`}
          onClick={() => setSubTab('wrong')}
        >
          Câu làm sai ({wrongQuestions.length})
        </button>
        <button
          type="button"
          className={`tab-btn ${subTab === 'bookmarks' ? 'active' : ''}`}
          onClick={() => setSubTab('bookmarks')}
        >
          Lý thuyết đã lưu ({savedSections.length})
        </button>
        <button
          type="button"
          className={`tab-btn ${subTab === 'notes' ? 'active' : ''}`}
          onClick={() => setSubTab('notes')}
        >
          Ghi chú gợi nhớ ({notedQuestions.length})
        </button>
      </div>

      {subTab === 'wrong' &&
        (wrongQuestions.length === 0 ? (
          <div className="empty-state">
            <AlertCircle size={26} />
            <h3>Chưa có câu làm sai nào</h3>
            <p>
              Khi bạn làm bài trắc nghiệm, bất kỳ câu nào chọn sai sẽ tự động
              được ghi nhận vào đây để tiện ôn tập lại.
            </p>
          </div>
        ) : (
          <div>
            <div className="section-heading">
              <h2>Danh sách câu cần ôn lại</h2>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={onPracticeWrongQuestions}
              >
                <Play size={14} />
                Luyện lại {wrongQuestions.length} câu này
              </button>
            </div>

            {wrongQuestions.map((q) => {
              const chapter = chapters.find((c) => c.id === q.chapterId);
              return (
                <div key={q.id} className="review-card">
                  <div className="question-meta">
                    <span>
                      {chapter
                        ? chapter.label || `Chương ${chapter.number}`
                        : 'Trắc nghiệm'}
                    </span>
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      onClick={() => onRemoveWrongQuestion(q.id)}
                      title="Đánh dấu đã nhớ và gỡ khỏi danh sách"
                    >
                      <Trash2 size={14} />
                      Gỡ bỏ
                    </button>
                  </div>

                  <div
                    style={{
                      fontWeight: 550,
                      fontSize: '15px',
                      marginBottom: '10px',
                      lineHeight: 1.55,
                    }}
                  >
                    {q.question}
                  </div>

                  <div className="explanation-box" style={{ marginTop: 0 }}>
                    <div>
                      <strong>
                        Đáp án đúng: {OPTION_LABELS[q.correctIndex]}.{' '}
                      </strong>
                      {q.options[q.correctIndex]}
                    </div>
                    {q.explanation && (
                      <div style={{ marginTop: '6px' }}>{q.explanation}</div>
                    )}
                    {q.memoryHint && (
                      <div className="memory-inline-note">
                        <Lightbulb size={13} />
                        <span>
                          <strong>Gợi nhớ:</strong> {q.memoryHint}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        ))}

      {subTab === 'bookmarks' &&
        (savedSections.length === 0 ? (
          <div className="empty-state">
            <Bookmark size={26} />
            <h3>Chưa có mục lý thuyết nào được lưu</h3>
            <p>
              Nhấn biểu tượng đánh dấu ở góc phải mỗi mục trong phần Lý thuyết để
              lưu lại những kiến thức trọng tâm.
            </p>
          </div>
        ) : (
          <div className="chapter-list">
            {savedSections.map(({ key, sourceTab, chapter, section }) => (
              <div key={key} className="chapter-row">
                <div className="chapter-row-main">
                  <div className="eyebrow" style={{ marginBottom: '4px' }}>
                    <span>
                      {sourceTab === 'highlights' ? 'Trọng tâm' : 'Lý thuyết'}
                    </span>
                    <span>·</span>
                    <span>{chapter.label || `Chương ${chapter.number}`}</span>
                    <span>·</span>
                    <span>{chapter.shortTitle || chapter.title}</span>
                  </div>
                  <h3 className="chapter-row-title" style={{ marginBottom: 0 }}>
                    {section.title}
                  </h3>
                </div>

                <div className="chapter-row-actions">
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() =>
                      onJumpToSection(sourceTab, chapter.id, section.id)
                    }
                  >
                    Xem lại
                    <ArrowRight size={14} />
                  </button>
                  <button
                    type="button"
                    className="icon-btn"
                    onClick={() => onToggleBookmark(key)}
                    title="Bỏ lưu"
                    aria-label="Bỏ lưu"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        ))}

      {subTab === 'notes' &&
        (notedQuestions.length === 0 ? (
          <div className="empty-state">
            <Lightbulb size={26} />
            <h3>Chưa có ghi chú gợi nhớ cá nhân</h3>
            <p>
              Trong lúc luyện trắc nghiệm hoặc học Thẻ gợi nhớ, bạn có thể viết
              mẹo nhớ ngắn của riêng mình cho bất kỳ câu hỏi nào.
            </p>
          </div>
        ) : (
          <div>
            {notedQuestions.map((q) => (
              <div key={q.id} className="review-card">
                <div
                  style={{
                    fontWeight: 550,
                    fontSize: '15px',
                    marginBottom: '8px',
                  }}
                >
                  {q.question}
                </div>
                <div
                  style={{
                    fontSize: '13.5px',
                    color: 'var(--success)',
                    marginBottom: '10px',
                    fontWeight: 500,
                  }}
                >
                  Đáp án: {OPTION_LABELS[q.correctIndex]}.{' '}
                  {q.options[q.correctIndex]}
                </div>
                <div className="explanation-box" style={{ marginTop: 0 }}>
                  <strong>Ghi chú của bạn: </strong>
                  {personalNotes[q.id]}
                </div>
              </div>
            ))}
          </div>
        ))}
    </div>
  );
}
