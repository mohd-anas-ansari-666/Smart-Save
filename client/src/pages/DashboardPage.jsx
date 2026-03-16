/**
 * Dashboard Page
 * Main application view: navbar, search, filters, item grid, save modal.
 */

import React, { useState, useEffect, useCallback } from "react";
import { useItems } from "../hooks/useItems.js";
import { useToast } from "../hooks/useToast.js";
import Navbar from "../components/Navbar.jsx";
import SearchBar from "../components/SearchBar.jsx";
import ItemList from "../components/ItemList.jsx";
import SaveItemModal from "../components/SaveItemModal.jsx";
import ToastContainer from "../components/ToastContainer.jsx";
import FilterBar from "../components/FilterBar.jsx";
import styles from "./DashboardPage.module.css";

const DashboardPage = () => {
  const [modalOpen, setModalOpen] = useState(false);
  const [activeFilter, setActiveFilter] = useState("all"); // all | text | link | image | starred
  const [sortBy, setSortBy] = useState("createdAt");
  const [searchQuery, setSearchQuery] = useState("");

  const {
    items, loading, searchLoading, error, pagination, isSearchMode,
    fetchItems, searchItems, createItem, toggleStar, deleteItem,
  } = useItems();

  const { toasts, toast, removeToast } = useToast();

  // ── Initial load & re-fetch on filter/sort changes ─────────────────────────
  useEffect(() => {
    if (searchQuery.trim()) return; // Let searchItems handle it

    const params = { sortBy, order: "desc" };
    if (activeFilter === "starred") {
      params.starred = true;
    } else if (activeFilter !== "all") {
      params.type = activeFilter;
    }
    fetchItems(params);
  }, [activeFilter, sortBy]); // eslint-disable-line react-hooks/exhaustive-deps

  // ── Search ──────────────────────────────────────────────────────────────────
  const handleSearch = useCallback((query) => {
    setSearchQuery(query);
    if (!query.trim()) {
      const params = { sortBy, order: "desc" };
      if (activeFilter === "starred") params.starred = true;
      else if (activeFilter !== "all") params.type = activeFilter;
      fetchItems(params);
    } else {
      searchItems(query, activeFilter !== "all" && activeFilter !== "starred"
        ? { type: activeFilter }
        : {}
      );
    }
  }, [activeFilter, sortBy, fetchItems, searchItems]);

  // ── Save item ───────────────────────────────────────────────────────────────
  const handleSave = useCallback(async (formData) => {
    try {
      await createItem(formData);
      setModalOpen(false);
      toast.success("Item saved!");
    } catch (err) {
      toast.error(err?.response?.data?.error || "Failed to save item");
      throw err; // Let modal handle its own loading state
    }
  }, [createItem, toast]);

  // ── Delete ──────────────────────────────────────────────────────────────────
  const handleDelete = useCallback(async (id) => {
    try {
      await deleteItem(id);
      toast.success("Item deleted");
    } catch {
      toast.error("Failed to delete item");
    }
  }, [deleteItem, toast]);

  // ── Star ────────────────────────────────────────────────────────────────────
  const handleToggleStar = useCallback(async (id, currentValue) => {
    await toggleStar(id, currentValue);
  }, [toggleStar]);

  const resultCount = pagination?.total ?? items.length;

  return (
    <div className={styles.page}>
      <Navbar onNewItem={() => setModalOpen(true)} />

      <main className={styles.main}>
        <div className={styles.container}>
          {/* Search bar */}
          <div className={styles.searchRow + " animate-fade-in"}>
            <SearchBar
              value={searchQuery}
              onChange={handleSearch}
              loading={searchLoading}
            />
          </div>

          {/* Filter + sort bar */}
          <div className={styles.filterRow + " animate-fade-in stagger-1"}>
            <FilterBar
              activeFilter={activeFilter}
              onFilterChange={(f) => { setActiveFilter(f); setSearchQuery(""); }}
              sortBy={sortBy}
              onSortChange={setSortBy}
              count={resultCount}
              isSearchMode={isSearchMode}
              searchQuery={searchQuery}
            />
          </div>

          {/* Error */}
          {error && (
            <div className={styles.errorBanner}>
              ⚠️ {error}
              <button onClick={() => fetchItems()} className={styles.retryBtn}>Retry</button>
            </div>
          )}

          {/* Item list */}
          <div className="animate-fade-in stagger-2">
            <ItemList
              items={items}
              loading={loading}
              onToggleStar={handleToggleStar}
              onDelete={handleDelete}
              onNewItem={() => setModalOpen(true)}
              activeFilter={activeFilter}
              isSearchMode={isSearchMode}
              searchQuery={searchQuery}
            />
          </div>
        </div>
      </main>

      {/* FAB - Quick save button */}
      <button
        className={styles.fab}
        onClick={() => setModalOpen(true)}
        aria-label="Save new item"
        title="Save new item"
      >
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
          <line x1="12" y1="5" x2="12" y2="19" />
          <line x1="5" y1="12" x2="19" y2="12" />
        </svg>
      </button>

      {/* Save modal */}
      {modalOpen && (
        <SaveItemModal
          onClose={() => setModalOpen(false)}
          onSave={handleSave}
        />
      )}

      <ToastContainer toasts={toasts} onRemove={removeToast} />
    </div>
  );
};

export default DashboardPage;
