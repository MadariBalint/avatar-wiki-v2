import About from "@/components/home/About";
import Explore from "@/components/home/Explore";
import FeaturedCharacters from "@/components/home/FeaturedCharacters";
import Franchise from "@/components/home/Franchise";
import Places from "@/components/home/Places";

// Rebuild once a day so the featured characters change.
export const revalidate = 86400;

export default function Home() {
  return (
    <main className="page-x mx-auto max-w-5xl pt-5">
      <h1 className="font-papyrus text-3xl md:text-center md:text-5xl">
        Explore Pandora
      </h1>
      <p className="mt-1 text-sm text-sky-950/80 md:text-center">
        Characters, creatures, places and the RDA
      </p>
      <Explore />
      <FeaturedCharacters />
      <Places />
      <Franchise />
      <About />
    </main>
  );
}
