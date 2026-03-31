"use client";

import { useState } from "react";
import { addWeight } from "@/lib/db";
import type { WeightEntry } from "@/lib/types";
import WeightChart from "./WeightChart";

export default function WeightCard({
  latestWeight,
  onUpdate,
}: {
  latestWeight: WeightEntry | null;
  onUpdate: () => void;
}) {
  const [isAdding, setIsAdding] = useState(false);
  const [value, setValue] = useState("");
  const [showChart, setShowChart] = useState(false);

  async function handleSave() {
    const w = parseFloat(value);
    if (isNaN(w) || w <= 0) return;
    await addWeight(w);
    setIsAdding(false);
    setValue("");
    onUpdate();
  }

  const lastDate = latestWeight
    ? new Date(latestWeight.logged_at).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      })
    : null;

  return (
    <div className="card slide-up" style={{ animationDelay: "0.15s" }}>
      <div className="flex items-center justify-between mb-3">
        <h2 className="font-display font-semibold text-lg text-ink-800">⚖️ Weight</h2>
        <span className="text-sm text-ink-400 font-medium">
          {latestWeight
            ? `${latestWeight.weight} lbs · ${lastDate}`
            : "No entries"}
        </span>
      </div>

      {!isAdding ? (
        <div className="space-y-2">
          <button
            onClick={() => setIsAdding(true)}
            className="w-full py-3 rounded-xl bg-teal-50 hover:bg-teal-100 transition-colors text-teal-700 text-sm font-semibold scale-tap border border-teal-200/50"
          >
            + Log weight
          </button>
          {latestWeight && (
            <button
              onClick={() => setShowChart(!showChart)}
              className="w-full py-2 text-xs text-ink-400 hover:text-accent-500 transition-colors font-medium"
            >
              {showChart ? "Hide trend" : "Show trend →"}
            </button>
          )}
        </div>
      ) : (
        <div className="flex gap-2 fade-in">
          <div className="flex-1 relative">
            <input
              type="number"
              step="0.1"
              value={value}
              onChange={(e) => setValue(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSave()}
              placeholder={latestWeight ? String(latestWeight.weight) : "245.0"}
              className="w-full px-3 py-2.5 rounded-xl bg-ink-50 text-sm border border-ink-200/60 focus:ring-2 focus:ring-teal-300 outline-none pr-12"
              autoFocus
            />
            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-ink-400 font-medium">
              lbs
            </span>
          </div>
          <button
            onClick={handleSave}
            disabled={!value}
            className="px-4 py-2.5 rounded-xl bg-teal-500 text-white font-semibold text-sm hover:bg-teal-600 disabled:opacity-40 transition-colors"
          >
            Save
          </button>
          <button
            onClick={() => { setIsAdding(false); setValue(""); }}
            className="px-3 py-2.5 rounded-xl bg-ink-100 text-ink-500 text-sm hover:bg-ink-200 transition-colors"
          >
            ×
          </button>
        </div>
      )}

      {showChart && <WeightChart />}
    </div>
  );
}
