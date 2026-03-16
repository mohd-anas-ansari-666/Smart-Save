/**
 * useItems Hook
 * Manages item state: fetching, creating, updating, deleting, and searching.
 */

import { useState, useCallback, useRef } from "react";
import { itemsAPI } from "../services/api";

export const useItems = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchLoading, setSearchLoading] = useState(false);
  const [error, setError] = useState(null);
  const [pagination, setPagination] = useState(null);
  const [isSearchMode, setIsSearchMode] = useState(false);

  const searchDebounceRef = useRef(null);

  // ── Fetch items ────────────────────────────────────────────────────────────
  const fetchItems = useCallback(async (params = {}) => {
    setLoading(true);
    setError(null);
    setIsSearchMode(false);
    try {
      const { data } = await itemsAPI.getAll(params);
      setItems(data.items);
      setPagination(data.pagination);
    } catch (err) {
      setError(err.response?.data?.error || "Failed to load items");
    } finally {
      setLoading(false);
    }
  }, []);

  // ── Search items (debounced) ───────────────────────────────────────────────
  const searchItems = useCallback((query, params = {}) => {
    if (searchDebounceRef.current) clearTimeout(searchDebounceRef.current);

    if (!query.trim()) {
      fetchItems();
      return;
    }

    setSearchLoading(true);
    setIsSearchMode(true);

    searchDebounceRef.current = setTimeout(async () => {
      try {
        const { data } = await itemsAPI.search({ q: query, ...params });
        setItems(data.items);
        setPagination(data.pagination);
        setError(null);
      } catch (err) {
        setError(err.response?.data?.error || "Search failed");
      } finally {
        setSearchLoading(false);
      }
    }, 300);
  }, [fetchItems]);

  // ── Create item ────────────────────────────────────────────────────────────
  const createItem = useCallback(async (formData) => {
    const { data } = await itemsAPI.create(formData);
    // Prepend new item (newest first)
    setItems((prev) => [data.item, ...prev]);
    return data.item;
  }, []);

  // ── Toggle star ────────────────────────────────────────────────────────────
  const toggleStar = useCallback(async (id, currentValue) => {
    // Optimistic update
    setItems((prev) =>
      prev.map((item) => (item._id === id ? { ...item, starred: !currentValue } : item))
    );
    try {
      await itemsAPI.update(id, { starred: !currentValue });
    } catch {
      // Revert on failure
      setItems((prev) =>
        prev.map((item) => (item._id === id ? { ...item, starred: currentValue } : item))
      );
    }
  }, []);

  // ── Update item ────────────────────────────────────────────────────────────
  const updateItem = useCallback(async (id, updates) => {
    const { data } = await itemsAPI.update(id, updates);
    setItems((prev) =>
      prev.map((item) => (item._id === id ? data.item : item))
    );
    return data.item;
  }, []);

  // ── Delete item ────────────────────────────────────────────────────────────
  const deleteItem = useCallback(async (id) => {
    // Optimistic update
    setItems((prev) => prev.filter((item) => item._id !== id));
    try {
      await itemsAPI.delete(id);
    } catch (err) {
      // Re-fetch to restore state on failure
      fetchItems();
      throw err;
    }
  }, [fetchItems]);

  return {
    items,
    loading,
    searchLoading,
    error,
    pagination,
    isSearchMode,
    fetchItems,
    searchItems,
    createItem,
    toggleStar,
    updateItem,
    deleteItem,
  };
};
