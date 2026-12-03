import type { ReactElement } from "react";
import styles from "./hero.module.css";

export function StoreButtons(): ReactElement {
  return (
    <div className={styles.storeButtons} id="download" role="group" aria-label="App store availability">
      <button className={styles.storeButton} type="button" disabled>
        <svg width="22" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M4 3.5v17L20 12 4 3.5Z" />
          <path d="m4 3.5 11 12M4 20.5l11-12" />
        </svg>
        <span className={styles.storeText}>
          <span className={styles.storeName}>Google Play</span>
          <span className={styles.storeStatus}>Coming soon</span>
        </span>
      </button>
      <button className={styles.storeButton} type="button" disabled>
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect x="2" y="2" width="20" height="20" rx="5" />
          <path d="m8 17 6-10M10 7l6 10M6 14h12" />
        </svg>
        <span className={styles.storeText}>
          <span className={styles.storeName}>App Store</span>
          <span className={styles.storeStatus}>Coming soon</span>
        </span>
      </button>
    </div>
  );
}
