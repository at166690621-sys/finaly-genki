import Image from "next/image";
import Link from "next/link";
import type { ReactElement } from "react";
import firstImage from "../../../public/image.png";
import secondImage from "../../../public/image copy.png";
import thirdImage from "../../../public/image copy 2.png";
import { DownloadButton } from "./download-button";
import styles from "./hero.module.css";

export function Hero(): ReactElement {
  return (
    <section className={styles.hero} aria-labelledby="hero-title">
      <div className={styles.left}>
        <div className={styles.content}>
          <h1 className={styles.heading} id="hero-title">
            Beyond Limits
          </h1>
          <p className={styles.description}>
            A Lifestyle shaped by Movement, Discipline, and the Pursuit of
            Personal Growth. Genki explores the Connection Between Physical
            Strength, Mindful Nutrition, and Everyday well-being—where every
            step, every meal, and every small achievement becomes part of a
            Greater Transformation.
          </p>
          <DownloadButton
            href={
              process.env.NEXT_PUBLIC_GENKI_DOWNLOAD_URL ||
              "https://github.com/rex-working/genki-apk/releases/download/v1.0.1/genkiv1.0.1.1.apk"
            }
          />
          <p className={styles.storeAvailability} id="download">
            Coming soon on Google Play and the App Store.
          </p>
          <p className={styles.storeAvailability}>
            The MCP server has been released. <Link className={styles.contactLink} href="/contact-us">Contact us</Link> to use it.
          </p>
        </div>

        <footer className={styles.footer}>
          <p>An everyday health experience. Est. 2026.</p>
        </footer>
      </div>

      <div className={styles.right}>
        <div className={styles.gallery}>
          <figure className={styles.visual}>
            <Image
              className={styles.image}
              src={firstImage}
              alt="Genki running poster: Consistency over intensity. Built by discipline, every single day."
              sizes="(max-width: 960px) 33vw, 23vw"
              preload
            />
          </figure>
          <figure className={styles.visual}>
            <Image
              className={styles.image}
              src={secondImage}
              alt="Genki health and movement poster"
              sizes="(max-width: 960px) 33vw, 23vw"
            />
          </figure>
          <figure className={styles.visual}>
            <Image
              className={styles.image}
              src={thirdImage}
              alt="Genki fitness and wellbeing poster"
              sizes="(max-width: 960px) 33vw, 23vw"
            />
          </figure>
        </div>
      </div>
    </section>
  );
}
