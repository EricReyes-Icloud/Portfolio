import Image from "next/image";
import Link from "next/link";
import { HeroBackground } from "@/components/hero/HeroBackground";
import { ContactCarousel } from "@/components/hero/ContactCarousel";
import { TextReveal } from "@/components/ui/TextReveal";
import styles from "./Hero.module.css";

const NAV_ITEMS = [
  { label: "Sobre mí", href: "/sobre-mi" },
  { label: "Laboratorio", href: "/laboratorio" },
  { label: "Enfoque", href: "/enfoque" },
  { label: "Contacto", href: "/contacto" },
] as const;

export function Hero() {
  return (
    <section className={styles.hero} aria-label="Hero">
      <HeroBackground />
      <div className={styles.content} data-hero-content>
        <p className={styles.eyebrow}>Portfolio</p>
        <nav className={styles.nav} aria-label="Navegación principal">
          {NAV_ITEMS.map((item) => (
            <Link key={item.href} className={styles.navLink} href={item.href}>
              {item.label}
            </Link>
          ))}
        </nav>

        <div className={styles.inner}>
          <div className={styles.titleWrap}>
            <TextReveal as="h1" className={styles.title} delay={0.1} trigger="mount">
              Eric Reyes.
            </TextReveal>
          </div>
          <div className={styles.descriptionWrap}>
            <TextReveal
              as="p"
              className={styles.description}
              delay={1.25}
              trigger="mount"
            >
              Desarrollador Full Stack.
            </TextReveal>
          </div>
          <ContactCarousel />
        </div>

        <div className={styles.portrait}>
          <Image
            src="/imgs/Foto%20profesional.png"
            alt="Foto profesional de Eric Reyes"
            width={300}
            height={300}
            className={styles.portraitImage}
            priority
          />
        </div>
      </div>
    </section>
  );
}
