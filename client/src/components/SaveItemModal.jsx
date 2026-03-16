/**
 * SaveItemModal Component
 * Multi-step modal for saving text, links, and images.
 */

import React, { useState, useRef, useEffect } from "react";
import TagInput from "./TagInput.jsx";
import { isValidUrl } from "../utils/helpers.js";
import styles from "./SaveItemModal.module.css";

const TYPES = [
  { value: "text",  label: "Text",   icon: "📝", desc: "Notes, quotes, thoughts" },
  { value: "link",  label: "Link",   icon: "🔗", desc: "URLs, bookmarks"         },
  { value: "image", label: "Image",  icon: "🖼️", desc: "Photos, screenshots"    },
];

const SaveItemModal = ({ onClose, onSave }) => {
  const [step, setStep] = useState("type"); // "type" | "content"
  const [type, setType] = useState(null);
  const [content, setContent] = useState("");
  const [tags, setTags] = useState([]);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const contentRef = useRef(null);
  const fileRef = useRef(null);
  const overlayRef = useRef(null);

  // Auto-focus content input when step changes
  useEffect(() => {
    if (step === "content") {
      setTimeout(() => contentRef.current?.focus(), 80);
    }
  }, [step]);

  // Close on backdrop click
  const handleOverlayClick = (e) => {
    if (e.target === overlayRef.current) onClose();
  };

  // Close on Escape
  useEffect(() => {
    const handler = (e) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, [onClose]);

  // Image file selection
  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) { setError("Please select an image file"); return; }
    if (file.size > 5 * 1024 * 1024) { setError("Image must be under 5 MB"); return; }
    setImageFile(file);
    setError("");
    const reader = new FileReader();
    reader.onload = (ev) => setImagePreview(ev.target.result);
    reader.readAsDataURL(file);
  };

  // Validate and submit
  const handleSave = async () => {
    setError("");

    if (type === "link") {
      if (!content.trim()) { setError("Please enter a URL"); return; }
      if (!isValidUrl(content.trim())) { setError("Please enter a valid URL (include https://)"); return; }
    }
    if (type === "text" && !content.trim()) { setError("Please enter some text"); return; }
    if (type === "image" && !imageFile) { setError("Please select an image"); return; }

    const formData = new FormData();
    formData.append("type", type);
    if (content.trim()) formData.append("content", content.trim());
    tags.forEach((tag) => formData.append("tags[]", tag));
    if (imageFile) formData.append("image", imageFile);

    setLoading(true);
    try {
      await onSave(formData);
    } catch {
      // Error handled by parent; keep modal open
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.overlay} ref={overlayRef} onClick={handleOverlayClick} role="dialog" aria-modal="true" aria-label="Save item">
      <div className={styles.modal}>
        {/* Header */}
        <div className={styles.header}>
          <div className={styles.headerLeft}>
            {step === "content" && (
              <button className={styles.backBtn} onClick={() => setStep("type")} aria-label="Back">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                  <polyline points="15,18 9,12 15,6" />
                </svg>
              </button>
            )}
            <h2 className={styles.title}>
              {step === "type" ? "What are you saving?" : `Save ${type}`}
            </h2>
          </div>
          <button className={styles.closeBtn} onClick={onClose} aria-label="Close">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
              <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        {/* Step 1: Type selection */}
        {step === "type" && (
          <div className={styles.typeGrid}>
            {TYPES.map((t) => (
              <button
                key={t.value}
                className={styles.typeCard}
                onClick={() => { setType(t.value); setStep("content"); }}
              >
                <span className={styles.typeIcon}>{t.icon}</span>
                <span className={styles.typeLabel}>{t.label}</span>
                <span className={styles.typeDesc}>{t.desc}</span>
              </button>
            ))}
          </div>
        )}

        {/* Step 2: Content input */}
        {step === "content" && (
          <div className={styles.body}>
            {/* Text */}
            {type === "text" && (
              <div className={styles.field}>
                <label className={styles.label}>Your note</label>
                <textarea
                  ref={contentRef}
                  value={content}
                  onChange={(e) => { setContent(e.target.value); setError(""); }}
                  className={styles.textarea}
                  placeholder="Write anything — ideas, quotes, reminders…"
                  rows={5}
                  maxLength={10000}
                />
                <span className={styles.charCount}>{content.length} / 10,000</span>
              </div>
            )}

            {/* Link */}
            {type === "link" && (
              <div className={styles.field}>
                <label className={styles.label}>URL</label>
                <input
                  ref={contentRef}
                  type="url"
                  value={content}
                  onChange={(e) => { setContent(e.target.value); setError(""); }}
                  className={styles.input}
                  placeholder="https://example.com"
                />
              </div>
            )}

            {/* Image */}
            {type === "image" && (
              <div className={styles.field}>
                <label className={styles.label}>Image file</label>
                <div
                  className={`${styles.dropzone} ${imagePreview ? styles.hasPreview : ""}`}
                  onClick={() => fileRef.current?.click()}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault();
                    const file = e.dataTransfer.files[0];
                    if (file) handleFileChange({ target: { files: [file] } });
                  }}
                >
                  {imagePreview ? (
                    <>
                      <img src={imagePreview} alt="Preview" className={styles.preview} />
                      <div className={styles.previewOverlay}>Change image</div>
                    </>
                  ) : (
                    <>
                      <span className={styles.dropIcon}>📁</span>
                      <span className={styles.dropText}>Click or drag image here</span>
                      <span className={styles.dropHint}>JPG, PNG, WebP · Max 5 MB</span>
                    </>
                  )}
                </div>
                <input ref={fileRef} type="file" accept="image/*" onChange={handleFileChange} className={styles.fileInput} />

                {/* Optional caption */}
                <label className={styles.label} style={{ marginTop: 12 }}>Caption (optional)</label>
                <input
                  type="text"
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  className={styles.input}
                  placeholder="Describe this image…"
                  maxLength={300}
                />
              </div>
            )}

            {/* Tags */}
            <div className={styles.field}>
              <label className={styles.label}>Tags</label>
              <TagInput tags={tags} onChange={setTags} />
            </div>

            {/* Error */}
            {error && <div className={styles.errorMsg}>{error}</div>}

            {/* Footer */}
            <div className={styles.footer}>
              <button type="button" className={styles.cancelBtn} onClick={onClose} disabled={loading}>
                Cancel
              </button>
              <button type="button" className={styles.saveBtn} onClick={handleSave} disabled={loading}>
                {loading ? <span className={styles.spinner} /> : (
                  <>
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                      <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z" />
                      <polyline points="17,21 17,13 7,13 7,21" />
                      <polyline points="7,3 7,8 15,8" />
                    </svg>
                    Save
                  </>
                )}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default SaveItemModal;
