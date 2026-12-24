export default function SectionHeading({ title }: { title: string }) {
  return (
    <h2 className="font-papyrus mt-7 mb-3 rounded-xl bg-sky-300 px-4 py-2 text-2xl">
      {title}
    </h2>
  );
}
