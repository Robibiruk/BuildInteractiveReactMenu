import type { ComponentType, SVGProps } from "react";
import type { IconArchetype } from "../menu";

type IconProps = SVGProps<SVGSVGElement>;

const shared = {
  viewBox: "0 0 120 120",
  stroke: "#e5a850",
  strokeWidth: 1.25,
  fill: "none",
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
};

export function EspressoCup(props: IconProps) {
  return (
    <svg {...shared} {...props}>
      <path d="M28 47h51v22a21 21 0 0 1-21 21h-9a21 21 0 0 1-21-21V47Z" />
      <path d="M79 54h8a12 12 0 0 1 0 24h-9M22 96h69M40 38c-5-6 6-10 0-17M58 38c-5-6 6-10 0-17" />
    </svg>
  );
}

export function TallGlass(props: IconProps) {
  return (
    <svg {...shared} {...props}>
      <path d="M35 25h50l-6 70H41l-6-70ZM38 42h44M48 20l8 21 19 20" />
      <path d="M48 61c6-5 17-5 23 0M50 75c5-4 14-4 19 0" />
    </svg>
  );
}

export function JebenaPot(props: IconProps) {
  return (
    <svg {...shared} {...props}>
      <path d="M52 17h16l-2 20c13 7 20 21 17 38-3 18-16 28-31 28S24 93 22 75c-2-15 5-29 19-37l-2-21h13Z" />
      <path d="M66 46c17-7 26-3 30 3l-13 10M40 42h26M30 91c15 6 31 6 45 0M51 17V8h18" />
    </svg>
  );
}

export function TeaCup(props: IconProps) {
  return (
    <svg {...shared} {...props}>
      <path d="M25 43h58v28a22 22 0 0 1-22 22H47a22 22 0 0 1-22-22V43Z" />
      <path d="M83 51h8a11 11 0 0 1 0 22h-8M18 99h79M43 34c-5-6 6-10 0-17M63 34c-5-6 6-10 0-17" />
      <path d="M54 43v21M49 65h10" />
    </svg>
  );
}

export function BreakfastPlate(props: IconProps) {
  return (
    <svg {...shared} {...props}>
      <ellipse cx="60" cy="62" rx="43" ry="31" />
      <ellipse cx="60" cy="62" rx="32" ry="21" />
      <path d="M46 62c4-10 23-12 29-1 5 10-5 18-16 16-10-1-17-7-13-15Z" />
      <circle cx="61" cy="62" r="7" />
    </svg>
  );
}

export function Bottle(props: IconProps) {
  return (
    <svg {...shared} {...props}>
      <path d="M49 13h22v13l7 10v60c0 6-4 10-10 10H52c-6 0-10-4-10-10V36l7-10V13Z" />
      <path d="M49 26h22M42 47h36M42 82h36M53 13V7h14v6" />
      <path d="M53 59c5-4 9-4 14 0s8 4 11 2" />
    </svg>
  );
}

export const architecturalIcons: Record<IconArchetype, ComponentType<IconProps>> = {
  espressoCup: EspressoCup,
  tallGlass: TallGlass,
  jebenaPot: JebenaPot,
  teaCup: TeaCup,
  breakfastPlate: BreakfastPlate,
  bottle: Bottle,
};
