import About from "@/components/home/About";
import Explore from "@/components/home/Explore";
import FeaturedCharacters from "@/components/home/FeaturedCharacters";
import Franchise from "@/components/home/Franchise";

// Rebuild once a day so the featured characters change.
export const revalidate = 86400;

export default function Home() {
  return (
    <main>
      <h1 className="sr-only">Avatar Wiki</h1>
      <About />
      <Explore />
      <Franchise />
      <FeaturedCharacters />
    </main>
  );
}
