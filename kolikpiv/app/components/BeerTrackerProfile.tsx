"use client";

import type { BeerTrackerProfile as BeerTrackerProfileData, Sex } from "../../lib/beer-tracker-types";

type Props = {
  profile: BeerTrackerProfileData;
  onChange: (profile: BeerTrackerProfileData) => void;
};

export default function BeerTrackerProfile({ profile, onChange }: Props) {
  return (
    <div className="px-5 py-4 border-b border-dashed border-stone-300 bg-amber-50/40">
      <p className="font-mono text-[10px] uppercase tracking-widest text-stone-400 mb-3">
        — Tvůj profil (pro odhad) —
      </p>

      <div className="flex items-center gap-2 py-1.5">
        <label className="font-mono text-xs text-stone-500 shrink-0 w-20">Pohlaví:</label>
        <div className="flex gap-2 ml-auto">
          {(
            [
              { value: "male" as Sex, label: "muž" },
              { value: "female" as Sex, label: "žena" },
            ]
          ).map((option) => (
            <button
              key={option.value}
              type="button"
              onClick={() => onChange({ ...profile, sex: option.value })}
              className={`px-3 py-1 font-mono text-xs uppercase tracking-wide border transition-colors ${
                profile.sex === option.value
                  ? "border-amber-700 bg-amber-700 text-white"
                  : "border-stone-300 text-stone-500 hover:border-amber-600 hover:text-amber-800"
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex items-center gap-2 py-1.5">
        <label htmlFor="beer-tracker-weight" className="font-mono text-xs text-stone-500 shrink-0 w-20">
          Váha:
        </label>
        <div className="flex items-baseline gap-1 ml-auto">
          <input
            id="beer-tracker-weight"
            type="number"
            min={1}
            value={profile.weightKg}
            onChange={(e) => {
              const value = Number(e.target.value);
              onChange({ ...profile, weightKg: Number.isFinite(value) && value > 0 ? value : profile.weightKg });
            }}
            className="w-16 text-right bg-transparent font-mono text-sm text-stone-900 focus:outline-none tabular-nums border-b border-dotted border-stone-300"
          />
          <span className="font-mono text-xs text-stone-400">kg</span>
        </div>
      </div>
    </div>
  );
}
