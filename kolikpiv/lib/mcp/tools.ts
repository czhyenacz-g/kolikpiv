import { z } from "zod";
import { ALCOHOL_PRESETS } from "../../data/alcohol-presets.ts";
import { calcAlcoholG, calcBeerEquivalents } from "../alcohol.ts";
import { mcpConfig } from "./config.ts";
import { defineTool, type McpTool } from "./core.ts";

const round = (n: number) => Math.round(n * 10) / 10;
const drinkIds = ALCOHOL_PRESETS.map((p) => p.id) as [string, ...string[]];

// Odhad promile a doby vystřízlivění zůstává jen na webu, kde je u něj vysvětlení. Přes asistenta by mohl svádět k řízení.
export const mcpTools: McpTool[] = [
  defineTool({
    name: "convert_price_to_beers",
    title: "Cena v pivech",
    description: "Converts an amount in CZK into the number of beers at a given beer price (50 CZK by default, as on the website).",
    about: "Převede částku na počet piv. Cenu piva můžete změnit, jinak se počítá 50 Kč.",
    input: z.object({
      amount: z.number().positive().max(1_000_000_000).describe("Částka v Kč"),
      beer_price: z.number().min(1).max(1000).default(50).describe("Cena jednoho piva v Kč"),
    }),
    example: { amount: 20000, beer_price: 50 },
    run: ({ amount, beer_price }) => {
      const beers = round(amount / beer_price);
      return { amount_czk: amount, beer_price_czk: beer_price, beers, crates_of_20: round(beers / 20), url: mcpConfig.url };
    },
  }),
  defineTool({
    name: "calculate_alcohol_in_drinks",
    title: "Alkohol v nápojích",
    description: "Calculates grams of pure alcohol in drinks and how many standard beers (0.5 l, 5 %) they equal. It does not estimate blood alcohol and must not be used to decide about driving.",
    about: "Spočítá čistý alkohol v nápojích a kolika pivům to odpovídá. Neurčuje promile ani to, jestli můžete řídit.",
    input: z.object({
      drink: z.enum(drinkIds).describe(ALCOHOL_PRESETS.map((p) => `${p.id} = ${p.label}`).join(", ")),
      count: z.number().positive().max(100).default(1).describe("Počet nápojů"),
    }),
    example: { drink: "pivo-12", count: 3 },
    run: ({ drink, count }) => {
      const p = ALCOHOL_PRESETS.find((x) => x.id === drink)!;
      const grams = calcAlcoholG(p.volumeMl, p.abv) * count;
      return { drink: p.label, count, alcohol_grams: round(grams), standard_beers: round(calcBeerEquivalents(grams)), warning: "Never use this result to decide whether someone can drive.", url: `${mcpConfig.url}/alkulacka` };
    },
  }),
];
