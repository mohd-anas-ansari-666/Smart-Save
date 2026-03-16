/**
 * SearchBar Component
 */

import React, { useRef } from "react";
import styles from "./SearchBar.module.css";

const SearchBar = ({ value, onChange, loading }) => {
  const inputRef = useRef(null);

  return (
    <div className={styles.wrapper}>
      <div className={styles.iconLeft}>
        {loading ? (
          <span className={styles.spinner} />
        ) : (
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
        )}
      </div>

      <input
        ref={inputRef}
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Search text, links, tags…"
        className={styles.input}
        aria-label="Search items"
        autoComplete="off"
        spellCheck={false}
      />

      {value && (
        <button
          className={styles.clearBtn}
          onClick={() => { onChange(""); inputRef.current?.focus(); }}
          aria-label="Clear search"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>
      )}
    </div>
  );
};

export default SearchBar;
