import { useCallback, useEffect, useState } from 'react';
import { parseTheoryMarkdown } from '../utils/parseTheoryMarkdown';

export function useTheoryData(fileName = 'lithuyet.md') {
  const filePath = `${import.meta.env.BASE_URL}${fileName}`;
  const [chapters, setChapters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadTheory = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(filePath, { cache: 'no-cache' });
      if (!response.ok) {
        throw new Error(`Không thể tải file ${fileName} (HTTP ${response.status}).`);
      }
      const markdownText = await response.text();
      const parsed = parseTheoryMarkdown(markdownText);
      setChapters(parsed);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : `Lỗi không xác định khi tải ${fileName}.`
      );
    } finally {
      setLoading(false);
    }
  }, [fileName, filePath]);

  useEffect(() => {
    loadTheory();
  }, [loadTheory]);

  return {
    chapters,
    loading,
    error,
    reload: loadTheory,
    sourceUrl: filePath,
  };
}
