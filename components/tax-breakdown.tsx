import { InfoPopover } from "@/components/info-popover";
import { TaxBreakdownDonut } from "@/components/tax-breakdown-donut";
import type { DonutSlice } from "@/components/tax-breakdown-donut";
import {
  DIESEL_LITERS_PER_METRIC_TON_NB,
  DIESEL_STANDARD_DENSITY_NB,
} from "@/lib/diesel-prices-payload";
import { formatNbKr, formatNbShortDate } from "@/lib/format-nb";
import {
  PUMP_PRICE_STACK_LAYERS_TOOLTIP,
  pumpPriceComponents,
} from "@/lib/pump-price-model";
import type { PumpPriceLayerKey } from "@/lib/pump-price-model";
import { getRegionPriceProfile } from "@/lib/regional-price-model";
import type { RegionId } from "@/lib/regional-price-model";

const BREAKDOWN_HINTS: Record<PumpPriceLayerKey, string> = {
  co2: "Miljøavgift på utslipp ved forbrenning av fossil diesel.",
  distribution:
    "Modellert påslag for lager, transport, drift og margin frem til stasjonen. Varierer mye lokalt.",
  mva: "25 % merverdiavgift beregnet på summen av råvare, distribusjon, veibruksavgift og CO₂-avgift.",
  raw: `Selve dieselråvaren før avgifter. Omregnet fra USD per tonn med standardtetthet ${DIESEL_STANDARD_DENSITY_NB} kg/l (${DIESEL_LITERS_PER_METRIC_TON_NB} l/tonn) og valutakurs fra Norges Bank.`,
  veibruks:
    "Statlig avgift på drivstoff til veibruk som bidrar til å dekke kostnader ved veitrafikk.",
};

interface BreakdownSlice extends DonutSlice {
  description: string;
}

interface TaxBreakdownProps {
  dutyReferenceDate: string;
  rawPrice: number;
  regionId: RegionId;
}

export const TaxBreakdown = ({
  dutyReferenceDate,
  rawPrice,
  regionId,
}: TaxBreakdownProps) => {
  const region = getRegionPriceProfile(regionId);
  const formattedDutyDate = formatNbShortDate(dutyReferenceDate);
  const c = pumpPriceComponents(rawPrice, regionId, dutyReferenceDate);
  const totalPrice = c.total;
  const totalTaxes = c.veibruks + c.co2 + c.mva;
  const taxPercent = totalPrice > 0 ? (totalTaxes / totalPrice) * 100 : 0;

  const components: BreakdownSlice[] = PUMP_PRICE_STACK_LAYERS_TOOLTIP.map(
    (layer) => ({
      color: layer.color,
      description: BREAKDOWN_HINTS[layer.key],
      key: layer.key,
      name: layer.name,
      sharePercent: totalPrice > 0 ? (c[layer.key] / totalPrice) * 100 : 0,
      value: c[layer.key],
    })
  );

  const donutSlices: DonutSlice[] = components.map(
    ({ color, key, name, sharePercent, value }) => ({
      color,
      key,
      name,
      sharePercent,
      value,
    })
  );

  return (
    <div className="flex h-full flex-col justify-between rounded-2xl border border-border bg-card p-6 md:p-7">
      <div>
        <div className="mb-5">
          <h3 className="mb-1 text-lg font-semibold text-foreground">
            Fordeling i dag
          </h3>
          <p className="text-sm text-muted-foreground">
            {region.label} · Avgifter per {formattedDutyDate}
          </p>
        </div>

        <TaxBreakdownDonut slices={donutSlices} totalPrice={totalPrice} />

        <div className="space-y-2">
          {components.map((component) => (
            <div
              key={component.key}
              className="flex items-center justify-between gap-2"
            >
              <div className="flex min-w-0 items-center gap-2">
                <span
                  className="size-2.5 shrink-0 rounded-full"
                  style={{ backgroundColor: component.color }}
                />
                <span className="truncate text-sm text-muted-foreground">
                  {component.name}
                </span>
                <InfoPopover label={component.name} side="top">
                  <p>{component.description}</p>
                </InfoPopover>
              </div>
              <span className="shrink-0 text-sm font-medium tabular-nums text-foreground">
                {formatNbKr(component.value, 2)} kr
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-6 border-t border-border pt-5">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-muted-foreground">
            Andel avgifter inkl. MVA
          </span>
          <span className="text-lg font-bold tabular-nums text-foreground">
            {taxPercent.toFixed(0)}&nbsp;%
          </span>
        </div>
        <p className="mt-1 text-xs text-muted-foreground">
          {formatNbKr(totalTaxes, 2)} kr/l går til staten i veibruksavgift,
          CO₂-avgift og MVA.
        </p>
        <p className="mt-2.5 text-xs text-muted-foreground">
          Kjører du anleggsmaskin eller fiskefartøy?{" "}
          <a
            href="#bruksomrader"
            className="font-medium text-primary underline underline-offset-4 hover:opacity-80"
          >
            Se satser per bruksområde
          </a>
          .
        </p>
      </div>
    </div>
  );
};
