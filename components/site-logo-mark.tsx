import Image from "next/image";

import { cn } from "@/lib/utils";

const ALT = "Dieselpris.no";

export const SiteLogoMark = ({
  className,
  decorative = false,
}: {
  className?: string;
  decorative?: boolean;
}) => (
  <Image
    alt={decorative ? "" : ALT}
    aria-hidden={decorative || undefined}
    className={cn("object-contain", className)}
    height={32}
    src="/logo.svg"
    width={32}
  />
);
