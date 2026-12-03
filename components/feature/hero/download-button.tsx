import type { ReactElement } from "react";
import styles from "./hero.module.css";

type DownloadButtonProps = {
  href?: string;
  noticeId?: string;
};

function DownloadIcon(): ReactElement {
  return (
    <svg
      className={styles.downloadIcon}
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="3"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M12 4v11" />
      <path d="m7 11 5 5 5-5" />
      <path d="M5 20h14" />
    </svg>
  );
}

export function DownloadButton({ href, noticeId = "genki-download" }: DownloadButtonProps): ReactElement {
  if (href) {
    return (
      <a className={styles.downloadButton} href={href}>
        <DownloadIcon />
        <span>Download APK</span>
      </a>
    );
  }

  return (
    <div className={styles.download}>
      <button
        className={styles.downloadButton}
        type="button"
        popoverTarget={noticeId}
      >
        <DownloadIcon />
        <span>Download APK</span>
      </button>
      <div
        className={styles.downloadNotice}
        id={noticeId}
        popover="auto"
        role="dialog"
        aria-labelledby={`${noticeId}-title`}
      >
        <button
          className={styles.closeNotice}
          type="button"
          popoverTarget={noticeId}
          popoverTargetAction="hide"
          aria-label="Close download information"
        >
          &times;
        </button>
        <p className={styles.noticeLabel}>Genki for Android</p>
        <h2 id={`${noticeId}-title`}>Good days are on the way.</h2>
        <p>The APK download is not available here yet. Check back soon.</p>
      </div>
    </div>
  );
}
