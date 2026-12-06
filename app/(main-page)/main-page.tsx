import type { ReactElement } from "react";
import { Navbar } from "../../components/navbar/navbar";
import { Hero } from "../../components/feature/hero/hero";
import { publicPages, siteUrl } from "../../lib/seo";
import styles from "./main-page.module.css";

export default function MainPage(): ReactElement {
  return (
    <div className={styles.navigationPage}>
      <Navbar />
      <main>
        <Hero />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify({
            "@context": "https://schema.org",
            "@graph": [
              {
                "@type": "WebSite",
                "@id": `${siteUrl}/#website`,
                name: "Genki",
                url: `${siteUrl}/`,
                description: publicPages["/"].description,
                inLanguage: "en",
              },
              {
                "@type": "SoftwareApplication",
                "@id": `${siteUrl}/#app`,
                name: "Genki",
                url: `${siteUrl}/`,
                applicationCategory: "HealthApplication",
                operatingSystem: "Android",
                description: publicPages["/"].description,
              },
            ],
          }).replace(/</g, "\\u003c") }}
        />
      </main>
    </div>
  );
}
