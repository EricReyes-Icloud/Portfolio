import { HeroParticles } from "./HeroParticles";
import styles from "./HeroBackground.module.css";

export function HeroBackground() {
  return (
    <div className={styles.root} data-hero-background aria-hidden="true">
      <div className={styles.linear} />
      <div className={styles.glow} />
      <div className={styles.vignette} />
      <div className={styles.grain} />
      <HeroParticles />
    </div>
  );
}
