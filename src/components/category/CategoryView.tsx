"use client";

import { motion } from "motion/react";
import Image from "next/image";
import Link from "next/link";

import { motionState } from "@/lib/motion";

export type CategoryViewItem = {
  id: string;
  label: string;
  imageSrc: string | null;
};

const containerVariants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08 } },
};

const itemVariants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { duration: 0.35 } },
};

/** Card with a picture and a name (port of the old CategoryBox). */
function CategoryBox({ item }: { item: CategoryViewItem }) {
  return (
    <div className="flex flex-col items-center transition-all duration-250 hover:scale-110">
      <div className="h-54 w-48">
        {item.imageSrc && (
          <div className="relative h-full w-full">
            <Image
              className="object-contain"
              src={item.imageSrc}
              alt={`${item.label} photo`}
              fill
              sizes="192px"
            />
          </div>
        )}
      </div>
      {item.label}
    </div>
  );
}

/** Today's featured entries, fading in one after another. */
export function FeaturedGrid({ items }: { items: CategoryViewItem[] }) {
  return (
    <motion.ul
      className="flex max-w-sm flex-wrap justify-center gap-2 md:max-w-lg md:gap-4 lg:max-w-3xl lg:gap-x-10 lg:gap-y-10 xl:max-w-5xl xl:gap-x-15 xl:gap-y-15"
      variants={containerVariants}
      initial={motionState.navigated ? "hidden" : false}
      animate="show"
    >
      {items.map((item) => (
        <motion.li key={item.id} variants={itemVariants}>
          <Link href={`/${item.id}`}>
            <CategoryBox item={item} />
          </Link>
        </motion.li>
      ))}
    </motion.ul>
  );
}
