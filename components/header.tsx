import Link from "next/link";

import { HeaderMobileMenu } from "@/components/header-mobile-menu";
import { HeaderRegionSelect } from "@/components/header-region-select";
import { SiteLogoMark } from "@/components/site-logo-mark";
import { regionPath } from "@/lib/region-route";
import { DEFAULT_REGION_ID } from "@/lib/regional-price-model";
import type { RegionId } from "@/lib/regional-price-model";
import { cn } from "@/lib/utils";

interface HeaderProps {
  activeNav?: "news" | "prices";
  selectedRegionId?: RegionId;
  variant?: "content" | "region";
}

const navLinkClass = function navLinkClass(isActive: boolean) {
  return cn(
    "font-medium transition-colors",
    isActive
      ? "text-primary font-semibold"
      : "text-muted-foreground hover:text-foreground"
  );
};

export const Header = ({
  activeNav = "prices",
  selectedRegionId = DEFAULT_REGION_ID,
  variant = "region",
}: HeaderProps) => {
  const sectionBasePath = regionPath(selectedRegionId);
  const showRegionSelect = variant === "region";

  return (
    <header className="sticky top-0 z-50 border-border/60 border-b bg-background/90 backdrop-blur-lg">
      <div className="mx-auto max-w-6xl px-4 py-3 sm:px-6 md:py-3.5">
        <div className="flex items-center gap-3">
          <Link className="group flex shrink-0 items-center gap-2.5" href="/">
            <SiteLogoMark
              className="h-8 w-8 shrink-0 transition-transform group-hover:scale-105"
              decorative
            />
            <span className="font-semibold text-base text-foreground tracking-tight">
              dieselpris<span className="text-muted-foreground">.no</span>
            </span>
          </Link>

          <div className="flex min-w-0 flex-1 items-center justify-end gap-2 md:gap-5">
            {showRegionSelect ? (
              <HeaderRegionSelect selectedRegionId={selectedRegionId} />
            ) : null}

            <HeaderMobileMenu
              activeNav={activeNav}
              sectionBasePath={sectionBasePath}
              showRegionSelect={showRegionSelect}
            />

            <nav
              aria-label="Hovedmeny"
              className="hidden items-center gap-5 text-sm md:flex lg:gap-6"
            >
              {showRegionSelect ? (
                <>
                  <a
                    className={navLinkClass(activeNav === "prices")}
                    href={`${sectionBasePath}#priser`}
                  >
                    Priser
                  </a>
                  <a
                    className={navLinkClass(false)}
                    href={`${sectionBasePath}#fremover`}
                  >
                    Fremover
                  </a>
                  <a
                    className={navLinkClass(false)}
                    href={`${sectionBasePath}#avgifter`}
                  >
                    Avgifter
                  </a>
                </>
              ) : (
                <Link className={navLinkClass(activeNav === "prices")} href="/">
                  Priser
                </Link>
              )}
              <Link
                className={navLinkClass(activeNav === "news")}
                href="/nyheter"
              >
                Nyheter
              </Link>
            </nav>
          </div>
        </div>
      </div>
    </header>
  );
};
