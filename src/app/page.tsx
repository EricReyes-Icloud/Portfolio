import { Hero } from "@/sections/Hero/Hero";
import { HeroScrollTransition } from "@/sections/Hero/HeroScrollTransition";
import { ProjectsIntro } from "@/sections/ProjectsIntro/ProjectsIntro";

export default function Home() {
  return (
    <main>
      <HeroScrollTransition>
        <Hero />
      </HeroScrollTransition>
      <ProjectsIntro />
    </main>
  );
}
