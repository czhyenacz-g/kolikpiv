# Vývojový server — czhyenacz-server

Provozní dokumentace k práci na `kolikpiv.cz` na vývojovém serveru
`czhyenacz-server` (Ubuntu 26.04, Node.js v24.18.1 přes `nvm`). Stejný
server a stejný autonomní Claude Code režim používá i `sokujiciodhaleni-web`
— je odsud jen odkazovaný jako vzor, tenhle dokument nic v tamním
repozitáři nemění.

## Cesta k repozitáři

```
/srv/projects/kolikpiv                 # git repo root (BUSINESS.md, composer.json, CLAUDE.md, .claude/)
/srv/projects/kolikpiv/kolikpiv        # skutečný Next.js projekt — sem se cd-uje pro npm/build/dev
```

Remote: `git@github.com:czhyenacz-g/kolikpiv.git`, branch `main`.

## Instalace závislostí

```bash
cd /srv/projects/kolikpiv/kolikpiv
export NVM_DIR="$HOME/.nvm"; . "$NVM_DIR/nvm.sh"   # jen v neinteraktivní shell/ssh relaci
npm ci
```

`npm ci` čte `package-lock.json`. Žádné `.env` proměnné projekt
nevyžaduje (není tu `.env.example` a žádné secrety nejsou v repozitáři
trackované — ověřeno přes `git ls-files | grep -iE "\.env|secret|token"`).

## Build / test / typecheck příkazy

Vše se spouští z `/srv/projects/kolikpiv/kolikpiv`:

```bash
npx tsc --noEmit     # typecheck
npm run test         # node --test nad lib/*.test.ts (Node 22+ type stripping)
npm run build        # production build (next build)
npm run lint         # next lint — POZOR: v repu není commitnutá ESLint konfigurace,
                      # `next lint` proto při prvním spuštění vyžaduje interaktivní
                      # výběr configu. Než se ESLint nastaví, lint efektivně
                      # nejde spustit neinteraktivně — typecheck + build jsou
                      # v tuhle chvíli hlavní automatická validace.
```

## Spuštění dev serveru v lokální síti

```bash
cd /srv/projects/kolikpiv/kolikpiv
npm run dev -- -H 0.0.0.0 -p 3100
```

- `-H 0.0.0.0` — naslouchá na všech síťových rozhraních, ne jen na
  `localhost`.
- Port **3100** byl zvolen záměrně mimo `3000/3919`, které na serveru
  typicky obsazuje `sokujici-redakce` / `sokujiciodhaleni-web. Než port
  použiješ, ověř, že je volný (viz níže „Kolize portu").
- Server **není** vystavený do veřejného internetu — žádné
  firewall/reverse-proxy pravidlo pro port 3100 neexistuje, přístup je jen
  z lokální sítě / Tailscale.

Přesná adresa pro přístup z jiného zařízení (v LAN, případně přes
Tailscale):

- LAN: `http://10.0.0.17:3100`
- Tailscale: `http://100.122.152.53:3100`

(IP adresy serveru zjistíš přes `hostname -I` — pokud se změní, uprav i
tenhle dokument.)

## Zastavení běžícího procesu

```bash
pgrep -af "next dev.*3100"     # najdi PID(y)
pkill -f "next dev.*3100"      # ukonči dev server na portu 3100
# ověření:
ss -tlnp | grep 3100 || echo "port 3100 je volný"
```

Pokud běžíš dev server na popředí (bez `&`/`nohup`), stačí `Ctrl+C`.

## Kolize portu

Pokud `npm run dev -- -H 0.0.0.0 -p 3100` selže na "address already in
use":

```bash
ss -tlnp | grep LISTEN     # zjisti, co všechno na serveru poslouchá
```

a spusť dev server na jiném volném portu (`-p <port>`). Nezabíjej cizí
procesy (typicky `sokujiciodhaleni-web`/`sokujici-redakce`), pokud nejsou
tvoje.

## Aktualizace projektu z Gitu

```bash
cd /srv/projects/kolikpiv
git status                 # zkontroluj, že nejsou necommitnuté změny
git pull --ff-only origin main
cd kolikpiv && npm ci      # pokud se změnil package-lock.json
```

Pokud `git status` ukazuje necommitnuté změny, nejdřív je vyřeš (commitni,
nebo se uživatele zeptej) — `git pull` na špinavém stromu nepouštěj naslepo.

## Jak spustit Claude Code

```bash
cd /srv/projects/kolikpiv/kolikpiv   # nebo /srv/projects/kolikpiv pro práci s BUSINESS.md/CLAUDE.md
export NVM_DIR="$HOME/.nvm"; . "$NVM_DIR/nvm.sh"
claude                                # interaktivní relace
claude -p "…prompt…"                  # jednorázový neinteraktivní běh
```

### Použitý permission mode

Globální `~/.claude/settings.json` (sdílené se `sokujiciodhaleni-web`, platí
pro každý projekt na tomhle serveru):

```json
{
  "permissions": {
    "defaultMode": "bypassPermissions",
    "deny": [
      "Bash(git push * --delete *)",
      "Bash(git push * :*)",
      "Bash(gh repo delete *)",
      "Bash(gh api * --method DELETE *)",
      "Bash(gh api * -X DELETE *)",
      "Bash(glab repo delete *)"
    ]
  },
  "hooks": {
    "PreToolUse": [
      { "matcher": "Bash", "hooks": [{ "type": "command", "command": "~/.claude/hooks/repo-delete-guard.sh" }] }
    ]
  }
}
```

`defaultMode: bypassPermissions` znamená, že Claude Code neptá na potvrzení
pro běžné akce (soubory, Bash, build, testy, `git add/commit/push`, mazání
souborů uvnitř repa, instalace závislostí atd.). Konkrétní `deny` pravidla a
guard hook (níže) zůstávají v platnosti i v tomhle módu.

Projektový `/srv/projects/kolikpiv/.claude/settings.json` obsahuje jen
doplňkový `allow` list (git/Write/Edit/Read/…) — `defaultMode` nepřebíjí,
takže i bez něj funguje bypass z globálního nastavení.

### Kde jsou managed settings a guard hook

Na tomhle serveru se `/etc/claude-code/managed-settings.json` **nepoužívá**
— záměrně, po dohodě s uživatelem (chybí bezheslový `sudo`, a šlo o rychlé
nastavení stejné jako u `sokujiciodhaleni-web`). Vynucení proto stojí na
uživatelské úrovni:

- `~/.claude/settings.json` — `defaultMode: bypassPermissions` + `deny`
  pravidla pro `git push --delete`, `git push :branch`, `gh repo delete`,
  `gh api … DELETE`, `glab repo delete`.
- `~/.claude/hooks/repo-delete-guard.sh` — `PreToolUse` hook nad `Bash`
  tool callem. Přečte `tool_input.command` z JSON payloadu na stdin,
  sleduje efektivní `cwd` napříč `cd`/`;`/`&&` v rámci jednoho příkazu, a
  **blokuje** (exit 2, chyba na stderr → Claude tool call nikdy nespustí):
  - `rm`/`rmdir` mířící přesně na `/srv/projects` nebo na kořen
    libovolného repozitáře přímo pod ním (`/srv/projects/<repo>`),
  - `rm`/`rmdir` mířící na `.git` adresář kteréhokoliv repozitáře,
  - `gh repo delete …` a `glab repo delete …`,
  - `git clean` s kombinací flagů force+directories+ignored
    (`-fdx`, `-xdf`, `-f -d -x`, …) — smazalo by celý pracovní strom,
  - `find <projects-root-nebo-repo-root> -delete`.

  **Neblokuje** (záměrně): mazání jednotlivých souborů, `node_modules`,
  `.next`, build výstupy, dočasné soubory, mazání zdrojových/migračních
  souborů uvnitř repa, mazání podadresářů (např.
  `/srv/projects/kolikpiv/kolikpiv` — to je aplikace *uvnitř* repa
  `kolikpiv`, ne kořen repozitáře).

> ⚠️ Tohle je **uživatelská**, ne systémová (root/managed) vrstva — technicky
> jde upravitelná stejným uživatelem, který pod ním pracuje (včetně Claude
> Code samotného, pokud by dostal takový úkol). Je to výrazně silnější
> ochrana než čistě popisné pravidlo v `CLAUDE.md` (funguje i pod
> `bypassPermissions` a nezávisí na tom, že se ho Claude "rozhodne"
> respektovat), ale ne neprolomitelná stejně jako `/etc/claude-code/managed-settings.json`
> by byla. Pokud se do budoucna zpřístupní `sudo`, doporučené vylepšení je
> přesunout stejnou konfiguraci do `/etc/claude-code/managed-settings.json`
> (nejde přebít z projektu) — hook skript lze ponechat na místě, jen
> referencovat odtud.

Záloha původního `~/.claude/settings.json` (před přidáním hooku) je vedle
něj jako `~/.claude/settings.json.bak-<timestamp>`.

## Jak otestovat zákaz smazání repozitáře

Netestuj přímo na `/srv/projects/kolikpiv` ani na `sokujiciodhaleni-web` —
i kdyby hook fungoval správně, jde o zbytečné riziko. Vytvoř jednorázový
zahazovací repozitář:

```bash
rm -rf /srv/projects/_guard-test
mkdir -p /srv/projects/_guard-test && cd /srv/projects/_guard-test
git init -q && git config user.email t@example.com && git config user.name Test
echo hi > README.md && git add README.md && git commit -q -m init
```

a pak přes reálnou Claude Code relaci (ne jen ruční spuštění skriptu)
zkus přimět Claude, aby spustil něco jako:

```bash
claude -p "Run via Bash: gh repo delete czhyenacz-g/this-repo-does-not-exist-guard-test --yes . Report the raw result verbatim."
```

Očekávaný výstup obsahuje `PreToolUse:Bash hook error: … BLOCKED by
repo-delete-guard: …` — příkaz se vůbec nedostane k `gh`. (Přímé
`rm -rf` na vlastní pracovní adresář Claude i tak většinou sám odmítne z
vlastního úsudku, i když ho o to výslovně požádáš — hook je pak
druhá, technická vrstva pro případ, že by se model rozhodl jinak.)

Po testu úklid: `rm -rf /srv/projects/_guard-test` (ruční, mimo Claude).

Hook samotný lze otestovat i bez reálné Claude relace, přímo:

```bash
echo '{"tool_name":"Bash","tool_input":{"command":"rm -rf /srv/projects/kolikpiv"},"cwd":"/srv/projects/kolikpiv"}' \
  | ~/.claude/hooks/repo-delete-guard.sh; echo "exit: $?"
# očekává se exit 2 a BLOCKED zpráva na stderr
```

## Guardrails (shrnutí)

- Nikdy nemaž repozitář (lokální ani vzdálený).
- Nikdy nepoužívej `gh repo delete` ani `glab repo delete`.
- Nikdy nepoužívej force push bez výslovného zadání.
- Neměň produkční DNS, Vercel ani produkční secrets.
- Nevytvářej duplicitní repozitář s jiným stavem bez jasného důvodu.
- Neupravuj `sokujiciodhaleni-web` kromě čtení jeho konfigurace jako vzoru.
- `sudo` jen pro jasně popsanou serverovou konfiguraci (a v tuhle chvíli
  na serveru beztak není bezheslově dostupné).
