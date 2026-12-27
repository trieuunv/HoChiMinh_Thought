import { useEffect, useMemo, useRef, useState } from 'react';
import { Menu, RefreshCw } from 'lucide-react';
import { useLocalStorage } from './hooks/useLocalStorage';
import { useTheoryData } from './hooks/useTheoryData';
import { useQuizData } from './hooks/useQuizData';
import { Sidebar } from './components/Sidebar';
import { DashboardView } from './components/DashboardView';
import { TheoryView } from './components/TheoryView';
import { QuizView } from './components/QuizView';
import { SavedView } from './components/SavedView';

export function App() {
  const {
    chapters,
    loading: theoryLoading,
    error: theoryError,
    reload: reloadTheory,
    sourceUrl: theorySourceUrl,
  } = useTheoryData('lithuyet.md');

  const {
    chapters: highlightChapters,
    loading: highlightLoading,
    error: highlightError,
    reload: reloadHighlights,
    sourceUrl: highlightSourceUrl,
  } = useTheoryData('trongtam.md');

  const {
    parts: quizParts,
    questions,
    loading: quizLoading,
    error: quizError,
    reload: reloadQuizzes,
  } = useQuizData();

  const [activeTab, setActiveTab] = useState('dashboard');
  const [activeChapterId, setActiveChapterId] = useState('');
  const [activeHighlightId, setActiveHighlightId] = useState('');
  const [quizInitialFilter, setQuizInitialFilter] = useState(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const pendingScrollSectionRef = useRef(null);

  const [theme, setTheme] = useLocalStorage('tthcm-theme', 'light');
  const [completedChapters, setCompletedChapters] = useLocalStorage(
    'tthcm-completed-chapters',
    []
  );
  const [completedHighlights, setCompletedHighlights] = useLocalStorage(
    'tthcm-completed-highlights',
    []
  );
  const [bookmarks, setBookmarks] = useLocalStorage('tthcm-bookmarks', []);
  const [answeredStatus, setAnsweredStatus] = useLocalStorage(
    'tthcm-answered-status',
    {}
  );
  const [masteredIds, setMasteredIds] = useLocalStorage(
    'tthcm-mastered-questions',
    []
  );
  const [personalNotes, setPersonalNotes] = useLocalStorage(
    'tthcm-personal-notes',
    {}
  );
  const [quizStats, setQuizStats] = useLocalStorage('tthcm-quiz-stats', {
    totalAnswered: 0,
    totalCorrect: 0,
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  // Luôn cuộn về đầu trang khi chuyển tab hoặc chuyển chương/phần trọng tâm
  useEffect(() => {
    if (pendingScrollSectionRef.current) {
      const targetId = pendingScrollSectionRef.current;
      pendingScrollSectionRef.current = null;
      requestAnimationFrame(() => {
        setTimeout(() => {
          const el = document.getElementById(targetId);
          if (el) {
            el.scrollIntoView({ behavior: 'smooth', block: 'start' });
          } else {
            window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
          }
        }, 60);
      });
      return;
    }
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
  }, [activeTab, activeChapterId, activeHighlightId]);

  useEffect(() => {
    if (
      chapters.length > 0 &&
      (!activeChapterId || !chapters.some((c) => c.id === activeChapterId))
    ) {
      setActiveChapterId(chapters[0].id);
    }
  }, [chapters, activeChapterId]);

  useEffect(() => {
    if (
      highlightChapters.length > 0 &&
      (!activeHighlightId ||
        !highlightChapters.some((c) => c.id === activeHighlightId))
    ) {
      setActiveHighlightId(highlightChapters[0].id);
    }
  }, [highlightChapters, activeHighlightId]);

  const validCompletedChapters = useMemo(() => {
    const validIds = new Set(chapters.map((c) => c.id));
    return completedChapters.filter((id) => validIds.has(id));
  }, [chapters, completedChapters]);

  const validCompletedHighlights = useMemo(() => {
    const validIds = new Set(highlightChapters.map((c) => c.id));
    return completedHighlights.filter((id) => validIds.has(id));
  }, [highlightChapters, completedHighlights]);

  const wrongQuestionIds = useMemo(() => {
    const validIds = new Set(questions.map((q) => q.id));
    return Object.entries(answeredStatus)
      .filter(([id, status]) => status === 'wrong' && validIds.has(id))
      .map(([id]) => id);
  }, [answeredStatus, questions]);

  const correctQuestionCount = useMemo(() => {
    const validIds = new Set(questions.map((q) => q.id));
    return Object.entries(answeredStatus).filter(
      ([id, status]) => status === 'correct' && validIds.has(id)
    ).length;
  }, [answeredStatus, questions]);

  const questionsCountByChapter = useMemo(() => {
    const counts = {};
    questions.forEach((q) => {
      counts[q.chapterId] = (counts[q.chapterId] || 0) + 1;
    });
    return counts;
  }, [questions]);

  const handleToggleCompleteChapter = (chapterId) => {
    setCompletedChapters((prev) =>
      prev.includes(chapterId)
        ? prev.filter((id) => id !== chapterId)
        : [...prev, chapterId]
    );
  };

  const handleToggleCompleteHighlight = (highlightId) => {
    setCompletedHighlights((prev) =>
      prev.includes(highlightId)
        ? prev.filter((id) => id !== highlightId)
        : [...prev, highlightId]
    );
  };

  const handleToggleBookmark = (bookmarkKey) => {
    setBookmarks((prev) =>
      prev.includes(bookmarkKey)
        ? prev.filter((k) => k !== bookmarkKey)
        : [...prev, bookmarkKey]
    );
  };

  const handleRecordAnswer = (questionId, isCorrect) => {
    setQuizStats((prev) => ({
      totalAnswered: prev.totalAnswered + 1,
      totalCorrect: prev.totalCorrect + (isCorrect ? 1 : 0),
    }));

    setAnsweredStatus((prev) => ({
      ...prev,
      [questionId]: isCorrect ? 'correct' : 'wrong',
    }));
  };

  const handleSetMastered = (questionId, mastered) => {
    setMasteredIds((prev) => {
      if (mastered) {
        return prev.includes(questionId) ? prev : [...prev, questionId];
      }
      return prev.filter((id) => id !== questionId);
    });
  };

  const handleSavePersonalNote = (questionId, noteText) => {
    setPersonalNotes((prev) => {
      const next = { ...prev };
      const cleaned = noteText.trim();
      if (cleaned) {
        next[questionId] = cleaned;
      } else {
        delete next[questionId];
      }
      return next;
    });
  };

  const handleRemoveWrongQuestion = (questionId) => {
    setAnsweredStatus((prev) => {
      const next = { ...prev };
      delete next[questionId];
      return next;
    });
  };

  const handleOpenChapter = (chapterId) => {
    if (chapters.some((c) => c.id === chapterId)) {
      setActiveChapterId(chapterId);
      setActiveTab('theory');
    } else if (highlightChapters.some((c) => c.id === chapterId)) {
      setActiveHighlightId(chapterId);
      setActiveTab('highlights');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenHighlights = (highlightId) => {
    if (highlightId) setActiveHighlightId(highlightId);
    setActiveTab('highlights');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleJumpToSection = (sourceTab, chapterId, sectionId) => {
    pendingScrollSectionRef.current = sectionId;
    if (sourceTab === 'highlights') {
      if (activeTab === 'highlights' && activeHighlightId === chapterId) {
        pendingScrollSectionRef.current = null;
        const el = document.getElementById(sectionId);
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        return;
      }
      setActiveHighlightId(chapterId);
      setActiveTab('highlights');
    } else {
      if (activeTab === 'theory' && activeChapterId === chapterId) {
        pendingScrollSectionRef.current = null;
        const el = document.getElementById(sectionId);
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        return;
      }
      setActiveChapterId(chapterId);
      setActiveTab('theory');
    }
  };

  const handleOpenQuizWithFilter = (filterValue) => {
    setQuizInitialFilter(filterValue);
    setActiveTab('quiz');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const isLoading =
    (theoryLoading && chapters.length === 0) ||
    (highlightLoading && highlightChapters.length === 0) ||
    (quizLoading && questions.length === 0);

  return (
    <div className="app-shell">
      <Sidebar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        chapters={chapters}
        activeChapterId={activeChapterId}
        onSelectChapter={setActiveChapterId}
        highlightChapters={highlightChapters}
        activeHighlightId={activeHighlightId}
        onSelectHighlight={setActiveHighlightId}
        completedChapters={validCompletedChapters}
        bookmarksCount={bookmarks.length}
        wrongQuestionsCount={wrongQuestionIds.length}
        totalQuestionsCount={questions.length}
        theme={theme}
        onToggleTheme={() =>
          setTheme((prev) => (prev === 'light' ? 'dark' : 'light'))
        }
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="main-area">
        <header className="mobile-header">
          <div className="brand">
            <div className="brand-mark">TT</div>
            <div className="brand-title">Tư tưởng HCM</div>
          </div>
          <button
            type="button"
            className="icon-btn"
            onClick={() => setMobileMenuOpen(true)}
            aria-label="Mở menu điều hướng"
          >
            <Menu size={18} />
          </button>
        </header>

        <main>
          {isLoading ? (
            <div className="page-container">
              <div className="empty-state">
                <h3>Đang tải dữ liệu học tập...</h3>
                <p>
                  Đang nạp lý thuyết từ <code>public/lithuyet.md</code>, trọng
                  tâm từ <code>public/trongtam.md</code> và trắc nghiệm từ{' '}
                  <code>public/quizzes.json</code>.
                </p>
              </div>
            </div>
          ) : (theoryError && chapters.length === 0) ||
            (highlightError && highlightChapters.length === 0) ||
            (quizError && questions.length === 0) ? (
            <div className="page-container">
              <div className="empty-state">
                <h3>Không thể tải dữ liệu</h3>
                <p>{theoryError || highlightError || quizError}</p>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => {
                    reloadTheory();
                    reloadHighlights();
                    reloadQuizzes();
                  }}
                >
                  <RefreshCw size={14} />
                  Thử tải lại
                </button>
              </div>
            </div>
          ) : (
            <>
              {activeTab === 'dashboard' && (
                <DashboardView
                  chapters={chapters}
                  highlightChapters={highlightChapters}
                  quizParts={quizParts}
                  questions={questions}
                  completedChapters={validCompletedChapters}
                  correctQuestionCount={correctQuestionCount}
                  masteredCount={masteredIds.length}
                  quizStats={quizStats}
                  wrongQuestionIds={wrongQuestionIds}
                  onOpenChapter={handleOpenChapter}
                  onOpenHighlights={handleOpenHighlights}
                  onStartQuizForChapter={handleOpenQuizWithFilter}
                  onGoToQuiz={() => setActiveTab('quiz')}
                  onGoToSaved={() => setActiveTab('saved')}
                />
              )}

              {activeTab === 'theory' && (
                <TheoryView
                  chapters={chapters}
                  activeChapterId={activeChapterId}
                  onSelectChapter={setActiveChapterId}
                  completedChapters={validCompletedChapters}
                  onToggleCompleteChapter={handleToggleCompleteChapter}
                  bookmarks={bookmarks}
                  onToggleBookmark={handleToggleBookmark}
                  bookmarkNamespace="theory"
                  sectionBadge="Cốt lõi bài giảng"
                  questionsCountByChapter={questionsCountByChapter}
                  onStartQuizForChapter={handleOpenQuizWithFilter}
                  sourceUrl={theorySourceUrl}
                />
              )}

              {activeTab === 'highlights' && (
                <TheoryView
                  chapters={highlightChapters}
                  activeChapterId={activeHighlightId}
                  onSelectChapter={setActiveHighlightId}
                  completedChapters={validCompletedHighlights}
                  onToggleCompleteChapter={handleToggleCompleteHighlight}
                  bookmarks={bookmarks}
                  onToggleBookmark={handleToggleBookmark}
                  bookmarkNamespace="highlights"
                  sectionBadge="Trọng tâm & Trích dẫn"
                  questionsCountByChapter={questionsCountByChapter}
                  onStartQuizForChapter={handleOpenQuizWithFilter}
                  sourceUrl={highlightSourceUrl}
                  showChapterSwitcher
                />
              )}

              {activeTab === 'quiz' && (
                <QuizView
                  chapters={chapters}
                  parts={quizParts}
                  questions={questions}
                  answeredStatus={answeredStatus}
                  masteredIds={masteredIds}
                  wrongQuestionIds={wrongQuestionIds}
                  personalNotes={personalNotes}
                  initialFilter={quizInitialFilter}
                  onClearInitialFilter={() => setQuizInitialFilter(null)}
                  onRecordAnswer={handleRecordAnswer}
                  onSetMastered={handleSetMastered}
                  onSavePersonalNote={handleSavePersonalNote}
                  onOpenChapter={handleOpenChapter}
                />
              )}

              {activeTab === 'saved' && (
                <SavedView
                  chapters={chapters}
                  highlightChapters={highlightChapters}
                  questions={questions}
                  bookmarks={bookmarks}
                  wrongQuestionIds={wrongQuestionIds}
                  personalNotes={personalNotes}
                  onToggleBookmark={handleToggleBookmark}
                  onRemoveWrongQuestion={handleRemoveWrongQuestion}
                  onJumpToSection={handleJumpToSection}
                  onPracticeWrongQuestions={() =>
                    handleOpenQuizWithFilter('__start_wrong__')
                  }
                />
              )}
            </>
          )}
        </main>
      </div>
    </div>
  );
}

export default App;
