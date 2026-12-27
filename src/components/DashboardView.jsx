import {
  BookOpen,
  CheckSquare,
  ArrowRight,
  Clock,
  CheckCircle2,
  AlertCircle,
  FileText,
  Brain,
  Star,
} from 'lucide-react';

export function DashboardView({
  chapters,
  highlightChapters,
  quizParts,
  questions,
  completedChapters,
  correctQuestionCount,
  masteredCount,
  quizStats,
  wrongQuestionIds,
  onOpenChapter,
  onOpenHighlights,
  onStartQuizForChapter,
  onGoToQuiz,
  onGoToSaved,
}) {
  const quizProgressPct =
    questions.length > 0
      ? Math.round((correctQuestionCount / questions.length) * 100)
      : 0;

  const accuracy =
    quizStats.totalAnswered > 0
      ? Math.round((quizStats.totalCorrect / quizStats.totalAnswered) * 100)
      : null;

  return (
    <div className="page-container">
      <header className="page-header">
        <div className="eyebrow">
          <span>Môn học</span>
          <span>·</span>
          <span>Tư tưởng Hồ Chí Minh</span>
        </div>
        <h1 className="page-title">Không gian học tập & ôn luyện</h1>
        <p className="page-desc">
          Gồm {chapters.length} chương lý thuyết cốt lõi theo slide bài giảng,{' '}
          {highlightChapters.length} phần trọng tâm (trích dẫn, hội nghị, tác
          phẩm) và {questions.length} câu trắc nghiệm chia thành{' '}
          {quizParts.length} phần.
        </p>
      </header>

      <section className="stats-grid stats-grid-4" aria-label="Thống kê học tập">
        <div className="stat-card">
          <div className="stat-label">
            <span>Lý thuyết đã học</span>
            <BookOpen size={15} />
          </div>
          <div className="stat-value">
            {completedChapters.length}/{chapters.length}
          </div>
          <div className="stat-meta">
            {completedChapters.length === chapters.length && chapters.length > 0
              ? 'Đã hoàn thành tất cả các phần'
              : 'Đánh dấu hoàn thành sau khi đọc'}
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-label">
            <span>Tiến trình trắc nghiệm</span>
            <CheckSquare size={15} />
          </div>
          <div className="stat-value">{quizProgressPct}%</div>
          <div className="stat-meta">
            Đã làm đúng {correctQuestionCount}/{questions.length} câu
            {accuracy !== null ? ` · Chính xác ${accuracy}%` : ''}
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-label">
            <span>Đã thuộc (Gợi nhớ)</span>
            <Brain size={15} />
          </div>
          <div className="stat-value">{masteredCount}</div>
          <div className="stat-meta">
            Đánh dấu trong chế độ Thẻ gợi nhớ
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-label">
            <span>Câu cần ôn lại</span>
            <AlertCircle size={15} />
          </div>
          <div className="stat-value">{wrongQuestionIds.length}</div>
          <div className="stat-meta">
            {wrongQuestionIds.length > 0 ? (
              <button
                type="button"
                className="link-btn"
                onClick={onGoToSaved}
              >
                Xem danh sách câu làm sai
              </button>
            ) : (
              'Tự động lưu các câu chọn sai'
            )}
          </div>
        </div>
      </section>

      <div className="quick-banner">
        <div>
          <div className="notice-banner-header">
            <span className="notice-banner-title">
              Bộ đề ôn trọng tâm VKU đã sẵn sàng
            </span>
            <span className="pill">
              <span className="status-dot" />
              Chia theo phần 25–35 câu
            </span>
          </div>
          <div className="notice-banner-text">
            Bắt đầu ngay với 2 phần đề trọng tâm VKU hoặc chọn chế độ{' '}
            <strong>Thẻ gợi nhớ</strong> để học thuộc nhanh các mốc thời gian,
            trích dẫn và tác phẩm.
          </div>
        </div>
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => onOpenHighlights()}
          >
            <Star size={14} />
            Xem mục Trọng tâm
          </button>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => onStartQuizForChapter('vku')}
          >
            Ôn đề VKU ngay
            <ArrowRight size={14} />
          </button>
        </div>
      </div>

      <section>
        <div className="section-heading">
          <h2>Danh sách chương học</h2>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={onGoToQuiz}
          >
            Xem toàn bộ {quizParts.length} phần trắc nghiệm
            <ArrowRight size={14} />
          </button>
        </div>

        <div className="chapter-list">
          {chapters.map((chapter) => {
            const isDone = completedChapters.includes(chapter.id);
            const chapterQuestionsCount = questions.filter(
              (q) => q.chapterId === chapter.id
            ).length;

            return (
              <article key={chapter.id} className="chapter-row">
                <div className="chapter-row-main">
                  <div className="chapter-row-meta">
                    <span className="pill">
                      {chapter.label || `Chương ${chapter.number}`}
                    </span>
                    {isDone && (
                      <span className="pill pill-success">
                        <CheckCircle2 size={12} />
                        Đã học
                      </span>
                    )}
                    {chapter.estimatedMinutes && (
                      <span
                        className="eyebrow"
                        style={{ margin: 0, fontSize: '12px' }}
                      >
                        <Clock size={12} />
                        ~{chapter.estimatedMinutes} phút đọc
                      </span>
                    )}
                    <span
                      className="eyebrow"
                      style={{ margin: 0, fontSize: '12px' }}
                    >
                      <FileText size={12} />
                      {chapter.sections.length} mục · {chapterQuestionsCount} câu hỏi
                    </span>
                  </div>

                  <h3 className="chapter-row-title">{chapter.title}</h3>
                  <p className="chapter-row-summary">{chapter.summary}</p>
                </div>

                <div className="chapter-row-actions">
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => onOpenChapter(chapter.id)}
                  >
                    Đọc lý thuyết
                  </button>
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    disabled={chapterQuestionsCount === 0}
                    onClick={() => onStartQuizForChapter(chapter.id)}
                  >
                    Trắc nghiệm
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
