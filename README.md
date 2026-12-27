# Ho Chi Minh Thought — Study & Practice Web App

A minimalist learning and exam-preparation web application built with **React + Vite** and the **Inter** typeface. It dynamically loads lecture-based chapter theory, key study highlights (quotes, historical conferences, notable works), and an interactive multiple-choice question bank with explanations, progress tracking, and a **Flashcard Memory Aid** mode.

## Features

- **Core Theory (6 Chapters from Lecture Slides):** Dynamically loaded from `public/lithuyet.md`. Includes a sticky Table of Contents, full-text search, adjustable reading font size (`A-` / `A` / `A+`), section bookmarks, and chapter completion tracking.
- **Key Highlights (Summaries, Quotes & Works):** Dynamically loaded from `public/trongtam.md`. Consolidates concise chapter summaries, famous quotations, key historical conferences, the 1911–1920 journey, and major works (*Le Procès de la colonisation française*, *Đường Kách Mệnh*, *Prison Diary*, *Declaration of Independence 1945*).
- **Interactive Multiple-Choice Quizzes (736 Questions across 25 Parts):** Dynamically loaded from `public/quizzes.json`, organized into **2 VKU Focus Sets** and **23 Chapter/Topic Sets**:
  - **Practice Mode with Explanations:** Includes an optional keyword memory hint (`H`) before answering, instant feedback with detailed explanations underneath, memory cues, and quick links back to the corresponding theory chapter.
  - **Flashcard Memory Mode:** Flip cards (`Space`) for active recall. Cards marked *"Not yet"* automatically re-enter the queue until mastered.
  - **Timed Exam Mode:** Simulates real tests with a timer, question navigator, question flagging, 10-point grading, and full post-exam explanation review.
  - **Progress Tracking & Personal Notes:** Persists per-part progress, wrong-answer review lists, saved bookmarks, and custom personal memory notes in `localStorage`.
- **Minimalist Design:** Clean, distraction-free UI with **Light / Dark** theme toggle and full mobile responsiveness.

## Tech Stack

- **React 19** + **Vite 6**
- **Inter** (`@fontsource/inter` with Vietnamese subset support)
- **Lucide React** (minimalist icons)
- **LocalStorage** for client-side progress persistence

## Project Structure

```text
├── documents/                  # Source study materials (.pptx slides, theory docs, MCQ banks)
├── public/
│   ├── lithuyet.md             # Consolidated 6-chapter core theory (dynamically loaded)
│   ├── trongtam.md             # Consolidated highlights, quotes & works (dynamically loaded)
│   └── quizzes.json            # 736 multiple-choice questions split into 25 parts (dynamically loaded)
├── src/
│   ├── components/             # DashboardView, TheoryView, QuizView, SavedView, Sidebar
│   ├── hooks/                  # useTheoryData, useQuizData, useLocalStorage
│   ├── styles/                 # Minimalist Light/Dark design system
│   └── utils/                  # Dynamic Markdown parser & inline renderer
├── index.html
├── package.json
└── vite.config.js
```

## Getting Started

```bash
# Install dependencies
npm install

# Start development server (default: http://localhost:5173)
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

## Updating Study Content (No Code Changes Required)

- **Core Theory:** Edit `public/lithuyet.md` directly.
- **Key Highlights:** Edit `public/trongtam.md` directly.
- **Quiz Bank:** Edit `public/quizzes.json` directly.
