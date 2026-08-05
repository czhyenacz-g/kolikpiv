import { calcDrinkPromileContribution, calcTimeToPromile } from "./alcohol.ts";
import { DEFAULT_DRINK_TYPE, getDrinkPreset } from "../data/drink-presets.ts";
import type {
  BeerTrackerProfile,
  BeerTrackerStorage,
  DrinkRecord,
  DrinkTypeId,
} from "./beer-tracker-types";

export const STORAGE_KEY = "kolikpiv:beer-tracker:v1";

export const DEFAULT_PROFILE: BeerTrackerProfile = {
  sex: "male",
  weightKg: 80,
};

export function createEmptyStorage(): BeerTrackerStorage {
  return {
    version: 1,
    profile: { ...DEFAULT_PROFILE },
    selectedDrinkType: DEFAULT_DRINK_TYPE,
    drinks: [],
  };
}

function isValidDrinkRecord(value: unknown): value is DrinkRecord {
  if (!value || typeof value !== "object") return false;
  const d = value as Record<string, unknown>;
  return (
    typeof d.id === "string" &&
    typeof d.type === "string" &&
    typeof d.label === "string" &&
    typeof d.volumeMl === "number" &&
    typeof d.abvPercent === "number" &&
    typeof d.consumedAt === "string" &&
    !Number.isNaN(new Date(d.consumedAt).getTime())
  );
}

function isValidProfile(value: unknown): value is BeerTrackerProfile {
  if (!value || typeof value !== "object") return false;
  const p = value as Record<string, unknown>;
  return (
    (p.sex === "male" || p.sex === "female") &&
    typeof p.weightKg === "number" &&
    p.weightKg > 0
  );
}

export function parseStorage(raw: string | null): BeerTrackerStorage {
  if (!raw) return createEmptyStorage();
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== "object") return createEmptyStorage();
    const obj = parsed as Record<string, unknown>;

    const profile = isValidProfile(obj.profile) ? obj.profile : { ...DEFAULT_PROFILE };
    const selectedDrinkType =
      typeof obj.selectedDrinkType === "string"
        ? (obj.selectedDrinkType as DrinkTypeId)
        : DEFAULT_DRINK_TYPE;
    const drinks = Array.isArray(obj.drinks) ? obj.drinks.filter(isValidDrinkRecord) : [];

    return { version: 1, profile, selectedDrinkType, drinks };
  } catch {
    return createEmptyStorage();
  }
}

export function loadStorage(): BeerTrackerStorage {
  if (typeof window === "undefined") return createEmptyStorage();
  try {
    return parseStorage(window.localStorage.getItem(STORAGE_KEY));
  } catch {
    return createEmptyStorage();
  }
}

export function saveStorage(storage: BeerTrackerStorage): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(storage));
  } catch {
    // ignore write errors (e.g. private mode / quota)
  }
}

function createId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

export function addDrink(
  storage: BeerTrackerStorage,
  type: DrinkTypeId,
  now: Date = new Date()
): BeerTrackerStorage {
  const preset = getDrinkPreset(type);
  const record: DrinkRecord = {
    id: createId(),
    type: preset.id,
    label: preset.label,
    volumeMl: preset.volumeMl,
    abvPercent: preset.abvPercent,
    consumedAt: now.toISOString(),
  };
  return { ...storage, drinks: [...storage.drinks, record] };
}

// Odstraní poslední dnešní (lokální datum) záznam. Starší dny nechává být.
export function removeLastDrinkToday(
  storage: BeerTrackerStorage,
  now: Date = new Date()
): BeerTrackerStorage {
  const todayKey = localDateKey(now);
  let lastIndex = -1;
  for (let i = storage.drinks.length - 1; i >= 0; i--) {
    if (localDateKey(new Date(storage.drinks[i].consumedAt)) === todayKey) {
      lastIndex = i;
      break;
    }
  }
  if (lastIndex === -1) return storage;
  const drinks = storage.drinks.slice();
  drinks.splice(lastIndex, 1);
  return { ...storage, drinks };
}

export function setSelectedDrinkType(
  storage: BeerTrackerStorage,
  type: DrinkTypeId
): BeerTrackerStorage {
  return { ...storage, selectedDrinkType: type };
}

export function setProfile(
  storage: BeerTrackerStorage,
  profile: BeerTrackerProfile
): BeerTrackerStorage {
  return { ...storage, profile };
}

// ── Local-date helpers ──────────────────────────────────────────────

export function localDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function startOfLocalDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

// Pondělí = začátek týdne
function startOfLocalWeek(date: Date): Date {
  const start = startOfLocalDay(date);
  const dayOfWeek = start.getDay(); // 0 = Sun ... 6 = Sat
  const daysSinceMonday = (dayOfWeek + 6) % 7;
  start.setDate(start.getDate() - daysSinceMonday);
  return start;
}

function startOfLocalMonth(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), 1);
}

export function getDrinksForDay(drinks: DrinkRecord[], date: Date): DrinkRecord[] {
  const key = localDateKey(date);
  return drinks.filter((d) => localDateKey(new Date(d.consumedAt)) === key);
}

export interface TrackerStats {
  today: number;
  week: number;
  month: number;
}

export function getStats(drinks: DrinkRecord[], now: Date = new Date()): TrackerStats {
  const dayStart = startOfLocalDay(now);
  const weekStart = startOfLocalWeek(now);
  const monthStart = startOfLocalMonth(now);

  let today = 0;
  let week = 0;
  let month = 0;

  for (const d of drinks) {
    const consumedAt = new Date(d.consumedAt);
    if (consumedAt >= dayStart) today++;
    if (consumedAt >= weekStart) week++;
    if (consumedAt >= monthStart) month++;
  }

  return { today, week, month };
}

export interface DayHistoryEntry {
  date: Date;
  dateKey: string;
  label: string;
  count: number;
}

const CZECH_DAY_LABELS = ["Ne", "Po", "Út", "St", "Čt", "Pá", "So"];

// Posledních 7 kalendářních dnů (včetně dneška), od nejstaršího po dnešek.
export function getLast7DaysHistory(
  drinks: DrinkRecord[],
  now: Date = new Date()
): DayHistoryEntry[] {
  const counts = new Map<string, number>();
  for (const d of drinks) {
    const key = localDateKey(new Date(d.consumedAt));
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }

  const days: DayHistoryEntry[] = [];
  for (let i = 6; i >= 0; i--) {
    const date = startOfLocalDay(now);
    date.setDate(date.getDate() - i);
    const dateKey = localDateKey(date);
    days.push({
      date,
      dateKey,
      label: CZECH_DAY_LABELS[date.getDay()],
      count: counts.get(dateKey) ?? 0,
    });
  }
  return days;
}

// ── Promile odhad ────────────────────────────────────────────────────

export function getLastDrink(drinks: DrinkRecord[]): DrinkRecord | null {
  if (drinks.length === 0) return null;
  return drinks.reduce((latest, d) =>
    new Date(d.consumedAt) > new Date(latest.consumedAt) ? d : latest
  );
}

export function calcCurrentPromile(
  drinks: DrinkRecord[],
  profile: BeerTrackerProfile,
  now: Date = new Date()
): number {
  if (profile.weightKg <= 0) return 0;

  let total = 0;
  for (const d of drinks) {
    const consumedAt = new Date(d.consumedAt);
    if (consumedAt > now) continue;
    const elapsedHours = (now.getTime() - consumedAt.getTime()) / 3_600_000;
    total += calcDrinkPromileContribution(
      d.volumeMl,
      d.abvPercent,
      profile.weightKg,
      profile.sex,
      elapsedHours
    );
  }
  return total;
}

export function formatPromileCz(promile: number): string {
  return promile.toLocaleString("cs-CZ", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
}

export function formatTimeCz(date: Date): string {
  return date.toLocaleTimeString("cs-CZ", { hour: "2-digit", minute: "2-digit" });
}

export function pluralizeDrinks(count: number): string {
  if (count === 1) return "nápoj";
  if (count >= 2 && count <= 4) return "nápoje";
  return "nápojů";
}

export interface PromileEstimate {
  currentPromile: number;
  hoursToZero: number;
  estimatedZeroAt: Date | null;
}

export function getPromileEstimate(
  drinks: DrinkRecord[],
  profile: BeerTrackerProfile,
  now: Date = new Date()
): PromileEstimate {
  const currentPromile = calcCurrentPromile(drinks, profile, now);
  if (currentPromile <= 0) {
    return { currentPromile: 0, hoursToZero: 0, estimatedZeroAt: null };
  }
  const hoursToZero = calcTimeToPromile(currentPromile, 0);
  const estimatedZeroAt = new Date(now.getTime() + hoursToZero * 3_600_000);
  return { currentPromile, hoursToZero, estimatedZeroAt };
}
