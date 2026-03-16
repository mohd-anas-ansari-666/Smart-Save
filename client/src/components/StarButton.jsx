/**
 * StarButton Component
 * Toggles the starred/favourite state of an item.
 */

import React from "react";
import styles from "./StarButton.module.css";

const StarButton = ({ starred, onToggle, size = 18 }) => (
  <button
    className={`${styles.btn} ${starred ? styles.starred : ""}`}
    onClick={(e) => { e.stopPropagation(); onToggle(); }}
    aria-label={starred ? "Remove from favourites" : "Add to favourites"}
    title={starred ? "Unstar" : "Star"}
  >
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={starred ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <polygon points="12,2 15.09,8.26 22,9.27 17,14.14 18.18,21.02 12,17.77 5.82,21.02 7,14.14 2,9.27 8.91,8.26" />
    </svg>
  </button>
);

export default StarButton;
