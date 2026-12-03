"use client";

import { useEffect, useRef, useState } from "react";
import type { ReactElement } from "react";
import { NavbarLinks } from "./navbar-links";
import styles from "./navbar.module.css";

export function MobileNavigation(): ReactElement {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    if (!isOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const desktop = window.matchMedia("(min-width: 961px)");
    const closeOnDesktop = () => {
      if (desktop.matches) dialogRef.current?.close();
    };
    desktop.addEventListener("change", closeOnDesktop);
    closeOnDesktop();

    return () => {
      document.body.style.overflow = previousOverflow;
      desktop.removeEventListener("change", closeOnDesktop);
    };
  }, [isOpen]);

  function closeMenu() {
    dialogRef.current?.close();
  }

  return (
    <>
      <button
        className={styles.menuButton}
        type="button"
        aria-label="Open navigation menu"
        aria-expanded={isOpen}
        aria-controls="mobile-navigation"
        aria-haspopup="dialog"
        onClick={() => {
          dialogRef.current?.showModal();
          setIsOpen(true);
        }}
      >
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
          <path d="M4 6h16M4 12h16M4 18h16" />
        </svg>
      </button>
      <dialog
        ref={dialogRef}
        id="mobile-navigation"
        className={styles.mobileDrawer}
        aria-labelledby="mobile-navigation-title"
        onClose={() => setIsOpen(false)}
      >
        <div className={styles.drawerContent}>
          <div className={styles.drawerHeader}>
            <h2 id="mobile-navigation-title">Explore Genki</h2>
            <button className={styles.closeMenuButton} type="button" aria-label="Close navigation menu" onClick={closeMenu}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                <path d="m6 6 12 12M6 18 18 6" />
              </svg>
            </button>
          </div>
          <NavbarLinks onNavigate={closeMenu} />
        </div>
        <form method="dialog" className={styles.drawerBackdrop}>
          <button type="submit" aria-label="Close navigation menu backdrop" tabIndex={-1} />
        </form>
      </dialog>
    </>
  );
}
