# kolikpiv.cz — instrukce pro Claude

Meme kalkulačka, která přepočítává ceny věcí na počet piv (`kolikpiv.cz`).
Byznysový kontext a monetizační strategie jsou v [`BUSINESS.md`](./BUSINESS.md)
— tenhle soubor popisuje jen to, jak s repozitářem pracovat.

Skutečný Next.js projekt je v podadresáři **`kolikpiv/`** (`cd kolikpiv` před
`npm ci`/`npm run dev`/`npm run build` apod.) — kořen repozitáře je jen obal
kolem něj (`BUSINESS.md`, `composer.json`, `.claude/`).

Provozní dokumentace k vývojovému serveru (`czhyenacz-server`), permission
módu, guard hooku proti smazání repozitáře a spouštění dev serveru je v
[`docs/DEVELOPMENT_SERVER.md`](./docs/DEVELOPMENT_SERVER.md).

---

## Stack

- **Next.js 15** (App Router), **React 19**, **TypeScript**, **Tailwind CSS**
- Deploy: **Vercel**

---

## Jak pracovat

- **Malý a jasný scope.** Dělej přesně to, o co je požádáno. Nepřidávej
  funkce, refaktory ani abstrakce navíc, i kdyby se to hodilo "když už tu
  jsem".
- **Neměň texty ani microcopy bez výslovného zadání.** Nadpisy, popisky,
  chybové hlášky, marketingové texty apod. zůstávají tak, jak jsou, pokud
  úkol výslovně neříká, že se mají změnit. Pokud navrhuješ textovou změnu
  jako vedlejší nápad, jen ji ulož/napiš do výstupu a needěkuj ji rovnou.
- **Zachovej existující funkce.** Kalkulačka cen na piva, alkulačka/promile
  výpočty, presety, affiliate karty, Pivní institut apod. nesmí přestat
  fungovat kvůli nesouvisející změně.
- **Před větším refaktorem nejdřív audit.** U netriviálních zásahů do
  existující logiky nejdřív popiš, co se mění a proč (stačí pár vět), než
  se pustíš do úprav napříč víc soubory.
- **Po změnách spusť dostupné validace** — typecheck, lint, testy, build
  (viz `docs/DEVELOPMENT_SERVER.md` pro přesné příkazy) — a oprav, co
  validace odhalí, než změnu považuješ za hotovou.
- **Po úspěšné validaci standardně commitni a pushni**, pokud uživatel
  výslovně neřekne jinak. Commit message stručně vystihuje změnu (proč,
  ne jen co).
- **Ve výstupu vždy uveď krátký název problému/úkolu**, na kterém jsi
  pracoval, ať je jasné, k čemu se výstup váže.

## Tvrdé zákazy

- **Nikdy nemaž celý repozitář** (lokální ani vzdálený) — ani `rm -rf` na
  kořenu repa/projects adresáře, ani `git clean -fdx` na celém stromu, ani
  smazání `.git`. Tohle je navíc technicky vynucené PreToolUse hookem
  (`~/.claude/hooks/repo-delete-guard.sh`, viz `docs/DEVELOPMENT_SERVER.md`)
  — funguje i v `bypassPermissions` módu a nejde obejít úpravou
  projektových `.claude/settings.json`.
- **Nikdy nemaž vzdálený GitHub repozitář** (`gh repo delete`, `glab repo
  delete` apod.) — taky blokováno hookem a `deny` pravidly.
- **Force push jen s výslovným zadáním.** Bez explicitního "ano, force
  push" od uživatele nikdy nepoužívej `git push --force` / `-f`
  (natož `--force` na `main`).
- **Žádné secrets do Gitu.** Necommituj `.env*` (kromě `.env.example`),
  API klíče, tokeny ani jiné citlivé hodnoty. Před `git add`/commitem
  zkontroluj staged změny, pokud jsi sahal na cokoliv env-like.
