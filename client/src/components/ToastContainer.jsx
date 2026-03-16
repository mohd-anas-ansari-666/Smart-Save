/**
 * ToastContainer Component
 * Renders a stack of toast notifications in the bottom-right corner.
 */

import React from "react";
import styles from "./ToastContainer.module.css";

const ICONS = {
  success: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
      <polyline points="22,4 12,14.01 9,11.01" />
    </svg>
  ),
  error: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
      <circle cx="12" cy="12" r="10" />
      <line x1="15" y1="9" x2="9" y2="15" /><line x1="9" y1="9" x2="15" y2="15" />
    </svg>
  ),
  info: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
      <circle cx="12" cy="12" r="10" />
      <line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" />
    </svg>
  ),
};

const ToastContainer = ({ toasts, onRemove }) => (
  <div className={styles.container} aria-live="polite" aria-atomic="false">
    {toasts.map((toast) => (
      <div key={toast.id} className={`${styles.toast} ${styles[toast.type]}`}>
        <span className={styles.icon}>{ICONS[toast.type]}</span>
        <span className={styles.message}>{toast.message}</span>
        <button
          className={styles.closeBtn}
          onClick={() => onRemove(toast.id)}
          aria-label="Dismiss notification"
        >
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
            <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>
      </div>
    ))}
  </div>
);

export default ToastContainer;
