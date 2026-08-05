import type { DrinkTypeId } from "../data/drink-presets";

export type { DrinkTypeId };
export type { DrinkPreset } from "../data/drink-presets";

export type Sex = "male" | "female";

export interface BeerTrackerProfile {
  sex: Sex;
  weightKg: number;
}

export interface DrinkRecord {
  id: string;
  type: DrinkTypeId;
  label: string;
  volumeMl: number;
  abvPercent: number;
  consumedAt: string;
}

export interface BeerTrackerStorage {
  version: 1;
  profile: BeerTrackerProfile;
  selectedDrinkType: DrinkTypeId;
  drinks: DrinkRecord[];
}
