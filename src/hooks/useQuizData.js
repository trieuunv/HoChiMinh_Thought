import { useCallback, useEffect, useState } from 'react';

const QUIZ_FILE_PATH = `${import.meta.env.BASE_URL}quizzes.json`;

export function useQuizData() {
  const [parts, setParts] = useState([]);
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadQuizzes = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(QUIZ_FILE_PATH, { cache: 'no-cache' });
      if (!response.ok) {
        throw new Error(`Không thể tải ngân hàng trắc nghiệm (HTTP ${response.status}).`);
      }
      const data = await response.json();
      setParts(Array.isArray(data.parts) ? data.parts : []);
      setQuestions(Array.isArray(data.questions) ? data.questions : []);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Lỗi không xác định khi tải dữ liệu trắc nghiệm.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadQuizzes();
  }, [loadQuizzes]);

  return {
    parts,
    questions,
    loading,
    error,
    reload: loadQuizzes,
    sourceUrl: QUIZ_FILE_PATH,
  };
}
