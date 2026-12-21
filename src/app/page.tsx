import { Hero } from "@/sections/Hero/Hero";
import { HeroScrollTransition } from "@/sections/Hero/HeroScrollTransition";

export default function Home() {
  return (
    <main>
      <HeroScrollTransition>
        <Hero />
      </HeroScrollTransition>
    </main>
  );
}
