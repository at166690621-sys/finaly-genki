import type { ReactElement } from "react";
import { NavbarBrand } from "../feature/navbar/navbar-brand";
import { NavbarLinks } from "../feature/navbar/navbar-links";
import { MobileNavigation } from "../feature/navbar/mobile-navigation";
import styles from "../feature/navbar/navbar.module.css";

export function Navbar(): ReactElement {
  return (
    <header className={styles.sectionHeader}>
      <NavbarBrand />
      <div className={styles.desktopNavigation}>
        <NavbarLinks />
      </div>
      <MobileNavigation />
    </header>
  );
}
