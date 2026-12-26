/** Pictures for the category tiles on the home page and in the menu. */
import type { StaticImageData } from "next/image";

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

import charactersPicture from "../../public/images/characters/neytiri-face.webp";
import placesPicture from "../../public/images/locations/hallelujah.webp";

export type NavTile = { href: string; label: string; icon: StaticImageData };

export const FILM_TILES: NavTile[] = [
  { href: "/avatar", label: "Avatar", icon: avatarLogo },
  { href: "/avatar-twow", label: "The Way of Water", icon: avatarTwowLogo },
  { href: "/avatar-faa", label: "Fire and Ash", icon: avatarFaaLogo },
];

export const CATEGORY_TILES: NavTile[] = [
  {
    href: "/category/characters",
    label: "Characters",
    icon: charactersPicture,
  },
  { href: "/category/navi", label: "Na'vi", icon: naviLogo },
  { href: "/category/humans", label: "Humans", icon: humanLogo },
  { href: "/category/avatars", label: "Avatars", icon: avatarsLogo },
  { href: "/category/fauna", label: "Fauna", icon: faunaLogo },
  { href: "/category/flora", label: "Flora", icon: floraLogo },
  { href: "/category/places", label: "Places", icon: placesPicture },
  { href: "/category/rda", label: "RDA", icon: rdaLogo },
  { href: "/category/vehicles", label: "Vehicles", icon: vehicleLogo },
  { href: "/category/weapons", label: "Weapons", icon: gunLogo },
  { href: "/category/games", label: "Games", icon: gamesLogo },
];
