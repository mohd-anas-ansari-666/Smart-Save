/**
 * useToast Hook
 * Lightweight toast notification system — no external dependencies.
 */

import { useState, useCallback } from "react";

let toastId = 0;

export const useToast = () => {
  const [toasts, setToasts] = useState([]);

  const addToast = useCallback((message, type = "success", duration = 3500) => {
    const id = ++toastId;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, duration);
  }, []);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  return {
    toasts,
    toast: {
      success: (msg) => addToast(msg, "success"),
      error:   (msg) => addToast(msg, "error", 5000),
      info:    (msg) => addToast(msg, "info"),
    },
    removeToast,
  };
};
