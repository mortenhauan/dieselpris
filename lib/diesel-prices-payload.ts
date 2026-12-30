import type { IceUlsContractRow } from "@/lib/ice-uls-forward-contracts";
import { getOsloDutyDate } from "@/lib/pump-price-model";

/** ICE Low Sulphur Gasoil standard density (0.845 kg/L at 15 °C: 118.35 m³ per 100 MT). */
export const DIESEL_STANDARD_DENSITY_KG_PER_LITER = 0.845 as const;
export const DIESEL_LITERS_PER_METRIC_TON = 1183.5 as const;
export const DIESEL_LITERS_PER_METRIC_TON_NB =
  DIESEL_LITERS_PER_METRIC_TON.toLocaleString("nb-NO");
export const DIESEL_STANDARD_DENSITY_NB =
  DIESEL_STANDARD_DENSITY_KG_PER_LITER.toLocaleString("nb-NO");

export interface DieselPricesCurrent {
  price_usd_mt: number;
  price_nok_liter: number | null;
  change: number;
  change_percent: number;
}

export interface DieselPricesHistoricalRow {
  date: string;
  price: number;
  price_nok_liter: number;
  usd_nok: number;
}

/** ICE Brent, USD per barrel — European crude benchmark. */
export interface BrentHistoricalRow {
  date: string;
  usd_per_barrel: number;
}

export interface DieselPricesPayload {
  /** Date of the quoted daily ICE observation, never the fetch date. */
  market_date: string | null;
  /** Local Europe/Oslo calendar date (`YYYY-MM-DD`) used for duty rates. */
  duty_reference_date: string;
  fetched_at: string;
  current: DieselPricesCurrent | null;
  contracts: IceUlsContractRow[];
  historical: DieselPricesHistoricalRow[];
  brent_historical: BrentHistoricalRow[];
  exchange_rate: {
    usd_nok: number | null;
    date: string | null;
    source: string;
  };
  data_source: string;
}

export const buildUnavailableDieselPricesPayload =
  function buildUnavailableDieselPricesPayload(
    usdToNokSpot: number | null,
    exchangeSource: string
  ): DieselPricesPayload {
    const now = new Date();
    return {
      brent_historical: [],
      contracts: [],
      current: null,
      data_source: "Ingen live data akkurat nå",
      duty_reference_date: getOsloDutyDate(now),
      exchange_rate: {
        date: null,
        source: exchangeSource,
        usd_nok: usdToNokSpot,
      },
      fetched_at: now.toISOString(),
      historical: [],
      market_date: null,
    };
  };
