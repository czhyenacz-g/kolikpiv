export type DrinkTypeId = "beer-10" | "beer-12" | "shot";

export interface DrinkPreset {
  id: DrinkTypeId;
  label: string;
  volumeMl: number;
  abvPercent: number;
}

export const DRINK_PRESETS: DrinkPreset[] = [
  { id: "beer-10", label: "Pivo 10°", volumeMl: 500, abvPercent: 4.0 },
  { id: "beer-12", label: "Pivo 12°", volumeMl: 500, abvPercent: 5.0 },
  { id: "shot", label: "Velký panák", volumeMl: 40, abvPercent: 40 },
];

export const DEFAULT_DRINK_TYPE: DrinkTypeId = "beer-12";

export function getDrinkPreset(id: DrinkTypeId): DrinkPreset {
  const preset = DRINK_PRESETS.find((p) => p.id === id);
  if (!preset) {
    return DRINK_PRESETS.find((p) => p.id === DEFAULT_DRINK_TYPE)!;
  }
  return preset;
}
