/**
 * Navbar Component
 */

import React, { useState } from "react";
import { useAuth } from "../context/AuthContext.jsx";
import styles from "./Navbar.module.css";

const Navbar = ({ onNewItem }) => {
  const { user, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);

  const initials = user?.name
    ? user.name.split(" ").map((w) => w[0]).slice(0, 2).join("").toUpperCase()
    : "?";

  return (
    <header className={styles.header}>
      <div className={styles.inner}>
        {/* Brand */}
        <div className={styles.brand}>
          <span className={styles.logo}>⚡</span>
          <span className={styles.brandName}>Smart Save</span>
        </div>

        {/* Actions */}
        <div className={styles.actions}>
          <button className={styles.newBtn} onClick={onNewItem} aria-label="Save new item">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
              <line x1="12" y1="5" x2="12" y2="19" />
              <line x1="5" y1="12" x2="19" y2="12" />
            </svg>
            <span>Save</span>
          </button>

          {/* User avatar + menu */}
          <div className={styles.userMenu}>
            <button
              className={styles.avatar}
              onClick={() => setMenuOpen((o) => !o)}
              aria-label="User menu"
              aria-expanded={menuOpen}
            >
              {initials}
            </button>

            {menuOpen && (
              <>
                <div className={styles.backdrop} onClick={() => setMenuOpen(false)} />
                <div className={styles.dropdown}>
                  <div className={styles.dropdownUser}>
                    <span className={styles.dropdownName}>{user?.name}</span>
                    <span className={styles.dropdownEmail}>{user?.email}</span>
                  </div>
                  <hr className={styles.divider} />
                  <button
                    className={styles.logoutBtn}
                    onClick={() => { setMenuOpen(false); logout(); }}
                  >
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                      <polyline points="16,17 21,12 16,7" />
                      <line x1="21" y1="12" x2="9" y2="12" />
                    </svg>
                    Sign out
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
