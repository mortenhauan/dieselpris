"use client";

import { Info } from "lucide-react";
import type { ReactNode } from "react";

import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";

interface InfoPopoverProps {
  label: string;
  title?: string;
  children: ReactNode;
  tone?: "light" | "primary";
  align?: "start" | "center" | "end";
  side?: "top" | "bottom";
  className?: string;
}

export const InfoPopover = ({
  align = "start",
  children,
  className,
  label,
  side = "bottom",
  title,
  tone = "light",
}: InfoPopoverProps) => (
  <Popover>
    <PopoverTrigger asChild>
      <button
        type="button"
        className={cn(
          "inline-flex size-7 shrink-0 items-center justify-center rounded-full outline-none transition-colors focus-visible:ring-2",
          tone === "primary"
            ? "text-primary-foreground/75 hover:bg-primary-foreground/15 hover:text-primary-foreground focus-visible:ring-primary-foreground/50"
            : "text-muted-foreground hover:bg-secondary hover:text-foreground focus-visible:ring-ring/40",
          className
        )}
        aria-label={`Forklaring: ${label}`}
      >
        <Info className="size-4" aria-hidden />
      </button>
    </PopoverTrigger>
    <PopoverContent
      align={align}
      side={side}
      sideOffset={6}
      className="w-[min(21rem,calc(100vw-2rem))] rounded-xl border border-border bg-popover p-3.5 text-xs leading-relaxed text-popover-foreground shadow-lg"
    >
      {title ? (
        <p className="mb-2 border-b border-border pb-2 font-semibold text-foreground">
          {title}
        </p>
      ) : null}
      <div className="space-y-2 text-muted-foreground">{children}</div>
    </PopoverContent>
  </Popover>
);
