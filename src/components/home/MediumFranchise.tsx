import FranchiseElement, {
  FRANCHISE_GROUPS,
  type FranchiseItem,
} from "./FranchiseElement";

/** Tablets: every group as two columns. */
export default function MediumFranchise({ items }: { items: FranchiseItem[] }) {
  return (
    <div className="flex flex-col items-center">
      {FRANCHISE_GROUPS.map(({ type, label }) => {
        const group = items.filter((item) => item.type === type);
        return (
          <div key={type} className="flex flex-col items-center">
            <h3 className="font-papyrus pt-8 text-3xl text-shadow-lg">
              {label}:
            </h3>
            <div className="grid grid-cols-2 gap-y-5">
              {group.map((item, i) => (
                <FranchiseElement
                  key={item.id}
                  item={item}
                  linkClassName="transition-all duration-150 hover:scale-105"
                  className={
                    i === group.length - 1 && group.length % 2 === 1
                      ? "col-span-2"
                      : ""
                  }
                />
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
