"use client";

import { useState } from "react";

import { formatNbKr } from "@/lib/format-nb";
import type { PumpPriceLayerKey } from "@/lib/pump-price-model";

export interface DonutSlice {
  color: string;
  key: PumpPriceLayerKey;
  name: string;
  sharePercent: number;
  value: number;
}

interface TaxBreakdownDonutProps {
  slices: readonly DonutSlice[];
  totalPrice: number;
}

const SIZE = 176;
const CX = SIZE / 2;
const CY = SIZE / 2;
const OUTER_R = 80;
const INNER_R = 54;
const GAP_DEG = 2;

const round2 = (n: number): number => Math.round(n * 100) / 100;

const polar = (r: number, angleDeg: number) => {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return {
    x: round2(CX + r * Math.cos(rad)),
    y: round2(CY + r * Math.sin(rad)),
  };
};

const donutArcPath = (startDeg: number, endDeg: number): string => {
  const span = Math.max(0.5, endDeg - startDeg);
  const largeArc = span > 180 ? 1 : 0;
  const o1 = polar(OUTER_R, startDeg);
  const o2 = polar(OUTER_R, endDeg);
  const i1 = polar(INNER_R, endDeg);
  const i2 = polar(INNER_R, startDeg);
  return `M ${o1.x} ${o1.y} A ${OUTER_R} ${OUTER_R} 0 ${largeArc} 1 ${o2.x} ${o2.y} L ${i1.x} ${i1.y} A ${INNER_R} ${INNER_R} 0 ${largeArc} 0 ${i2.x} ${i2.y} Z`;
};

const buildSlicePaths = (slices: readonly DonutSlice[]) => {
  const positive = slices.filter((s) => s.value > 0);
  const sum = positive.reduce((acc, s) => acc + s.value, 0);
  if (sum <= 0) {
    return [];
  }
  const gap = positive.length > 1 ? GAP_DEG : 0;
  let cursor = 0;
  return positive.map((slice) => {
    const sweep = (slice.value / sum) * 360;
    const start = cursor + gap / 2;
    const end = cursor + sweep - gap / 2;
    cursor += sweep;
    return {
      d: donutArcPath(start, end > start ? end : start + 0.5),
      slice,
    };
  });
};

export const TaxBreakdownDonut = ({
  slices,
  totalPrice,
}: TaxBreakdownDonutProps) => {
  const [activeKey, setActiveKey] = useState<PumpPriceLayerKey | null>(null);
  const paths = buildSlicePaths(slices);
  const activeSlice =
    activeKey === null
      ? null
      : (slices.find((s) => s.key === activeKey) ?? null);

  return (
    <div
      className="relative mb-5 flex h-44 items-center justify-center"
      onMouseLeave={() => {
        setActiveKey(null);
      }}
    >
      <svg
        aria-label="Prisfordeling per liter"
        className="size-44 overflow-visible"
        role="img"
        viewBox={`0 0 ${SIZE} ${SIZE}`}
      >
        {paths.map(({ d, slice }) => {
          const isDimmed = activeKey !== null && activeKey !== slice.key;
          const sliceLabel = `${slice.name}: ${formatNbKr(slice.value, 2)} kr/l (${slice.sharePercent.toFixed(0)} %)`;
          return (
            <path
              key={slice.key}
              aria-label={sliceLabel}
              className="cursor-pointer transition-opacity duration-150 focus:outline-none"
              d={d}
              fill={slice.color}
              opacity={isDimmed ? 0.55 : 1}
              onBlur={() => {
                setActiveKey(null);
              }}
              onFocus={() => {
                setActiveKey(slice.key);
              }}
              onMouseEnter={() => {
                setActiveKey(slice.key);
              }}
              tabIndex={0}
            />
          );
        })}
      </svg>

      <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
        <div className="text-center">
          <p className="text-3xl font-bold tabular-nums text-foreground">
            {formatNbKr(totalPrice, 2)}
          </p>
          <p className="text-xs text-muted-foreground">kr/l</p>
        </div>
      </div>

      {activeSlice ? (
        <div className="pointer-events-none absolute -top-2 left-1/2 z-10 -translate-x-1/2 rounded-lg border border-border bg-card px-3 py-2 text-xs shadow-lg">
          <div className="flex items-center gap-2 whitespace-nowrap font-medium text-foreground">
            <span
              className="size-2 shrink-0 rounded-full"
              style={{ backgroundColor: activeSlice.color }}
            />
            <span>{activeSlice.name}</span>
          </div>
          <p className="mt-1 whitespace-nowrap tabular-nums text-muted-foreground">
            <strong className="font-semibold text-foreground">
              {formatNbKr(activeSlice.value, 2)} kr/l
            </strong>{" "}
            ({activeSlice.sharePercent.toFixed(0)}&nbsp;%)
          </p>
        </div>
      ) : null}
    </div>
  );
};
