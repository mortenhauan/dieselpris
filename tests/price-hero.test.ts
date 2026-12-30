import assert from "node:assert/strict";
import { test } from "node:test";

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

import { PriceHero } from "../components/price-hero";

test("missing FX keeps the USD quote and real exchange date visible without NOK prices", () => {
  const html = renderToStaticMarkup(
    createElement(PriceHero, {
      changePercent: 3.02,
      dutyReferenceDate: "2026-11-15",
      exchangeSource: "Valutakurs utilgjengelig",
      marketDate: "2026-11-13",
      priceNokLiter: null,
      priceNokLiterPlusDuties: null,
      priceUsdMt: 1288,
      seoIntro: "Markedsreferanse for dieselråvare.",
    })
  );
  assert.match(html, /1[\s\u00A0]?288/u);
  assert.match(html, /USD\/tonn/u);
  assert.match(html, /Børsdag/u);
  assert.match(html, /13\. nov/u);
  assert.match(html, /Avgifter per 15\. nov/u);
  assert.match(html, /Valutakurs utilgjengelig/u);
  assert.doesNotMatch(html, /NaN|Infinity|reservekurs|Oppdatert/u);
});

test("regional hero shows the modeled regional pump price and neutral zero daily change", () => {
  const html = renderToStaticMarkup(
    createElement(PriceHero, {
      changePercent: 0,
      dutyReferenceDate: "2026-12-30",
      exchangeSource: "Norges Bank (USD/NOK, 2026-12-29)",
      marketDate: "2026-12-29",
      priceNokLiter: 7.5,
      priceNokLiterPlusDuties: 17.75,
      priceUsdMt: 820,
      regionId: "nord",
      weeklyPumpDeltaNok: -0.35,
    })
  );
  assert.match(html, /Dieselpris i Nord-Norge/u);
  assert.match(html, /Veiledende pumpepris \(Nord-Norge\)/u);
  assert.match(html, /0,00[\s\u00A0]?%/u);
  assert.doesNotMatch(html, /\+0,00/u);
  assert.doesNotMatch(html, /Oppdatert/u);
});
