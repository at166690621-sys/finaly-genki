import type { ReactElement } from "react";
import { MobileScreen } from "./mobile-screen";
import type { MobileScreenProps } from "./mobile-screen";
import styles from "./mobile-showcase.module.css";

type MobileShowcaseProps = {
  id: string;
  title: string;
  subtitle: string;
  items: MobileScreenProps[];
};

export function MobileShowcase({ id, title, subtitle, items }: MobileShowcaseProps): ReactElement {
  return (
    <section className={styles.section} id={id} aria-labelledby={`${id}-title`}>
      <header className={styles.header}>
        <h1 id={`${id}-title`} className={styles.title}>{title}</h1>
        <p className={styles.subtitle}>{subtitle}</p>
      </header>
      <div className={styles.grid}>
        {items.map((item) => <MobileScreen key={item.title} {...item} />)}
      </div>
    </section>
  );
}
