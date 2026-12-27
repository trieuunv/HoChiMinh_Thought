import {
  LayoutGrid,
  BookOpen,
  Star,
  CheckSquare,
  Bookmark,
  Moon,
  Sun,
  Check,
  X,
} from 'lucide-react';

export function Sidebar({
  activeTab,
  onSelectTab,
  chapters,
  activeChapterId,
  onSelectChapter,
  highlightChapters,
  activeHighlightId,
  onSelectHighlight,
  completedChapters,
  bookmarksCount,
  wrongQuestionsCount,
  totalQuestionsCount,
  theme,
  onToggleTheme,
  mobileOpen,
  onCloseMobile,
}) {
  const progressPercent =
    chapters.length > 0
      ? Math.round((completedChapters.length / chapters.length) * 100)
      : 0;

  const isHighlightMode = activeTab === 'highlights';
  const sidebarItems = isHighlightMode ? highlightChapters : chapters;

  const handleNav = (tab) => {
    onSelectTab(tab);
    onCloseMobile();
  };

  const handleItemClick = (itemId) => {
    if (isHighlightMode) {
      onSelectHighlight(itemId);
      onSelectTab('highlights');
    } else {
      onSelectChapter(itemId);
      onSelectTab('theory');
    }
    onCloseMobile();
  };

  return (
    <>
      <div
        className={`sidebar-backdrop ${mobileOpen ? 'open' : ''}`}
        onClick={onCloseMobile}
      />

      <aside className={`sidebar ${mobileOpen ? 'open' : ''}`}>
        <div className="sidebar-header">
          <div className="brand">
            <div className="brand-mark">TT</div>
            <div className="brand-text">
              <div className="brand-title">Tư tưởng HCM</div>
              <div className="brand-subtitle">Học tập & Ôn luyện</div>
            </div>
          </div>
          {mobileOpen && (
            <button
              type="button"
              className="icon-btn"
              onClick={onCloseMobile}
              aria-label="Đóng menu"
            >
              <X size={16} />
            </button>
          )}
        </div>

        <div className="sidebar-scroll">
          <div className="nav-section">
            <div className="nav-label">Điều hướng</div>
            <button
              type="button"
              className={`nav-item ${activeTab === 'dashboard' ? 'active' : ''}`}
              onClick={() => handleNav('dashboard')}
            >
              <LayoutGrid size={16} />
              <span className="nav-item-text">Tổng quan</span>
            </button>

            <button
              type="button"
              className={`nav-item ${activeTab === 'theory' ? 'active' : ''}`}
              onClick={() => handleNav('theory')}
            >
              <BookOpen size={16} />
              <span className="nav-item-text">Lý thuyết</span>
              <span className="nav-badge">{chapters.length}</span>
            </button>

            <button
              type="button"
              className={`nav-item ${activeTab === 'highlights' ? 'active' : ''}`}
              onClick={() => handleNav('highlights')}
            >
              <Star size={16} />
              <span className="nav-item-text">Trọng tâm</span>
              <span className="nav-badge">{highlightChapters.length}</span>
            </button>

            <button
              type="button"
              className={`nav-item ${activeTab === 'quiz' ? 'active' : ''}`}
              onClick={() => handleNav('quiz')}
            >
              <CheckSquare size={16} />
              <span className="nav-item-text">Trắc nghiệm</span>
              <span className="nav-badge">{totalQuestionsCount}</span>
            </button>

            <button
              type="button"
              className={`nav-item ${activeTab === 'saved' ? 'active' : ''}`}
              onClick={() => handleNav('saved')}
            >
              <Bookmark size={16} />
              <span className="nav-item-text">Đã lưu & Câu sai</span>
              {bookmarksCount + wrongQuestionsCount > 0 && (
                <span className="nav-badge">
                  {bookmarksCount + wrongQuestionsCount}
                </span>
              )}
            </button>
          </div>

          <div className="nav-section">
            <div className="nav-label">
              {isHighlightMode ? 'Mục lục Trọng tâm' : 'Mục lục chương'}
            </div>
            {sidebarItems.map((item) => {
              const isDone =
                !isHighlightMode && completedChapters.includes(item.id);
              const isCurrent = isHighlightMode
                ? activeHighlightId === item.id
                : activeTab === 'theory' && activeChapterId === item.id;

              return (
                <button
                  key={item.id}
                  type="button"
                  className={`nav-item chapter-nav-item ${isCurrent ? 'active' : ''}`}
                  onClick={() => handleItemClick(item.id)}
                  title={item.title}
                >
                  <span className={`chapter-index ${isDone ? 'done' : ''}`}>
                    {isDone ? (
                      <Check size={12} strokeWidth={2.5} />
                    ) : (
                      item.shortBadge || item.number
                    )}
                  </span>
                  <span className="nav-item-text">
                    {item.shortTitle || item.title}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="sidebar-footer">
          <div>
            <div className="progress-mini-header">
              <span>Tiến độ lý thuyết</span>
              <strong>{progressPercent}%</strong>
            </div>
            <div className="progress-track">
              <div
                className="progress-fill"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>

          <button
            type="button"
            className="theme-toggle"
            onClick={onToggleTheme}
          >
            <span>{theme === 'light' ? 'Giao diện tối' : 'Giao diện sáng'}</span>
            {theme === 'light' ? <Moon size={14} /> : <Sun size={14} />}
          </button>
        </div>
      </aside>
    </>
  );
}
