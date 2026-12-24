import SectionHeading from "@/components/SectionHeading";

export default function About() {
  return (
    <section>
      <SectionHeading title="About the site" />
      <p className="max-w-prose text-sm leading-7">
        This avatar wiki is a personal project made with passion. Since I am an
        Avatar fan I wanted to create a small wiki-like website to showcase my
        skills in web development and also to showcase my obsession with the
        franchise.
        <br />
        <br />
        On this webpage you can find some detailed and interesting information
        about the world of Pandora.
      </p>
    </section>
  );
}
