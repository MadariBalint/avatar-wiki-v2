import NotFoundHelp from "@/components/NotFoundHelp";

export default function NotFound() {
  return (
    <main className="page-x mx-auto max-w-md py-10">
      <h1 className="font-papyrus text-center text-3xl md:text-4xl">
        404 - Article not found
      </h1>
      <NotFoundHelp />
    </main>
  );
}
