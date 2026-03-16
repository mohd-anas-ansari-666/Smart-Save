/**
 * FilterBar Component
 * Type filters + sort controls + result count.
 */

import React from "react";
import styles from "./FilterBar.module.css";

const FILTERS = [
  { value: "all",     label: "All",     icon: "📦" },
  { value: "text",    label: "Text",    icon: "📝" },
  { value: "link",    label: "Links",   icon: "🔗" },
  { value: "image",   label: "Images",  icon: "🖼️" },
  { value: "starred", label: "Starred", icon: "⭐" },
];

const FilterBar = ({ activeFilter, onFilterChange, sortBy, onSortChange, count, isSearchMode, searchQuery }) => (
  <div className={styles.bar}>
    {/* Filters */}
    <div className={styles.filters} role="group" aria-label="Filter items">
      {FILTERS.map((f) => (
        <button
          key={f.value}
          className={`${styles.filterBtn} ${activeFilter === f.value ? styles.active : ""}`}
          onClick={() => onFilterChange(f.value)}
          aria-pressed={activeFilter === f.value}
        >
          <span className={styles.filterIcon}>{f.icon}</span>
          <span className={styles.filterLabel}>{f.label}</span>
        </button>
      ))}
    </div>

    {/* Sort + count */}
    <div className={styles.right}>
      {typeof count === "number" && (
        <span className={styles.count}>
          {isSearchMode
            ? `${count} result${count !== 1 ? "s" : ""} for "${searchQuery}"`
            : `${count} item${count !== 1 ? "s" : ""}`}
        </span>
      )}
      <select
        className={styles.sortSelect}
        value={sortBy}
        onChange={(e) => onSortChange(e.target.value)}
        aria-label="Sort items"
      >
        <option value="createdAt">Newest first</option>
        <option value="type">By type</option>
      </select>
    </div>
  </div>
);

export default FilterBar;
