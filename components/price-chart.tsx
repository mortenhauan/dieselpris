import type { PriceChartCanvasProps } from "@/components/price-chart-canvas";
import { PriceChartLazy } from "@/components/price-chart-lazy";
import { PUMP_PRICE_STACK_LAYERS_TOOLTIP } from "@/lib/pump-price-model";

export const PriceChart = ({
  monthTicks,
  spanYears,
  stackedData,
  yDomain,
  yTicks,
}: PriceChartCanvasProps) => (
  <div className="flex w-full flex-1 flex-col justify-between">
    <div className="h-[240px] w-full sm:h-[300px] md:h-[360px]">
      <PriceChartLazy
        monthTicks={monthTicks}
        spanYears={spanYears}
        stackedData={stackedData}
        yDomain={yDomain}
        yTicks={yTicks}
      />
    </div>
    <div className="mt-4 flex flex-wrap justify-center gap-x-4 gap-y-2">
      {PUMP_PRICE_STACK_LAYERS_TOOLTIP.map((layer) => (
        <span
          key={layer.key}
          className="inline-flex items-center gap-1.5 text-xs text-muted-foreground"
        >
          <span
            className="size-2.5 shrink-0 rounded-full"
            style={{ backgroundColor: layer.color }}
          />
          {layer.name}
        </span>
      ))}
    </div>
  </div>
);
