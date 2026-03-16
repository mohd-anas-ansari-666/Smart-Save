/**
 * TagInput Component
 * Inline tag editor — press Enter or comma to add, click × to remove.
 */

import React, { useState, useRef } from "react";
import styles from "./TagInput.module.css";

const SUGGESTED_TAGS = ["Work", "Personal", "Ideas", "Learning", "Recipes", "Important", "Later"];

const TagInput = ({ tags, onChange, maxTags = 10 }) => {
  const [inputValue, setInputValue] = useState("");
  const [showSuggestions, setShowSuggestions] = useState(false);
  const inputRef = useRef(null);

  const addTag = (tag) => {
    const trimmed = tag.trim().toLowerCase();
    if (!trimmed || tags.includes(trimmed) || tags.length >= maxTags) return;
    onChange([...tags, trimmed]);
    setInputValue("");
  };

  const removeTag = (tagToRemove) => {
    onChange(tags.filter((t) => t !== tagToRemove));
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      addTag(inputValue);
    } else if (e.key === "Backspace" && !inputValue && tags.length > 0) {
      removeTag(tags[tags.length - 1]);
    }
  };

  const filteredSuggestions = SUGGESTED_TAGS.filter(
    (s) => s.toLowerCase().includes(inputValue.toLowerCase()) && !tags.includes(s.toLowerCase())
  );

  return (
    <div className={styles.wrapper}>
      <div
        className={styles.tagBox}
        onClick={() => inputRef.current?.focus()}
      >
        {tags.map((tag) => (
          <span key={tag} className={styles.tag}>
            #{tag}
            <button
              type="button"
              className={styles.removeTag}
              onClick={(e) => { e.stopPropagation(); removeTag(tag); }}
              aria-label={`Remove tag ${tag}`}
            >×</button>
          </span>
        ))}

        {tags.length < maxTags && (
          <div className={styles.inputWrap}>
            <input
              ref={inputRef}
              type="text"
              value={inputValue}
              onChange={(e) => {
                setInputValue(e.target.value);
                setShowSuggestions(true);
              }}
              onKeyDown={handleKeyDown}
              onFocus={() => setShowSuggestions(true)}
              onBlur={() => setTimeout(() => setShowSuggestions(false), 150)}
              placeholder={tags.length === 0 ? "Add tags…" : ""}
              className={styles.input}
              size={Math.max(inputValue.length + 2, 6)}
            />

            {showSuggestions && filteredSuggestions.length > 0 && (
              <div className={styles.suggestions}>
                {filteredSuggestions.map((s) => (
                  <button
                    key={s}
                    type="button"
                    className={styles.suggestion}
                    onMouseDown={() => addTag(s)}
                  >
                    #{s.toLowerCase()}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      <p className={styles.hint}>
        Press Enter or comma to add · {maxTags - tags.length} remaining
      </p>
    </div>
  );
};

export default TagInput;
