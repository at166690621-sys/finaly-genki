"use client";

import Image from "next/image";
import type { StaticImageData } from "next/image";
import { useState } from "react";
import type { ReactElement } from "react";
import styles from "./mobile-showcase.module.css";

export type MobileScreenProps = {
  title: string;
  description: string;
  screenshots: { image: StaticImageData; description: string }[];
};

export function MobileScreen({ title, description, screenshots }: MobileScreenProps): ReactElement {
  const [selected, setSelected] = useState(0);

  return (
    <article className={styles.feature}>
      <div className={styles.intro}>
        <h2 className={styles.heading}>{title}</h2>
        <p className={styles.description}>{description}</p>
      </div>
      <div className={styles.screen}>
        {screenshots.map((screenshot, index) => (
          <Image
            key={screenshot.description}
            src={screenshot.image}
            alt={screenshot.description}
            className={styles.screenshot}
            hidden={selected !== index}
            sizes="(max-width: 380px) 85vw, 320px"
          />
        ))}
      </div>
      {screenshots.length > 1 && (
        <div className={styles.selectors} role="group" aria-label={`${title} screenshots`}>
          {screenshots.map((screenshot, index) => (
            <button
              key={screenshot.description}
              type="button"
              className={styles.selector}
              aria-label={`Show ${title.toLowerCase()} screenshot ${index + 1}`}
              aria-pressed={selected === index}
              onClick={() => setSelected(index)}
            >
              <span className={styles.dot} />
            </button>
          ))}
        </div>
      )}
    </article>
  );
}
