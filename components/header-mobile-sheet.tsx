"use client";

import Link from "next/link";

import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

interface HeaderMobileSheetProps {
  activeNav: "news" | "prices";
  onOpenChange: (open: boolean) => void;
  open: boolean;
  sectionBasePath: string;
  showRegionSelect: boolean;
}

const mobileNavLinkClass = function mobileNavLinkClass(isActive: boolean) {
  return cn(
    "rounded-lg px-3 py-3 text-base font-medium transition-colors",
    isActive
      ? "bg-primary/10 text-primary font-semibold"
      : "text-muted-foreground hover:bg-secondary hover:text-foreground"
  );
};

export const HeaderMobileSheet = ({
  activeNav,
  onOpenChange,
  open,
  sectionBasePath,
  showRegionSelect,
}: HeaderMobileSheetProps) => {
  const closeMobile = () => {
    onOpenChange(false);
  };

  return (
    <Sheet onOpenChange={onOpenChange} open={open}>
      <SheetContent className="w-[min(100%,20rem)]" side="right">
        <SheetHeader>
          <SheetTitle>Meny</SheetTitle>
        </SheetHeader>
        <nav
          aria-label="Hovedmeny"
          className="flex flex-col gap-1 px-2 pt-2 pb-6"
        >
          {showRegionSelect ? (
            <>
              <a
                className={mobileNavLinkClass(activeNav === "prices")}
                href={`${sectionBasePath}#priser`}
                onClick={closeMobile}
              >
                Priser
              </a>
              <a
                className={mobileNavLinkClass(false)}
                href={`${sectionBasePath}#fremover`}
                onClick={closeMobile}
              >
                Fremover
              </a>
              <a
                className={mobileNavLinkClass(false)}
                href={`${sectionBasePath}#avgifter`}
                onClick={closeMobile}
              >
                Avgifter
              </a>
            </>
          ) : (
            <Link
              className={mobileNavLinkClass(activeNav === "prices")}
              href="/"
              onClick={closeMobile}
            >
              Priser
            </Link>
          )}
          <Link
            className={mobileNavLinkClass(activeNav === "news")}
            href="/nyheter"
            onClick={closeMobile}
          >
            Nyheter
          </Link>
        </nav>
      </SheetContent>
    </Sheet>
  );
};
