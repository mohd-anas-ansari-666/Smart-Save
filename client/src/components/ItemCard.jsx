/**
 * ItemCard Component
 * Displays a single saved item — text, link, or image.
 */

import React, { useState } from "react";
import StarButton from "./StarButton.jsx";
import { formatDate, truncate, getDomain, TYPE_META } from "../utils/helpers.js";
import styles from "./ItemCard.module.css";

const ItemCard = ({ item, onToggleStar, onDelete }) => {
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [imgError, setImgError] = useState(false);

  const meta = TYPE_META[item.type];

  const handleDeleteClick = (e) => {
    e.stopPropagation();
    if (confirmDelete) {
      onDelete(item._id);
    } else {
      setConfirmDelete(true);
      setTimeout(() => setConfirmDelete(false), 3000);
    }
  };

  return (
    <article className={`${styles.card} animate-fade-in`}>
      {/* Card header */}
      <div className={styles.header}>
        <span className={styles.typeBadge} style={{ color: meta.color, background: meta.bg }}>
          {meta.icon} {meta.label}
        </span>

        <div className={styles.actions}>
          <StarButton
            starred={item.starred}
            onToggle={() => onToggleStar(item._id, item.starred)}
          />
          <button
            className={`${styles.deleteBtn} ${confirmDelete ? styles.confirmDelete : ""}`}
            onClick={handleDeleteClick}
            aria-label={confirmDelete ? "Confirm delete" : "Delete item"}
            title={confirmDelete ? "Click again to confirm" : "Delete"}
          >
            {confirmDelete ? (
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                <polyline points="20,6 9,17 4,12" />
              </svg>
            ) : (
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <polyline points="3,6 5,6 21,6" />
                <path d="M19,6l-1,14a2,2,0,0,1-2,2H8a2,2,0,0,1-2-2L5,6" />
                <path d="M10,11v6" /><path d="M14,11v6" />
                <path d="M9,6V4a1,1,0,0,1,1-1h4a1,1,0,0,1,1,1v2" />
              </svg>
            )}
          </button>
        </div>
      </div>

      {/* Image preview */}
      {item.type === "image" && item.imageUrl && !imgError && (
        <a href={item.imageUrl} target="_blank" rel="noopener noreferrer" className={styles.imageLink}>
          <img
            src={item.imageUrl}
            alt={item.content || "Saved image"}
            className={styles.image}
            onError={() => setImgError(true)}
            loading="lazy"
          />
        </a>
      )}

      {/* Content */}
      <div className={styles.body}>
        {item.type === "text" && (
          <p className={styles.textContent}>{truncate(item.content, 200)}</p>
        )}

        {item.type === "link" && (
          <a
            href={item.content}
            target="_blank"
            rel="noopener noreferrer"
            className={styles.linkContent}
          >
            <span className={styles.linkIcon}>
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
                <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
              </svg>
            </span>
            <span className={styles.linkDomain}>{getDomain(item.content)}</span>
            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className={styles.externalIcon}>
              <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
              <polyline points="15,3 21,3 21,9" />
              <line x1="10" y1="14" x2="21" y2="3" />
            </svg>
          </a>
        )}

        {item.type === "link" && item.content && (
          <p className={styles.linkUrl}>{truncate(item.content, 80)}</p>
        )}

        {item.type === "image" && item.content && (
          <p className={styles.caption}>{item.content}</p>
        )}
      </div>

      {/* Tags */}
      {item.tags?.length > 0 && (
        <div className={styles.tags}>
          {item.tags.map((tag) => (
            <span key={tag} className={styles.tag}>#{tag}</span>
          ))}
        </div>
      )}

      {/* Footer */}
      <div className={styles.footer}>
        <span className={styles.date} title={new Date(item.createdAt).toLocaleString()}>
          {formatDate(item.createdAt)}
        </span>
        {item.starred && <span className={styles.starredBadge}>⭐ Starred</span>}
      </div>
    </article>
  );
};

export default ItemCard;
