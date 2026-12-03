import type { ReactElement } from "react";
import { navigationGroups } from "./navigation-data";
import styles from "./navbar.module.css";

type NavigationGroup = (typeof navigationGroups)[number];

function NavbarLinkGroup({ group, onNavigate }: { group: NavigationGroup; onNavigate?: () => void }) {
  return (
    <ul className={styles.sectionNavigationGroup} aria-label={group.label}>
      {group.links.map((link) => (
        <li key={link.href}>
          <a className={styles.sectionNavigationLink} href={link.href} onClick={onNavigate}>
            {link.label}
          </a>
        </li>
      ))}
    </ul>
  );
}

export function NavbarLinks({ onNavigate }: { onNavigate?: () => void }): ReactElement {
  return (
    <nav className={styles.sectionNavigation} aria-label="Main navigation">
      {navigationGroups.map((group) => (
        <NavbarLinkGroup key={group.label} group={group} onNavigate={onNavigate} />
      ))}
    </nav>
  );
}
