"use client";

import { Menu } from "lucide-react";
import dynamic from "next/dynamic";
import { useState } from "react";

import { Button } from "@/components/ui/button";

const LazyHeaderMobileSheet = dynamic(
  () =>
    import("@/components/header-mobile-sheet").then(
      (mod) => mod.HeaderMobileSheet
    ),
  { ssr: false }
);

interface HeaderMobileMenuProps {
  activeNav: "news" | "prices";
  sectionBasePath: string;
  showRegionSelect: boolean;
}

export const HeaderMobileMenu = ({
  activeNav,
  sectionBasePath,
  showRegionSelect,
}: HeaderMobileMenuProps) => {
  const [open, setOpen] = useState(false);
  const [hasOpened, setHasOpened] = useState(false);

  const handleOpen = () => {
    setHasOpened(true);
    setOpen(true);
  };

  return (
    <>
      <Button
        aria-expanded={open}
        aria-label="Åpne meny"
        className="md:hidden"
        onClick={handleOpen}
        size="icon"
        type="button"
        variant="outline"
      >
        <Menu className="size-4" />
      </Button>
      {hasOpened ? (
        <LazyHeaderMobileSheet
          activeNav={activeNav}
          onOpenChange={setOpen}
          open={open}
          sectionBasePath={sectionBasePath}
          showRegionSelect={showRegionSelect}
        />
      ) : null}
    </>
  );
};
