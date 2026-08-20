import { useState, useEffect, useCallback, useRef } from 'react';
import { getItems, ingestItem, deleteItem } from '../services/api';

const PAGE_SIZE = 20;

export function useItems(onError) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const loadingMoreRef = useRef(false);

  const fetchItems = useCallback(async (pageNum = 1) => {
    if (pageNum > 1) {
      if (loadingMoreRef.current) return;
      loadingMoreRef.current = true;
    }
    setLoading(true);
    setError(null);
    try {
      const data = await getItems(pageNum, PAGE_SIZE);
      if (pageNum === 1) {
        setItems(data.items);
      } else {
        setItems((prev) => [...prev, ...data.items]);
      }
      setHasMore(data.page < data.totalPages);
      setPage(data.page);
    } catch (err) {
      setError(err.message);
      if (onError) onError(err.message);
    } finally {
      setLoading(false);
      loadingMoreRef.current = false;
    }
  }, [onError]);

  const addItem = useCallback(async (data) => {
    setError(null);
    try {
      const item = await ingestItem(data);
      setItems((prev) => [item, ...prev]);
      return item;
    } catch (err) {
      setError(err.message);
      if (onError) onError(err.message);
      throw err;
    }
  }, [onError]);

  const removeItem = useCallback(async (id) => {
    setError(null);
    try {
      await deleteItem(id);
      setItems((prev) => prev.filter((item) => item.id !== id));
    } catch (err) {
      setError(err.message);
      if (onError) onError(err.message);
      throw err;
    }
  }, [onError]);

  const loadMore = useCallback(() => {
    if (!loading && hasMore) {
      fetchItems(page + 1);
    }
  }, [loading, hasMore, page, fetchItems]);

  const refreshItems = useCallback(() => fetchItems(1), [fetchItems]);

  useEffect(() => {
    fetchItems(1);
  }, [fetchItems]);

  return { items, loading, error, addItem, removeItem, refreshItems, hasMore, loadMore };
}
