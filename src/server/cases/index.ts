import "server-only";
import { CaseSeedSchema, type CaseSeed } from "./schema";
import { asianPaintsQ2Fy27 } from "./asian-paints-q2-fy27";
import { indigoQ2Fy27 } from "./indigo-q2-fy27";
import { piIndustriesQ2Fy27 } from "./pi-industries-q2-fy27";
import { trentQ2Fy27 } from "./trent-q2-fy27";
import { tataConsumerQ2Fy27 } from "./tata-consumer-q2-fy27";
import { varunBeveragesQ3Cy26 } from "./varun-beverages-q3-cy26";
import { havellsQ2Fy27 } from "./havells-q2-fy27";
import { eternalQ2Fy27 } from "./eternal-q2-fy27";
import { jubilantFoodworksQ2Fy27 } from "./jubilant-foodworks-q2-fy27";
import { heroMotocorpQ2Fy27 } from "./hero-motocorp-q2-fy27";
import { puneEvMarketSizing } from "./pune-ev-market-sizing";
import { jubilantPopeyesQ2Fy27 } from "./jubilant-popeyes-q2-fy27";
import { marutiSuzukiQ2Fy27 } from "./maruti-suzuki-q2-fy27";
import { hdfcBankQ2Fy27 } from "./hdfc-bank-q2-fy27";
import { bhartiAirtelQ2Fy27 } from "./bharti-airtel-q2-fy27";
import { tcsQ2Fy27 } from "./tcs-q2-fy27";
import { sunPharmaOrganon } from "./sun-pharma-organon";
import { upiMarketSizing } from "./upi-market-sizing";
import { ultratechCementQ2Fy27 } from "./ultratech-cement-q2-fy27";
import { indianHotelsQ2Fy27 } from "./indian-hotels-q2-fy27";
import { maxHealthcareQ2Fy27 } from "./max-healthcare-q2-fy27";
import { airTravelMarketSizing } from "./air-travel-market-sizing";

// Validate every seed once at load, so a typo fails loudly instead of mid-case.
const cases: Record<string, CaseSeed> = Object.fromEntries(
  [asianPaintsQ2Fy27, indigoQ2Fy27, piIndustriesQ2Fy27, trentQ2Fy27, tataConsumerQ2Fy27, varunBeveragesQ3Cy26, havellsQ2Fy27, eternalQ2Fy27, jubilantFoodworksQ2Fy27, heroMotocorpQ2Fy27, puneEvMarketSizing, jubilantPopeyesQ2Fy27, marutiSuzukiQ2Fy27, hdfcBankQ2Fy27, bhartiAirtelQ2Fy27, tcsQ2Fy27, sunPharmaOrganon, upiMarketSizing, ultratechCementQ2Fy27, indianHotelsQ2Fy27, maxHealthcareQ2Fy27, airTravelMarketSizing].map((c) => {
    const parsed = CaseSeedSchema.parse(c);
    return [parsed.id, parsed];
  })
);

export function listCases(): CaseSeed[] {
  return Object.values(cases);
}

export function getCase(id: string): CaseSeed | undefined {
  return Object.hasOwn(cases, id) ? cases[id] : undefined;
}
