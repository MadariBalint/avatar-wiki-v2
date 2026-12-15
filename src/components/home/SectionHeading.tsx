export default function SectionHeading({ title }: { title: string }) {
  return (
    <div className="m-5 rounded-2xl bg-sky-300 p-2 text-center text-2xl font-semibold shadow-lg shadow-gray-400 lg:text-start">
      <h2 className="font-papyrus m-1 pt-1">{title}</h2>
    </div>
  );
}
