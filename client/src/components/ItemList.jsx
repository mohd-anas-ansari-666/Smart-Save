/**
 * ItemList Component
 * Renders a responsive grid of ItemCards with loading skeletons and empty states.
 */

import React from "react";
import ItemCard from "./ItemCard.jsx";
import styles from "./ItemList.module.css";

// ── Skeleton card ────────────────────────────────────────────────────────────
const SkeletonCard = ({ delay = 0 }) => (
  <div className={styles.skeletonCard} style={{ animationDelay: `${delay}ms` }}>
    <div className={styles.skeletonHeader}>
      <div className="skeleton" style={{ width: 60, height: 22, borderRadius: 999 }} />
    </div>
    <div className={styles.skeletonBody}>
      <div className="skeleton" style={{ width: "100%", height: 16, marginBottom: 8 }} />
      <div className="skeleton" style={{ width: "78%", height: 16, marginBottom: 8 }} />
      <div className="skeleton" style={{ width: "55%", height: 16 }} />
    </div>
    <div className={styles.skeletonFooter}>
      <div className="skeleton" style={{ width: 80, height: 12 }} />
    </div>
  </div>
);

// ── Empty state ───────────────────────────────────────────────────────────────
const EmptyState = ({ onNewItem, activeFilter, isSearchMode, searchQuery }) => {
  if (isSearchMode) {
    return (
      <div className={styles.empty}>
        <span className={styles.emptyIcon}>🔍</span>
        <h3 className={styles.emptyTitle}>No results found</h3>
        <p className={styles.emptyText}>
          No items match <strong>"{searchQuery}"</strong>. Try different keywords or tags.
        </p>
      </div>
    );
  }

  const filterMessages = {
    all:     { icon: "📦", title: "Nothing saved yet", text: "Start building your collection — save text, links, or images." },
    text:    { icon: "📝", title: "No text notes",     text: "Save your first text note — ideas, quotes, reminders." },
    link:    { icon: "🔗", title: "No links saved",    text: "Bookmark URLs, articles, and resources." },
    image:   { icon: "🖼️", title: "No images",         text: "Save photos, screenshots, or visual references." },
    starred: { icon: "⭐", title: "No starred items",  text: "Star your most important saves to find them here." },
  };

  const msg = filterMessages[activeFilter] || filterMessages.all;

  return (
    <div className={styles.empty}>
      <span className={styles.emptyIcon}>{msg.icon}</span>
      <h3 className={styles.emptyTitle}>{msg.title}</h3>
      <p className={styles.emptyText}>{msg.text}</p>
      {activeFilter !== "starred" && (
        <button className={styles.emptyBtn} onClick={onNewItem}>
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
            <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
          </svg>
          Save something
        </button>
      )}
    </div>
  );
};

// ── ItemList ─────────────────────────────────────────────────────────────────
const ItemList = ({ items, loading, onToggleStar, onDelete, onNewItem, activeFilter, isSearchMode, searchQuery }) => {
  if (loading) {
    return (
      <div className={styles.grid}>
        {Array.from({ length: 6 }).map((_, i) => (
          <SkeletonCard key={i} delay={i * 40} />
        ))}
      </div>
    );
  }

  if (!items.length) {
    return (
      <EmptyState
        onNewItem={onNewItem}
        activeFilter={activeFilter}
        isSearchMode={isSearchMode}
        searchQuery={searchQuery}
      />
    );
  }

  return (
    <div className={styles.grid}>
      {items.map((item, i) => (
        <div
          key={item._id}
          className="animate-fade-in"
          style={{ animationDelay: `${Math.min(i * 30, 200)}ms` }}
        >
          <ItemCard
            item={item}
            onToggleStar={onToggleStar}
            onDelete={onDelete}
          />
        </div>
      ))}
    </div>
  );
};

export default ItemList;
