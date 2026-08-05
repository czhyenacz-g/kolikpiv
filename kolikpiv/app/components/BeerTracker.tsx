"use client";

import { useEffect, useState } from "react";
import { DRINK_PRESETS } from "../../data/drink-presets";
import type { DrinkTypeId } from "../../data/drink-presets";
import type { BeerTrackerProfile as BeerTrackerProfileData } from "../../lib/beer-tracker-types";
import {
  addDrink,
  createEmptyStorage,
  formatPromileCz,
  formatTimeCz,
  getDrinksForDay,
  getLastDrink,
  getLast7DaysHistory,
  getPromileEstimate,
  getStats,
  loadStorage,
  removeLastDrinkToday,
  saveStorage,
  setProfile,
  setSelectedDrinkType,
} from "../../lib/beer-tracker";
import BeerTrackerProfile from "./BeerTrackerProfile";

export default function BeerTracker() {
  const [storage, setStorage] = useState(createEmptyStorage);
  const [mounted, setMounted] = useState(false);
  const [now, setNow] = useState<Date>(() => new Date());
  const [showProfile, setShowProfile] = useState(false);
  const [showStats, setShowStats] = useState(false);

  useEffect(() => {
    setStorage(loadStorage());
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted) return;
    saveStorage(storage);
  }, [storage, mounted]);

  useEffect(() => {
    const interval = setInterval(() => setNow(new Date()), 60_000);
    return () => clearInterval(interval);
  }, []);

  function handleAdd() {
    const clickedAt = new Date();
    setStorage((s) => addDrink(s, s.selectedDrinkType, clickedAt));
    setNow(clickedAt);
  }

  function handleRemove() {
    const clickedAt = new Date();
    setStorage((s) => removeLastDrinkToday(s, clickedAt));
    setNow(clickedAt);
  }

  function handleSelectType(type: DrinkTypeId) {
    setStorage((s) => setSelectedDrinkType(s, type));
  }

  function handleProfileChange(profile: BeerTrackerProfileData) {
    setStorage((s) => setProfile(s, profile));
    setNow(new Date());
  }

  const drinksToday = getDrinksForDay(storage.drinks, now);
  const todayCount = drinksToday.length;
  const stats = getStats(storage.drinks, now);
  const history = getLast7DaysHistory(storage.drinks, now);
  const estimate = getPromileEstimate(storage.drinks, storage.profile, now);
  const lastDrinkToday = getLastDrink(drinksToday);
  const canRemove = mounted && todayCount > 0;

  return (
    <div className="w-full max-w-sm bg-[#fdf8f0] text-stone-900 shadow-2xl mb-4">
      {/* LOGO */}
      <div className="text-center pt-7 pb-1 px-6">
        <div className="flex justify-center mb-2">
          <svg width="32" height="36" viewBox="0 0 64 72" fill="none" xmlns="http://www.w3.org/2000/svg">
            <ellipse cx="14" cy="18" rx="7" ry="7" fill="#78350f" opacity="0.7" />
            <ellipse cx="26" cy="13" rx="9" ry="9" fill="#78350f" opacity="0.8" />
            <ellipse cx="40" cy="13" rx="9" ry="9" fill="#78350f" opacity="0.8" />
            <ellipse cx="52" cy="18" rx="7" ry="7" fill="#78350f" opacity="0.7" />
            <rect x="8" y="18" width="48" height="6" fill="#78350f" opacity="0.8" />
            <rect x="8" y="22" width="48" height="44" rx="4" fill="#92400e" />
            <rect x="14" y="28" width="8" height="32" rx="3" fill="#b45309" opacity="0.4" />
            <path d="M56 32 Q72 32 72 46 Q72 60 56 60" stroke="#78350f" strokeWidth="6" fill="none" strokeLinecap="round" />
          </svg>
        </div>
        <h1 className="font-black text-2xl tracking-widest uppercase text-stone-900">
          Kolik piv?
        </h1>
        <p className="font-mono text-[10px] tracking-widest text-stone-500 mt-0.5">
          kolikpiv.cz
        </p>
      </div>

      {/* HEADER */}
      <div className="text-center pt-1 pb-4 px-6 border-b-2 border-dashed border-stone-400">
        <h2 className="font-black text-lg tracking-widest uppercase text-stone-900">
          Jsem dneska vypil
        </h2>
      </div>

      {/* COUNT + CONTROLS */}
      <div className="px-5 pt-5 pb-4 border-b border-dashed border-stone-300">
        <div className="flex flex-col items-center">
          <span className="font-black text-6xl tabular-nums leading-none text-stone-900">
            {mounted ? todayCount : 0}
          </span>
        </div>

        <div className="flex items-center justify-center mt-4">
          <button
            type="button"
            onClick={handleAdd}
            className="flex-1 h-14 flex items-center justify-center gap-2 bg-amber-700 text-white font-bold text-base uppercase tracking-wide shadow-md hover:bg-amber-800 active:scale-[0.98] transition-all"
          >
            Přidat
          </button>
        </div>

        <div className="flex items-center justify-center gap-2 mt-4">
          {DRINK_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => handleSelectType(preset.id)}
              className={`px-3 py-1.5 font-mono text-xs uppercase tracking-wide border transition-colors ${
                storage.selectedDrinkType === preset.id
                  ? "border-amber-700 bg-amber-700 text-white"
                  : "border-stone-300 text-stone-500 hover:border-amber-600 hover:text-amber-800"
              }`}
            >
              {preset.label}
            </button>
          ))}
        </div>

        <div className="flex items-center justify-center mt-3">
          <button
            type="button"
            onClick={handleRemove}
            disabled={!canRemove}
            aria-label="Odebrat poslední nápoj"
            className="flex items-center justify-center gap-1.5 px-3 py-1 font-mono text-xs text-stone-400 disabled:opacity-30 disabled:cursor-not-allowed hover:enabled:text-stone-600 active:enabled:scale-95 transition-all"
          >
            ↩ Zpět
          </button>
        </div>

        <p className="font-mono text-[11px] text-stone-400 text-center mt-3">
          {mounted && lastDrinkToday
            ? `Poslední: ${lastDrinkToday.label} v ${formatTimeCz(new Date(lastDrinkToday.consumedAt))}`
            : "Dnes zatím bez záznamu."}
        </p>
      </div>

      {/* ESTIMATE */}
      <div className="px-5 py-4 border-b border-dashed border-stone-300 grid grid-cols-2 gap-3">
        <div className="text-center">
          <p className="font-mono text-[10px] uppercase tracking-widest text-stone-400">Odhad teď</p>
          <p className="font-black text-2xl text-stone-900 mt-1">
            cca {mounted ? formatPromileCz(estimate.currentPromile) : "0,0"} ‰
          </p>
        </div>
        <div className="text-center">
          <p className="font-mono text-[10px] uppercase tracking-widest text-stone-400">K 0,0 ‰ přibližně</p>
          <p className="font-black text-2xl text-stone-900 mt-1">
            {mounted && estimate.estimatedZeroAt ? `v ${formatTimeCz(estimate.estimatedZeroAt)}` : "—"}
          </p>
          {mounted && !estimate.estimatedZeroAt && (
            <p className="font-mono text-[10px] text-stone-400 mt-0.5">odhad je už na nule</p>
          )}
        </div>
        <p className="col-span-2 font-mono text-[10px] text-stone-400 text-center mt-1">
          Orientační odhad. Neurčuje, zda můžeš řídit.
        </p>
      </div>

      {/* STATS + PROFILE TOGGLES */}
      <div className="px-5 py-2.5 flex items-center justify-between gap-4 border-b border-dashed border-stone-300">
        <button
          type="button"
          onClick={() => setShowStats((v) => !v)}
          className="font-mono text-[11px] text-stone-400 hover:text-amber-800 transition-colors underline decoration-dotted"
        >
          {showStats ? "Skrýt statistiku" : "Zobrazit statistiku"}
        </button>
        <button
          type="button"
          onClick={() => setShowProfile((v) => !v)}
          className="font-mono text-[11px] text-stone-400 hover:text-amber-800 transition-colors underline decoration-dotted"
        >
          {showProfile ? "Skrýt profil" : "Upravit profil"}
        </button>
      </div>

      {showStats && (
        <div className="px-5 pt-4 pb-3 border-b border-dashed border-stone-300">
          <p className="font-mono text-[10px] uppercase tracking-widest text-stone-400 mb-2">
            — Statistika —
          </p>
          <div className="space-y-1">
            <div className="flex justify-between font-mono text-sm text-stone-700">
              <span>Dnes</span>
              <span className="tabular-nums">{mounted ? stats.today : 0}</span>
            </div>
            <div className="flex justify-between font-mono text-sm text-stone-700">
              <span>Tento týden</span>
              <span className="tabular-nums">{mounted ? stats.week : 0}</span>
            </div>
            <div className="flex justify-between font-mono text-sm text-stone-700">
              <span>Tento měsíc</span>
              <span className="tabular-nums">{mounted ? stats.month : 0}</span>
            </div>
          </div>

          <div className="mt-3 space-y-0.5">
            {history.map((day) => (
              <div key={day.dateKey} className="flex justify-between font-mono text-xs text-stone-500">
                <span>{day.label}</span>
                <span className="tabular-nums">{mounted ? day.count : 0}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {showProfile && (
        <BeerTrackerProfile profile={storage.profile} onChange={handleProfileChange} />
      )}

      {/* ODKAZ NA ALKULAČKU */}
      <div className="px-5 py-3 flex flex-col items-center gap-1 border-t border-dashed border-stone-300">
        <a
          href="/alkulacka"
          className="inline-flex items-center gap-1 px-2.5 py-0.5 border border-indigo-600 text-indigo-700 font-mono text-[10px] font-bold tracking-wider transform rotate-1 hover:rotate-0 hover:bg-indigo-50 transition-all"
        >
          🍺 Detailní alkulačka
        </a>
        <span className="font-mono text-[10px] text-stone-400 italic">Kolik z toho bude promile?</span>
      </div>

      {/* PERFOROVANÝ SPODNÍ OKRAJ */}
      <div className="receipt-tear" />
    </div>
  );
}
