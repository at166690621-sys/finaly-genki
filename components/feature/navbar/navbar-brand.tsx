import type { ReactElement } from "react";
import Link from "next/link";
import Image from "next/image";
import styles from "./navbar.module.css";

export function NavbarBrand(): ReactElement {
  return (
    <Link className={styles.sectionBrand} href="/" aria-label="Genki home">
      <span className={styles.sectionBrandMark} aria-hidden="true">
        <Image
          className={styles.sectionBrandImage}
          src="/welcome-white-runtime.png"
          width={288}
          height={288}
          alt=""
          preload
        />
      </span>
      <span>Genki</span>
    </Link>
  );
}
