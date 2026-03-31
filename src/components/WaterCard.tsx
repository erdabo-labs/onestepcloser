"use client";

import { useState } from "react";
import { updateWater, getOrCreateDailyLog } from "@/lib/db";

export default function WaterCard({
  water,
  goal,
  date,
  onUpdate,
}: {
  water: number;
  goal: number;
  date: string;
  onUpdate: () => void;
}) {
  const [animating, setAnimating] = useState(false);
  const percentage = Math.min((water / goal) * 100, 100);
  const isComplete = water >= goal;

  async function handleTap() {
    setAnimating(true);
    setTimeout(() => setAnimating(false), 300);

    await getOrCreateDailyLog(date);
    await updateWater(date, water + 1);
    onUpdate();
  }

  async function handleUndo() {
    if (water <= 0) return;
    await updateWater(date, water - 1);
    onUpdate();
  }

  return (
    <div className="card slide-up">
      <div className="flex items-center justify-between mb-3">
        <h2 className="font-display font-semibold text-lg text-ink-800">💧 Water</h2>
        <span className={`text-sm font-semibold tabular-nums ${isComplete ? "text-emerald-500" : "text-ink-400"}`}>
          {water}/{goal} glasses
        </span>
      </div>

      {/* Progress bar */}
      <div className="w-full h-2.5 bg-ink-100 rounded-full overflow-hidden mb-4">
        <div
          className="h-full rounded-full transition-all duration-500 ease-out"
          style={{
            width: `${percentage}%`,
            backgroundColor: isComplete ? "#10B981" : "#38BDF8",
          }}
        />
      </div>

      {/* Tap area */}
      <div className="flex items-center gap-3">
        <button
          onClick={handleTap}
          className={`flex-1 py-4 rounded-2xl bg-sky-50 hover:bg-sky-100 active:bg-sky-200 transition-colors text-center scale-tap border border-sky-200/50 ${animating ? "pop" : ""}`}
        >
          <span className="text-2xl">💧</span>
          <span className="block text-xs text-ink-400 mt-1">Tap to add</span>
        </button>
        {water > 0 && (
          <button
            onClick={handleUndo}
            className="px-4 py-4 rounded-2xl bg-ink-50 hover:bg-ink-100 transition-colors text-ink-400 text-sm font-medium scale-tap border border-ink-200/50"
          >
            Undo
          </button>
        )}
      </div>

      {isComplete && (
        <p className="text-center text-emerald-500 text-sm mt-3 font-semibold fade-in">
          Goal reached! Nice work 💪
        </p>
      )}
    </div>
  );
}
