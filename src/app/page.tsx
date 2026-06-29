import Nav from "@/components/Nav";
import Hero from "@/components/Hero";
import Works from "@/components/Works";
import About from "@/components/About";
import Contact from "@/components/Contact";
import { getWorks } from "@/lib/notion";

export const revalidate = 3600;

export default async function Home() {
  const works = await getWorks();

  return (
    <>
      <Nav />
      <main>
        <Hero />
        <Works works={works} />
        <About />
        <Contact />
      </main>
    </>
  );
}
