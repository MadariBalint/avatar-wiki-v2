import Link from "next/link";

import avatarFaaLogo from "@/assets/icons/avatar-faa-logo.webp";
import avatarLogo from "@/assets/icons/avatar-logo.webp";
import avatarTwowLogo from "@/assets/icons/avatar-twow-logo.webp";
import avatarsLogo from "@/assets/icons/avatars-logo.webp";
import faunaLogo from "@/assets/icons/fauna-logo.webp";
import floraLogo from "@/assets/icons/flora-logo.webp";
import gamesLogo from "@/assets/icons/games-logo.webp";
import gunLogo from "@/assets/icons/gun-logo.webp";
import humanLogo from "@/assets/icons/human-logo.webp";
import naviLogo from "@/assets/icons/navi-logo.webp";
import rdaLogo from "@/assets/icons/RDA-logo.webp";
import vehicleLogo from "@/assets/icons/vehicle-logo.webp";

import Section from "./Section";
import SectionHeading from "./SectionHeading";

const ITEMS = [
  { href: "/avatar", label: "Avatar", icon: avatarLogo },
  {
    href: "/avatar-twow",
    label: "Avatar: The Way of Water",
    icon: avatarTwowLogo,
  },
  { href: "/avatar-faa", label: "Avatar: Fire and Ash", icon: avatarFaaLogo },
  { href: "/category/games", label: "Games", icon: gamesLogo },
  { href: "/category/avatars", label: "Avatars", icon: avatarsLogo },
  { href: "/category/navi", label: "Na'vi", icon: naviLogo },
  { href: "/category/humans", label: "Humans", icon: humanLogo },
  { href: "/category/flora", label: "Flora", icon: floraLogo },
  { href: "/category/fauna", label: "Fauna", icon: faunaLogo },
  { href: "/category/rda", label: "RDA", icon: rdaLogo },
  { href: "/category/vehicles", label: "Vehicles", icon: vehicleLogo },
  { href: "/category/weapons", label: "Weapons", icon: gunLogo },
];

export default function Explore() {
  return (
    <Section>
      <SectionHeading title="Explore" />
      <div className="grid grid-cols-6 justify-center justify-items-center gap-y-3 py-3 lg:grid-cols-[repeat(6,max-content)] lg:gap-x-3">
        {ITEMS.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            aria-label={item.label}
            className="transition-all duration-250 hover:scale-115"
          >
            <div className="relative">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                className="rounded-full"
                src={item.icon.src}
                width={item.icon.width}
                height={item.icon.height}
                alt=""
              />
            </div>
          </Link>
        ))}
      </div>
    </Section>
  );
}
