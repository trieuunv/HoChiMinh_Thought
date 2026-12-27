import { useEffect, useMemo, useState } from 'react';
import {
  Play,
  RotateCcw,
  Flag,
  Clock,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  XCircle,
  BookOpenCheck,
  Timer,
  Shuffle,
  Lightbulb,
  Brain,
  Eye,
  BookOpen,
  PenLine,
  Check,
  Filter,
} from 'lucide-react';

const OPTION_LABELS = ['A', 'B', 'C', 'D', 'E', 'F'];

function shuffleArray(list) {
  const arr = [...list];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function formatDuration(seconds) {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

const FILTER_GROUPS = [
  { id: 'all', label: 'Tất cả' },
  { id: 'vku', label: 'Đề ôn VKU' },
  { id: 'chuong-1', label: 'Chương 1' },
  { id: 'chuong-2', label: 'Chương 2' },
  { id: 'chuong-3', label: 'Chương 3' },
  { id: 'chuong-4', label: 'Chương 4' },
  { id: 'chuong-5', label: 'Chương 5' },
  { id: 'chuong-6', label: 'Chương 6' },
  { id: 'tac-pham', label: 'Tác phẩm' },
];

export function QuizView({
  chapters,
  parts,
  questions,
  answeredStatus,
  masteredIds,
  wrongQuestionIds,
  personalNotes,
  initialFilter,
  onClearInitialFilter,
  onRecordAnswer,
  onSetMastered,
  onSavePersonalNote,
  onOpenChapter,
}) {
  const [stage, setStage] = useState('setup'); // 'setup' | 'running' | 'flashcard' | 'flashcard-done' | 'result'
  const [mode, setMode] = useState('practice'); // 'practice' | 'flashcard' | 'exam'
  const [groupFilter, setGroupFilter] = useState('all');
  const [shouldShuffle, setShouldShuffle] = useState(false);
  const [onlyUnmastered, setOnlyUnmastered] = useState(false);

  // Quiz session state
  const [sessionTitle, setSessionTitle] = useState('');
  const [sessionQuestions, setSessionQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [flaggedIds, setFlaggedIds] = useState([]);
  const [revealedHints, setRevealedHints] = useState({});
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [reviewFilter, setReviewFilter] = useState('all');

  // Flashcard session state
  const [flashQueue, setFlashQueue] = useState([]);
  const [flashFlipped, setFlashFlipped] = useState(false);
  const [flashShowHint, setFlashShowHint] = useState(false);
  const [flashRememberedCount, setFlashRememberedCount] = useState(0);
  const [flashRepeatCount, setFlashRepeatCount] = useState(0);
  const [flashInitialTotal, setFlashInitialTotal] = useState(0);

  // Personal note draft
  const [editingNoteId, setEditingNoteId] = useState(null);
  const [noteDraft, setNoteDraft] = useState('');

  const chapterMap = useMemo(() => {
    const map = {};
    chapters.forEach((c) => {
      map[c.id] = c;
    });
    return map;
  }, [chapters]);

  const masteredSet = useMemo(() => new Set(masteredIds), [masteredIds]);

  const questionsByPart = useMemo(() => {
    const map = {};
    questions.forEach((q) => {
      if (!map[q.partId]) map[q.partId] = [];
      map[q.partId].push(q);
    });
    return map;
  }, [questions]);

  const overallCorrect = useMemo(
    () => questions.filter((q) => answeredStatus[q.id] === 'correct').length,
    [questions, answeredStatus]
  );

  const overallMastered = useMemo(
    () => questions.filter((q) => masteredSet.has(q.id)).length,
    [questions, masteredSet]
  );

  const startSessionWithPool = (pool, title, overrideMode) => {
    if (!pool || pool.length === 0) return;
    const targetMode = overrideMode || mode;
    const prepared = shouldShuffle ? shuffleArray(pool) : [...pool];

    setSessionTitle(title);
    setSessionQuestions(prepared);
    setEditingNoteId(null);

    if (targetMode === 'flashcard') {
      setFlashQueue(prepared);
      setFlashFlipped(false);
      setFlashShowHint(false);
      setFlashRememberedCount(0);
      setFlashRepeatCount(0);
      setFlashInitialTotal(prepared.length);
      setStage('flashcard');
    } else {
      setCurrentIndex(0);
      setAnswers({});
      setFlaggedIds([]);
      setRevealedHints({});
      setElapsedSeconds(0);
      setReviewFilter('all');
      setMode(targetMode);
      setStage('running');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleStartPart = (part, overrideMode) => {
    const rawPool = questionsByPart[part.id] || [];
    const targetMode = overrideMode || mode;
    let pool = rawPool;

    if (onlyUnmastered) {
      pool =
        targetMode === 'flashcard'
          ? rawPool.filter((q) => !masteredSet.has(q.id))
          : rawPool.filter((q) => answeredStatus[q.id] !== 'correct');
      if (pool.length === 0) pool = rawPool;
    }

    startSessionWithPool(pool, part.title, targetMode);
  };

  const handleStartWrongQuestions = (overrideMode = 'practice') => {
    const pool = questions.filter((q) => wrongQuestionIds.includes(q.id));
    if (pool.length === 0) return;
    startSessionWithPool(pool, 'Ôn lại các câu làm sai', overrideMode);
  };

  useEffect(() => {
    if (!initialFilter) return;
    if (initialFilter === '__start_wrong__') {
      handleStartWrongQuestions('practice');
    } else if (FILTER_GROUPS.some((g) => g.id === initialFilter)) {
      setGroupFilter(initialFilter);
      setStage('setup');
    }
    onClearInitialFilter();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialFilter]);

  useEffect(() => {
    if (stage !== 'running') return undefined;
    const timer = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [stage]);

  // Tự cuộn về đầu trang mỗi khi chuyển màn hình hoặc chuyển câu hỏi/thẻ mới
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
    document.documentElement.scrollTop = 0;
  }, [stage, currentIndex, flashRememberedCount, flashRepeatCount]);

  const currentQuestion = sessionQuestions[currentIndex];
  const currentSelected = currentQuestion
    ? answers[currentQuestion.id]
    : undefined;

  const handleSelectOption = (optionIndex) => {
    if (!currentQuestion) return;
    if (mode === 'practice' && answers[currentQuestion.id] !== undefined) {
      return;
    }

    setAnswers((prev) => ({
      ...prev,
      [currentQuestion.id]: optionIndex,
    }));

    if (mode === 'practice') {
      onRecordAnswer(
        currentQuestion.id,
        optionIndex === currentQuestion.correctIndex
      );
    }
  };

  const handleToggleFlag = () => {
    if (!currentQuestion) return;
    setFlaggedIds((prev) =>
      prev.includes(currentQuestion.id)
        ? prev.filter((id) => id !== currentQuestion.id)
        : [...prev, currentQuestion.id]
    );
  };

  const handleSubmitExam = () => {
    if (mode === 'exam') {
      sessionQuestions.forEach((q) => {
        if (answers[q.id] !== undefined) {
          onRecordAnswer(q.id, answers[q.id] === q.correctIndex);
        }
      });
    }
    setStage('result');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Flashcard actions
  const currentCard = flashQueue[0];

  const handleFlashOutcome = (remembered) => {
    if (!currentCard) return;
    const rest = flashQueue.slice(1);
    setEditingNoteId(null);

    if (remembered) {
      onSetMastered(currentCard.id, true);
      setFlashRememberedCount((c) => c + 1);
      if (rest.length === 0) {
        setFlashQueue([]);
        setStage('flashcard-done');
      } else {
        setFlashQueue(rest);
      }
    } else {
      onSetMastered(currentCard.id, false);
      setFlashRepeatCount((c) => c + 1);
      // Đưa câu chưa nhớ xuống cuối vòng (hoặc cách 3 thẻ để ôn lại ngay)
      const insertAt = Math.min(rest.length, 3);
      const nextQueue = [
        ...rest.slice(0, insertAt),
        currentCard,
        ...rest.slice(insertAt),
      ];
      setFlashQueue(nextQueue);
    }
    setFlashFlipped(false);
    setFlashShowHint(false);
  };

  const openNoteEditor = (qId) => {
    setEditingNoteId(qId);
    setNoteDraft(personalNotes[qId] || '');
  };

  const saveNoteEditor = (qId) => {
    onSavePersonalNote(qId, noteDraft);
    setEditingNoteId(null);
  };

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') {
        return;
      }

      if (stage === 'running' && currentQuestion) {
        const key = e.key.toLowerCase();
        const letterIdx = ['a', 'b', 'c', 'd'].indexOf(key);
        const numIdx = ['1', '2', '3', '4'].indexOf(key);
        const optIdx = letterIdx !== -1 ? letterIdx : numIdx;

        if (optIdx !== -1 && optIdx < currentQuestion.options.length) {
          e.preventDefault();
          handleSelectOption(optIdx);
        } else if (e.key === 'ArrowRight') {
          if (currentIndex < sessionQuestions.length - 1) {
            setCurrentIndex((i) => i + 1);
            setEditingNoteId(null);
          }
        } else if (e.key === 'ArrowLeft') {
          if (currentIndex > 0) {
            setCurrentIndex((i) => i - 1);
            setEditingNoteId(null);
          }
        } else if (key === 'h' && mode === 'practice') {
          setRevealedHints((prev) => ({ ...prev, [currentQuestion.id]: true }));
        }
      } else if (stage === 'flashcard' && currentCard) {
        if (e.code === 'Space') {
          e.preventDefault();
          setFlashFlipped((f) => !f);
        } else if (flashFlipped && (e.key === '1' || e.key === 'ArrowLeft')) {
          e.preventDefault();
          handleFlashOutcome(false);
        } else if (flashFlipped && (e.key === '2' || e.key === 'ArrowRight')) {
          e.preventDefault();
          handleFlashOutcome(true);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  });

  // ===== MÀN HÌNH 1: CHỌN CHẾ ĐỘ & CÁC PHẦN TRẮC NGHIỆM =====
  if (stage === 'setup') {
    const visibleParts = parts.filter((p) => {
      if (groupFilter === 'all') return true;
      if (groupFilter === 'vku') return p.id.startsWith('vku');
      return p.chapterId === groupFilter;
    });

    const overallPct =
      questions.length > 0
        ? Math.round((overallCorrect / questions.length) * 100)
        : 0;

    return (
      <div className="page-container">
        <header className="page-header">
          <div className="eyebrow">
            <span>Ngân hàng câu hỏi</span>
            <span>·</span>
            <span>{questions.length} câu · {parts.length} phần</span>
          </div>
          <h1 className="page-title">Luyện tập, Thi thử & Gợi nhớ</h1>
          <p className="page-desc">
            Các câu hỏi đã được tách thành từng phần nhỏ (25–35 câu) để bạn học
            theo tiến trình. Mỗi câu đều có giải thích chi tiết phía dưới và gợi
            ý gợi nhớ.
          </p>
        </header>

        {/* Thanh tiến trình tổng toàn bộ ngân hàng */}
        <section className="card" style={{ marginBottom: '24px' }}>
          <div className="progress-overview-top">
            <div>
              <div className="notice-banner-title">Tiến trình tổng quan</div>
              <div className="notice-banner-text">
                Đã làm đúng <strong>{overallCorrect}/{questions.length}</strong> câu
                {' · '}Đã thuộc (Gợi nhớ) <strong>{overallMastered}</strong> câu
                {' · '}Đang sai <strong>{wrongQuestionIds.length}</strong> câu
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
              {wrongQuestionIds.length > 0 && (
                <>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => handleStartWrongQuestions('flashcard')}
                  >
                    <Brain size={14} />
                    Gợi nhớ câu sai
                  </button>
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={() => handleStartWrongQuestions('practice')}
                  >
                    <Play size={14} />
                    Ôn {wrongQuestionIds.length} câu sai
                  </button>
                </>
              )}
            </div>
          </div>

          <div className="progress-track" style={{ height: '7px', marginTop: '14px' }}>
            <div
              className="progress-fill"
              style={{ width: `${overallPct}%` }}
            />
          </div>
        </section>

        {/* Bước 1: Chọn chế độ học */}
        <section style={{ marginBottom: '24px' }}>
          <div className="section-heading">
            <h2>1. Chọn chế độ học</h2>
          </div>
          <div className="quiz-mode-grid-3">
            <button
              type="button"
              className={`mode-card ${mode === 'practice' ? 'selected' : ''}`}
              onClick={() => setMode('practice')}
            >
              <BookOpenCheck size={18} />
              <div className="mode-card-title">Luyện tập có giải thích</div>
              <div className="mode-card-desc">
                Có nút mở gợi ý trước khi chọn; trả lời xong hiện ngay đáp án và
                giải thích chi tiết phía dưới.
              </div>
            </button>

            <button
              type="button"
              className={`mode-card ${mode === 'flashcard' ? 'selected' : ''}`}
              onClick={() => setMode('flashcard')}
            >
              <Brain size={18} />
              <div className="mode-card-title">Thẻ Gợi nhớ (Flashcard)</div>
              <div className="mode-card-desc">
                Lật thẻ học thuộc nhanh theo mẹo nhớ. Các câu bấm “Chưa nhớ” tự
                động lặp lại cho đến khi thuộc.
              </div>
            </button>

            <button
              type="button"
              className={`mode-card ${mode === 'exam' ? 'selected' : ''}`}
              onClick={() => setMode('exam')}
            >
              <Timer size={18} />
              <div className="mode-card-title">Thi thử tính giờ</div>
              <div className="mode-card-desc">
                Làm trọn bộ câu hỏi không lộ đáp án trước, nộp bài để chấm thang
                điểm 10 và xem giải thích.
              </div>
            </button>
          </div>
        </section>

        {/* Bước 2: Lọc và chọn phần */}
        <section>
          <div className="section-heading" style={{ flexWrap: 'wrap', gap: '10px' }}>
            <h2>2. Chọn phần để bắt đầu ({visibleParts.length} phần)</h2>
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px', flexWrap: 'wrap' }}>
              <label className="inline-check">
                <input
                  type="checkbox"
                  checked={onlyUnmastered}
                  onChange={(e) => setOnlyUnmastered(e.target.checked)}
                />
                <Filter size={13} />
                <span>
                  {mode === 'flashcard'
                    ? 'Chỉ câu chưa thuộc'
                    : 'Chỉ câu chưa làm đúng'}
                </span>
              </label>

              <label className="inline-check">
                <input
                  type="checkbox"
                  checked={shouldShuffle}
                  onChange={(e) => setShouldShuffle(e.target.checked)}
                />
                <Shuffle size={13} />
                <span>Xáo trộn câu hỏi</span>
              </label>
            </div>
          </div>

          <div className="filter-pills" role="tablist" aria-label="Lọc theo chương">
            {FILTER_GROUPS.map((g) => (
              <button
                key={g.id}
                type="button"
                className={`filter-pill ${groupFilter === g.id ? 'active' : ''}`}
                onClick={() => setGroupFilter(g.id)}
              >
                {g.label}
              </button>
            ))}
          </div>

          <div className="parts-grid">
            {visibleParts.map((part) => {
              const partQs = questionsByPart[part.id] || [];
              const partCorrect = partQs.filter(
                (q) => answeredStatus[q.id] === 'correct'
              ).length;
              const partWrong = partQs.filter(
                (q) => answeredStatus[q.id] === 'wrong'
              ).length;
              const partMastered = partQs.filter((q) =>
                masteredSet.has(q.id)
              ).length;
              const pct =
                partQs.length > 0
                  ? Math.round((partCorrect / partQs.length) * 100)
                  : 0;

              return (
                <article key={part.id} className="part-card">
                  <div className="part-card-top">
                    <div className="chapter-row-meta" style={{ marginBottom: '6px' }}>
                      <span className="pill">{part.questionCount} câu</span>
                      {part.id.startsWith('vku') && (
                        <span className="pill pill-accent">Trọng tâm VKU</span>
                      )}
                      {pct === 100 && (
                        <span className="pill pill-success">
                          <CheckCircle2 size={12} />
                          Hoàn thành
                        </span>
                      )}
                    </div>
                    <h3 className="part-card-title">{part.title}</h3>
                  </div>

                  <div className="part-card-progress">
                    <div className="progress-mini-header">
                      <span>
                        Đúng {partCorrect}/{partQs.length}
                        {partWrong > 0 ? ` · Sai ${partWrong}` : ''}
                        {partMastered > 0 ? ` · Thuộc ${partMastered}` : ''}
                      </span>
                      <strong>{pct}%</strong>
                    </div>
                    <div className="progress-track">
                      <div
                        className="progress-fill"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>

                  <div className="part-card-actions">
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      style={{ flex: 1 }}
                      onClick={() => handleStartPart(part)}
                    >
                      {mode === 'flashcard' ? (
                        <>
                          <Brain size={14} />
                          Học gợi nhớ
                        </>
                      ) : mode === 'exam' ? (
                        <>
                          <Timer size={14} />
                          Thi thử phần này
                        </>
                      ) : (
                        <>
                          <Play size={14} />
                          Luyện phần này
                        </>
                      )}
                    </button>

                    {mode !== 'flashcard' && (
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => handleStartPart(part, 'flashcard')}
                        title="Học nhanh phần này bằng Thẻ gợi nhớ"
                      >
                        <Brain size={14} />
                        Thẻ nhớ
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      </div>
    );
  }

  // ===== MÀN HÌNH 2A: CHẾ ĐỘ THẺ GỢI NHỚ (FLASHCARD) =====
  if (stage === 'flashcard' && currentCard) {
    const progressPct =
      flashInitialTotal > 0
        ? Math.min(
            100,
            Math.round((flashRememberedCount / flashInitialTotal) * 100)
          )
        : 0;
    const isMastered = masteredSet.has(currentCard.id);

    return (
      <div className="page-container has-mobile-dock" style={{ maxWidth: '820px' }}>
        <div className="quiz-topbar">
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={() => setStage('setup')}
          >
            <ArrowLeft size={14} />
            Danh sách phần
          </button>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span className="pill">
              <Brain size={12} />
              Thẻ gợi nhớ
            </span>
            <span className="pill">Còn {flashQueue.length} thẻ</span>
          </div>
        </div>

        <div className="session-progress">
          <div className="progress-mini-header">
            <span>{sessionTitle}</span>
            <strong>
              Đã thuộc {flashRememberedCount}/{flashInitialTotal} ({progressPct}%)
              {flashRepeatCount > 0 ? ` · Đã lặp ${flashRepeatCount}` : ''}
            </strong>
          </div>
          <div className="progress-track">
            <div
              className="progress-fill"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        <div className="flashcard-box">
          <div className="question-meta">
            <span>
              {chapterMap[currentCard.chapterId]
                ? chapterMap[currentCard.chapterId].label
                : 'Trắc nghiệm'}
              {currentCard.source ? ` · ${currentCard.source}` : ''}
            </span>
            {isMastered && (
              <span className="pill pill-success">
                <Check size={12} />
                Đã từng thuộc
              </span>
            )}
          </div>

          <h2 className="question-text" style={{ marginBottom: '18px' }}>
            {currentCard.question}
          </h2>

          {!flashFlipped ? (
            <div>
              {flashShowHint ? (
                <div className="hint-box">
                  <div className="hint-box-title">
                    <Lightbulb size={14} />
                    Gợi ý gợi nhớ
                  </div>
                  <p>{currentCard.memoryHint}</p>
                  {personalNotes[currentCard.id] && (
                    <p style={{ marginTop: '6px' }}>
                      <strong>Ghi chú của bạn:</strong>{' '}
                      {personalNotes[currentCard.id]}
                    </p>
                  )}
                </div>
              ) : (
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={() => setFlashShowHint(true)}
                  style={{ marginBottom: '16px' }}
                >
                  <Lightbulb size={14} />
                  Xem gợi ý từ khóa trước khi lật
                </button>
              )}

              <div className="flashcard-reveal-bar">
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => setFlashFlipped(true)}
                >
                  <Eye size={15} />
                  Hiện đáp án & Giải thích
                </button>
                <span className="shortcut-hint" style={{ margin: 0 }}>
                  Nhấn <span className="kbd">Space</span> để lật thẻ
                </span>
              </div>
            </div>
          ) : (
            <div>
              <div className="flashcard-answer-panel">
                <div className="eyebrow" style={{ marginBottom: '6px' }}>
                  Đáp án đúng ({OPTION_LABELS[currentCard.correctIndex]})
                </div>
                <div className="flashcard-answer-text">
                  {currentCard.options[currentCard.correctIndex]}
                </div>
              </div>

              <div className="explanation-card">
                <div className="explanation-card-section">
                  <strong>Giải thích: </strong>
                  {currentCard.explanation}
                </div>

                {currentCard.memoryHint && (
                  <div className="memory-inline-note">
                    <Lightbulb size={14} />
                    <span>
                      <strong>Mẹo gợi nhớ: </strong>
                      {currentCard.memoryHint}
                    </span>
                  </div>
                )}

                {personalNotes[currentCard.id] && editingNoteId !== currentCard.id && (
                  <div className="memory-inline-note">
                    <PenLine size={14} />
                    <span>
                      <strong>Ghi chú của bạn: </strong>
                      {personalNotes[currentCard.id]}
                    </span>
                  </div>
                )}

                {editingNoteId === currentCard.id ? (
                  <div className="note-editor">
                    <input
                      type="text"
                      className="search-input"
                      style={{ paddingLeft: '12px' }}
                      placeholder="Viết mẹo nhớ ngắn của riêng bạn cho câu này..."
                      value={noteDraft}
                      onChange={(e) => setNoteDraft(e.target.value)}
                      autoFocus
                    />
                    <div style={{ display: 'flex', gap: '8px', marginTop: '8px' }}>
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        onClick={() => saveNoteEditor(currentCard.id)}
                      >
                        Lưu ghi chú
                      </button>
                      <button
                        type="button"
                        className="btn btn-ghost btn-sm"
                        onClick={() => setEditingNoteId(null)}
                      >
                        Hủy
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="explanation-actions">
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      onClick={() => openNoteEditor(currentCard.id)}
                    >
                      <PenLine size={13} />
                      {personalNotes[currentCard.id]
                        ? 'Sửa ghi chú nhớ'
                        : 'Thêm mẹo nhớ riêng'}
                    </button>
                    {chapterMap[currentCard.chapterId] && (
                      <button
                        type="button"
                        className="btn btn-ghost btn-sm"
                        onClick={() => onOpenChapter(currentCard.chapterId)}
                      >
                        <BookOpen size={13} />
                        Xem lý thuyết {chapterMap[currentCard.chapterId].label}
                      </button>
                    )}
                  </div>
                )}
              </div>

              <div className="flashcard-judge-bar">
                <button
                  type="button"
                  className="btn btn-secondary"
                  style={{ flex: 1 }}
                  onClick={() => handleFlashOutcome(false)}
                >
                  <RotateCcw size={15} />
                  Chưa nhớ — Lặp lại sau
                </button>
                <button
                  type="button"
                  className="btn btn-primary"
                  style={{ flex: 1 }}
                  onClick={() => handleFlashOutcome(true)}
                >
                  <CheckCircle2 size={15} />
                  Đã thuộc thẻ này
                </button>
              </div>
              <div className="shortcut-hint" style={{ textAlign: 'center' }}>
                Phím tắt: <span className="kbd">1</span> hoặc{' '}
                <span className="kbd">←</span> Chưa nhớ ·{' '}
                <span className="kbd">2</span> hoặc{' '}
                <span className="kbd">→</span> Đã thuộc
              </div>
            </div>
          )}
        </div>

        {/* Thanh thao tác nhanh cố định dưới đáy trên mobile */}
        <div className="mobile-quiz-dock">
          {!flashFlipped ? (
            <>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setFlashShowHint((h) => !h)}
              >
                <Lightbulb size={15} />
                {flashShowHint ? 'Ẩn gợi ý' : 'Gợi ý'}
              </button>
              <button
                type="button"
                className="btn btn-primary"
                style={{ flex: 1 }}
                onClick={() => setFlashFlipped(true)}
              >
                <Eye size={15} />
                Hiện đáp án
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                className="btn btn-secondary"
                style={{ flex: 1 }}
                onClick={() => handleFlashOutcome(false)}
              >
                <RotateCcw size={15} />
                Chưa nhớ
              </button>
              <button
                type="button"
                className="btn btn-primary"
                style={{ flex: 1 }}
                onClick={() => handleFlashOutcome(true)}
              >
                <CheckCircle2 size={15} />
                Đã thuộc
              </button>
            </>
          )}
        </div>
      </div>
    );
  }

  // ===== MÀN HÌNH 2B: HOÀN THÀNH VÒNG THẺ GỢI NHỚ =====
  if (stage === 'flashcard-done') {
    return (
      <div className="page-container" style={{ maxWidth: '720px' }}>
        <div className="empty-state" style={{ padding: '44px 28px' }}>
          <CheckCircle2 size={34} />
          <h3>Hoàn thành vòng Gợi nhớ: {sessionTitle}</h3>
          <p>
            Bạn đã vượt qua toàn bộ {flashInitialTotal} thẻ câu hỏi
            {flashRepeatCount > 0
              ? ` (đã lặp lại ${flashRepeatCount} lượt các câu chưa nhớ)`
              : ' ngay trong lượt đầu tiên'}
            . Hãy làm thử trắc nghiệm ngay để kiểm tra độ chắc chắn!
          </p>
          <div style={{ display: 'flex', justifyContent: 'center', gap: '10px', flexWrap: 'wrap' }}>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setStage('setup')}
            >
              Về danh sách phần
            </button>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() =>
                startSessionWithPool(sessionQuestions, sessionTitle, 'practice')
              }
            >
              <Play size={15} />
              Làm trắc nghiệm phần này ngay
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ===== MÀN HÌNH 3: KẾT QUẢ & XEM LẠI CÓ GIẢI THÍCH =====
  if (stage === 'result') {
    const total = sessionQuestions.length;
    const correctCount = sessionQuestions.filter(
      (q) => answers[q.id] === q.correctIndex
    ).length;
    const wrongInSession = sessionQuestions.filter(
      (q) => answers[q.id] !== q.correctIndex
    );
    const score10 = total > 0 ? ((correctCount / total) * 10).toFixed(1) : '0.0';
    const percent = total > 0 ? Math.round((correctCount / total) * 100) : 0;

    const displayedReview =
      reviewFilter === 'wrong' ? wrongInSession : sessionQuestions;

    return (
      <div className="page-container">
        <header className="page-header">
          <div className="eyebrow">
            <span>Kết quả</span>
            <span>·</span>
            <span>{sessionTitle}</span>
          </div>
          <h1 className="page-title">
            Đạt {score10}/10 điểm ({percent}%)
          </h1>
          <p className="page-desc">
            Bạn trả lời đúng {correctCount}/{total} câu trong{' '}
            {formatDuration(elapsedSeconds)}. Xem lại giải thích và mẹo gợi nhớ
            của từng câu bên dưới.
          </p>
        </header>

        <div className="result-summary-grid">
          <div className="stat-card">
            <div className="stat-label">
              <span>Trả lời đúng</span>
              <CheckCircle2 size={15} />
            </div>
            <div className="stat-value">
              {correctCount}/{total}
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-label">
              <span>Chưa đúng / Bỏ trống</span>
              <XCircle size={15} />
            </div>
            <div className="stat-value">{total - correctCount}</div>
          </div>

          <div className="stat-card">
            <div className="stat-label">
              <span>Thời gian hoàn thành</span>
              <Clock size={15} />
            </div>
            <div className="stat-value">{formatDuration(elapsedSeconds)}</div>
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '12px',
            marginBottom: '20px',
          }}
        >
          <div className="tabs-bar" style={{ marginBottom: 0 }}>
            <button
              type="button"
              className={`tab-btn ${reviewFilter === 'all' ? 'active' : ''}`}
              onClick={() => setReviewFilter('all')}
            >
              Tất cả ({total})
            </button>
            <button
              type="button"
              className={`tab-btn ${reviewFilter === 'wrong' ? 'active' : ''}`}
              onClick={() => setReviewFilter('wrong')}
            >
              Câu chưa đúng ({wrongInSession.length})
            </button>
          </div>

          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => setStage('setup')}
            >
              Chọn phần khác
            </button>
            {wrongInSession.length > 0 && (
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() =>
                  startSessionWithPool(
                    wrongInSession,
                    `Gợi nhớ câu sai · ${sessionTitle}`,
                    'flashcard'
                  )
                }
              >
                <Brain size={14} />
                Học gợi nhớ {wrongInSession.length} câu sai
              </button>
            )}
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() =>
                startSessionWithPool(sessionQuestions, sessionTitle, mode)
              }
            >
              <RotateCcw size={14} />
              Làm lại phần này
            </button>
          </div>
        </div>

        {displayedReview.length === 0 ? (
          <div className="empty-state">
            <h3>Không có câu sai nào</h3>
            <p>Bạn đã trả lời chính xác toàn bộ câu hỏi trong phần này.</p>
          </div>
        ) : (
          displayedReview.map((q) => {
            const userAnswer = answers[q.id];
            const isCorrect = userAnswer === q.correctIndex;
            const originalNumber =
              sessionQuestions.findIndex((item) => item.id === q.id) + 1;

            return (
              <div key={q.id} className="review-card">
                <div className="question-meta">
                  <span>
                    Câu {originalNumber}
                    {chapterMap[q.chapterId]
                      ? ` · ${chapterMap[q.chapterId].label}`
                      : ''}
                  </span>
                  <span
                    className={`pill ${isCorrect ? 'pill-success' : 'pill-accent'}`}
                  >
                    {isCorrect
                      ? 'Chính xác'
                      : userAnswer === undefined
                        ? 'Chưa trả lời'
                        : 'Sai đáp án'}
                  </span>
                </div>

                <div
                  style={{
                    fontWeight: 550,
                    fontSize: '15.5px',
                    marginBottom: '12px',
                    lineHeight: 1.55,
                  }}
                >
                  {q.question}
                </div>

                <div className="options-stack">
                  {q.options.map((opt, optIdx) => {
                    const isRightOpt = optIdx === q.correctIndex;
                    const isWrongUserChoice =
                      optIdx === userAnswer && !isRightOpt;
                    let cls = 'option-btn';
                    if (isRightOpt) cls += ' correct';
                    else if (isWrongUserChoice) cls += ' wrong';

                    return (
                      <div
                        key={optIdx}
                        className={cls}
                        style={{ cursor: 'default' }}
                      >
                        <span className="option-key">
                          {OPTION_LABELS[optIdx]}
                        </span>
                        <span>{opt}</span>
                      </div>
                    );
                  })}
                </div>

                <div className="explanation-card">
                  <div className="explanation-card-section">
                    <strong>Giải thích: </strong>
                    {q.explanation}
                  </div>
                  {q.memoryHint && (
                    <div className="memory-inline-note">
                      <Lightbulb size={13} />
                      <span>
                        <strong>Gợi nhớ: </strong>
                        {q.memoryHint}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    );
  }

  // ===== MÀN HÌNH 2C: ĐANG LÀM BÀI (LUYỆN TẬP / THI THỬ) =====
  const answeredCount = Object.keys(answers).length;
  const sessionCorrectCount = sessionQuestions.filter(
    (q) => answers[q.id] === q.correctIndex
  ).length;
  const progressPercent =
    sessionQuestions.length > 0
      ? Math.round((answeredCount / sessionQuestions.length) * 100)
      : 0;

  const isRevealed = mode === 'practice' && currentSelected !== undefined;
  const isFlagged = currentQuestion && flaggedIds.includes(currentQuestion.id);
  const isHintOpen = currentQuestion && Boolean(revealedHints[currentQuestion.id]);
  const isCurrentMastered = currentQuestion && masteredSet.has(currentQuestion.id);

  return (
    <div className="page-container has-mobile-dock">
      <div className="quiz-topbar">
        <button
          type="button"
          className="btn btn-ghost btn-sm"
          onClick={() => setStage('setup')}
        >
          <ArrowLeft size={14} />
          Danh sách phần
        </button>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
          <span className="pill">
            {mode === 'practice' ? 'Luyện tập' : 'Thi thử'}
          </span>
          <span className="pill">
            <Clock size={12} />
            {formatDuration(elapsedSeconds)}
          </span>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={handleSubmitExam}
          >
            {mode === 'practice' ? 'Xem tổng kết' : 'Nộp bài'}
          </button>
        </div>
      </div>

      {/* Thanh tiến trình trực quan trong lúc làm bài */}
      <div className="session-progress">
        <div className="progress-mini-header">
          <span>{sessionTitle}</span>
          <strong>
            Đã làm {answeredCount}/{sessionQuestions.length} ({progressPercent}%)
            {mode === 'practice' && answeredCount > 0
              ? ` · Đúng ${sessionCorrectCount}/${answeredCount}`
              : ''}
          </strong>
        </div>
        <div className="progress-track">
          <div
            className="progress-fill"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      <div className="quiz-workspace">
        <div className="question-card">
          <div className="question-meta">
            <span>
              Câu {currentIndex + 1} / {sessionQuestions.length}
              {chapterMap[currentQuestion.chapterId]
                ? ` · ${chapterMap[currentQuestion.chapterId].label}`
                : ''}
            </span>
            <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
              {mode === 'practice' && !isRevealed && !isHintOpen && (
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={() =>
                    setRevealedHints((prev) => ({
                      ...prev,
                      [currentQuestion.id]: true,
                    }))
                  }
                  title="Xem gợi ý từ khóa (phím H)"
                >
                  <Lightbulb size={14} />
                  Gợi ý
                </button>
              )}
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={handleToggleFlag}
                style={{
                  color: isFlagged ? 'var(--accent)' : undefined,
                }}
              >
                <Flag size={14} fill={isFlagged ? 'currentColor' : 'none'} />
                {isFlagged ? 'Đã gắn cờ' : 'Đánh dấu'}
              </button>
            </div>
          </div>

          <h2 className="question-text">{currentQuestion.question}</h2>

          {/* Gợi ý gợi nhớ mở trước khi trả lời */}
          {mode === 'practice' && isHintOpen && !isRevealed && (
            <div className="hint-box">
              <div className="hint-box-title">
                <Lightbulb size={14} />
                Gợi ý gợi nhớ
              </div>
              <p>{currentQuestion.memoryHint}</p>
              {personalNotes[currentQuestion.id] && (
                <p style={{ marginTop: '6px' }}>
                  <strong>Ghi chú của bạn:</strong>{' '}
                  {personalNotes[currentQuestion.id]}
                </p>
              )}
            </div>
          )}

          <div className="options-stack">
            {currentQuestion.options.map((option, idx) => {
              let optionClass = 'option-btn';
              if (isRevealed) {
                if (idx === currentQuestion.correctIndex) {
                  optionClass += ' correct';
                } else if (idx === currentSelected) {
                  optionClass += ' wrong';
                }
              } else if (idx === currentSelected) {
                optionClass += ' selected';
              }

              return (
                <button
                  key={idx}
                  type="button"
                  className={optionClass}
                  disabled={isRevealed}
                  onClick={() => handleSelectOption(idx)}
                >
                  <span className="option-key">{OPTION_LABELS[idx]}</span>
                  <span>{option}</span>
                </button>
              );
            })}
          </div>

          {/* Giải thích chi tiết + Mẹo gợi nhớ phía dưới đáp án */}
          {isRevealed && (
            <div className="explanation-card">
              <div className="explanation-card-status">
                {currentSelected === currentQuestion.correctIndex ? (
                  <span className="pill pill-success">
                    <CheckCircle2 size={12} />
                    Chính xác
                  </span>
                ) : (
                  <span className="pill pill-accent">
                    <XCircle size={12} />
                    Chưa đúng · Đáp án đúng là{' '}
                    {OPTION_LABELS[currentQuestion.correctIndex]}
                  </span>
                )}

                <button
                  type="button"
                  className={`btn btn-ghost btn-sm`}
                  onClick={() =>
                    onSetMastered(currentQuestion.id, !isCurrentMastered)
                  }
                >
                  <Brain size={13} />
                  {isCurrentMastered ? 'Đã đánh dấu thuộc' : 'Đánh dấu đã thuộc'}
                </button>
              </div>

              <div className="explanation-card-section">
                <strong>Giải thích: </strong>
                {currentQuestion.explanation}
              </div>

              {currentQuestion.memoryHint && (
                <div className="memory-inline-note">
                  <Lightbulb size={14} />
                  <span>
                    <strong>Mẹo gợi nhớ: </strong>
                    {currentQuestion.memoryHint}
                  </span>
                </div>
              )}

              {personalNotes[currentQuestion.id] &&
                editingNoteId !== currentQuestion.id && (
                  <div className="memory-inline-note">
                    <PenLine size={14} />
                    <span>
                      <strong>Ghi chú của bạn: </strong>
                      {personalNotes[currentQuestion.id]}
                    </span>
                  </div>
                )}

              {editingNoteId === currentQuestion.id ? (
                <div className="note-editor">
                  <input
                    type="text"
                    className="search-input"
                    style={{ paddingLeft: '12px' }}
                    placeholder="Nhập mẹo ghi nhớ riêng của bạn..."
                    value={noteDraft}
                    onChange={(e) => setNoteDraft(e.target.value)}
                    autoFocus
                  />
                  <div style={{ display: 'flex', gap: '8px', marginTop: '8px' }}>
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      onClick={() => saveNoteEditor(currentQuestion.id)}
                    >
                      Lưu ghi chú
                    </button>
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      onClick={() => setEditingNoteId(null)}
                    >
                      Hủy
                    </button>
                  </div>
                </div>
              ) : (
                <div className="explanation-actions">
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={() => openNoteEditor(currentQuestion.id)}
                  >
                    <PenLine size={13} />
                    {personalNotes[currentQuestion.id]
                      ? 'Sửa ghi chú cá nhân'
                      : 'Thêm ghi chú gợi nhớ'}
                  </button>

                  {chapterMap[currentQuestion.chapterId] && (
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      onClick={() => onOpenChapter(currentQuestion.chapterId)}
                    >
                      <BookOpen size={13} />
                      Xem lại {chapterMap[currentQuestion.chapterId].label}
                    </button>
                  )}
                </div>
              )}
            </div>
          )}

          <div className="question-footer">
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              disabled={currentIndex === 0}
              onClick={() => {
                setCurrentIndex((i) => i - 1);
                setEditingNoteId(null);
              }}
            >
              <ArrowLeft size={14} />
              Câu trước
            </button>

            {currentIndex < sessionQuestions.length - 1 ? (
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => {
                  setCurrentIndex((i) => i + 1);
                  setEditingNoteId(null);
                }}
              >
                Câu tiếp theo
                <ArrowRight size={14} />
              </button>
            ) : (
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={handleSubmitExam}
              >
                Hoàn thành & Xem điểm
              </button>
            )}
          </div>
        </div>

        <aside className="quiz-sidebar-panel">
          <div className="progress-mini-header">
            <span>Bản đồ câu hỏi</span>
            <strong>
              {answeredCount}/{sessionQuestions.length}
            </strong>
          </div>

          <div className="q-grid">
            {sessionQuestions.map((q, idx) => {
              const ans = answers[q.id];
              const isCurrent = idx === currentIndex;
              let dotClass = 'q-dot';

              if (isCurrent) dotClass += ' current';
              if (flaggedIds.includes(q.id)) dotClass += ' flagged';

              if (ans !== undefined) {
                if (mode === 'practice') {
                  dotClass += ans === q.correctIndex ? ' correct' : ' wrong';
                } else {
                  dotClass += ' answered';
                }
              }

              return (
                <button
                  key={q.id}
                  type="button"
                  className={dotClass}
                  onClick={() => {
                    setCurrentIndex(idx);
                    setEditingNoteId(null);
                  }}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>

          <div className="shortcut-hint">
            Phím tắt: <span className="kbd">A</span>–<span className="kbd">D</span>{' '}
            chọn đáp án, <span className="kbd">←</span>{' '}
            <span className="kbd">→</span> chuyển câu
            {mode === 'practice' ? (
              <>
                , <span className="kbd">H</span> mở gợi ý.
              </>
            ) : (
              '.'
            )}
          </div>
        </aside>
      </div>

      {/* Thanh điều hướng cố định phía dưới trên mobile — chuyển câu ngay không cần cuộn */}
      <div className="mobile-quiz-dock">
        <button
          type="button"
          className="btn btn-secondary"
          disabled={currentIndex === 0}
          onClick={() => {
            setCurrentIndex((i) => i - 1);
            setEditingNoteId(null);
          }}
        >
          <ArrowLeft size={15} />
          Trước
        </button>

        {mode === 'practice' && !isRevealed ? (
          <button
            type="button"
            className="btn btn-ghost"
            onClick={() =>
              setRevealedHints((prev) => ({
                ...prev,
                [currentQuestion.id]: !prev[currentQuestion.id],
              }))
            }
          >
            <Lightbulb size={15} />
            {isHintOpen ? 'Ẩn gợi ý' : 'Gợi ý'}
          </button>
        ) : (
          <span className="mobile-dock-counter">
            {currentIndex + 1}/{sessionQuestions.length}
          </span>
        )}

        {currentIndex < sessionQuestions.length - 1 ? (
          <button
            type="button"
            className="btn btn-primary"
            style={{ flex: 1 }}
            onClick={() => {
              setCurrentIndex((i) => i + 1);
              setEditingNoteId(null);
            }}
          >
            Câu tiếp
            <ArrowRight size={15} />
          </button>
        ) : (
          <button
            type="button"
            className="btn btn-primary"
            style={{ flex: 1 }}
            onClick={handleSubmitExam}
          >
            {mode === 'practice' ? 'Xem tổng kết' : 'Nộp bài'}
          </button>
        )}
      </div>
    </div>
  );
}
