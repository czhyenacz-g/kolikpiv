import type { McpConfig } from "./core.ts";

// Jediný zdroj pravdy pro MCP server, /mcp, /llms.txt, /mcp.json a server.json.
// Po změně spusťte `node scripts/mcp-server-json.ts` a zvyšte `version`.
export const mcpConfig: McpConfig = {
  id: "kolikpiv",
  visibility: "public",
  registryName: "com.darbujan/kolikpiv",
  name: "KolikPiv.cz",
  url: "https://kolikpiv.cz",
  lang: "cs",
  country: "CZ",
  description: "Zábavná kalkulačka, která převede cenu čehokoli na počet piv a spočítá alkohol v nápojích.",
  descriptionEn: "Playful Czech calculator that converts any price into beers and works out the alcohol in drinks.",
  shortEn: "Playful Czech calculator that converts any price into beers.",
  problem: "Velká částka se špatně představuje. Počet piv je měřítko, kterému v Česku rozumí skoro každý.",
  lead: "Asistent převede cenu na piva nebo spočítá, kolik gramů alkoholu je ve vypitých nápojích a kolika pivům to odpovídá.",
  audience: ["kdokoli, kdo si chce cenu převést na piva"],
  topics: ["pivo", "ceny", "kalkulačka", "alkohol v nápojích"],
  capabilities: ["převod ceny na piva", "obsah alkoholu v nápojích"],
  categories: ["Entertainment"],
  keywords: ["beer", "price converter", "calculator", "Czech", "alcohol content"],
  links: [
    { title: "Kolik piv to je?", description: "Převod ceny na piva.", url: "/", category: "kalkulačka" },
    { title: "Alkulačka", description: "Orientační výpočet alkoholu.", url: "/alkulacka", category: "kalkulačka" },
    { title: "Pivní institut", description: "Smyšlené a satirické výzkumy o pivu.", url: "/institut/vyzkum", category: "zábava" },
  ],
  examples: ["Kolik piv stojí telefon za 20 000 Kč?", "Kolik gramů alkoholu je ve třech dvanáctkách?", "Kolika pivům odpovídají dvě deci vína?"],
  examplesEn: ["How many beers is a 20,000 CZK phone?", "How many grams of alcohol are in three 12° beers?", "How many beers equal two decilitres of wine?"],
  dataNote: "Výpočet alkoholu vychází z objemu a obsahu alkoholu. Server neodhaduje promile ani dobu vystřízlivění a z výsledku nejde poznat, jestli můžete řídit.",
  dataNoteEn: "Alcohol is calculated from volume and strength. The server does not estimate blood alcohol or time to sober up, and the result never says whether you can drive.",
  version: "1.0.0",
};
