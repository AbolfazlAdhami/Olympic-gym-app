import Image from "next/image";
import styles from "@/styles/landing.module.css";

export function HeroVisual() {
  return (
    <div className={styles.scene}>
      <div className={styles.stage}>
        <div className={styles.portrait}>
          <Image src="/images/training-hero.webp" alt="" sizes="(max-width: 760px) 86vw, 460px" fill preload />
        </div>
        <figure className={styles.exercise}>
          <Image src="/images/bench-press.jpg" alt="نمای اجرای پرس سینه با هالتر" width={88} height={64} />
          <figcaption>
            <strong>پرس سینه با هالتر</strong>
            <span>عضلهٔ هدف · سینه</span>
          </figcaption>
        </figure>
      </div>
    </div>
  );
}
