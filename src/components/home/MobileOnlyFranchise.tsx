import FranchiseElement, {
  FRANCHISE_GROUPS,
  type FranchiseItem,
} from "./FranchiseElement";

/** Phones: every group as a single column. */
export default function MobileOnlyFranchise({
  items,
}: {
  items: FranchiseItem[];
}) {
  return (
    <div className="flex flex-col items-center">
      {FRANCHISE_GROUPS.map(({ type, label }) => (
        <div key={type} className="flex flex-col items-center">
          <h3 className="font-papyrus pt-8 text-3xl text-shadow-lg">
            {label}:
          </h3>
          {items
            .filter((item) => item.type === type)
            .map((item) => (
              <FranchiseElement key={item.id} item={item} />
            ))}
        </div>
      ))}
    </div>
  );
}
