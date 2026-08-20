import { useState, useCallback, useRef, useEffect } from 'react';
import { queryContent } from '../services/api';

export function useQuery(onError) {
  const [answer, setAnswer] = useState(null);
  const [sources, setSources] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const abortRef = useRef(null);

  useEffect(() => {
    return () => {
      if (abortRef.current) abortRef.current.abort();
    };
  }, []);

  const askQuestion = useCallback(async (question) => {
    if (abortRef.current) abortRef.current.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setLoading(true);
    setError(null);
    setAnswer(null);
    setSources([]);
    try {
      const result = await queryContent(question);
      if (!controller.signal.aborted) {
        setAnswer(result.answer);
        setSources(result.sources || []);
      }
    } catch (err) {
      if (err.name !== 'AbortError' && !controller.signal.aborted) {
        setError(err.message);
        if (onError) onError(err.message);
      }
    } finally {
      if (!controller.signal.aborted) {
        setLoading(false);
      }
    }
  }, [onError]);

  const reset = useCallback(() => {
    if (abortRef.current) abortRef.current.abort();
    setAnswer(null);
    setSources([]);
    setError(null);
  }, []);

  return { answer, sources, loading, error, askQuestion, reset };
}
