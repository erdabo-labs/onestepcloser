"use client";

import { useState } from "react";
import { addWalk, deleteWalk } from "@/lib/db";
import type { Walk, Feeling } from "@/lib/types";

const QUICK_DURATIONS = [10, 15, 20, 30, 45, 60];
const FEELINGS: { emoji: Feeling; label: string }[] = [
  { emoji: "😫", label: "Tough" },
  { emoji: "😐", label: "Okay" },
  { emoji: "🙂", label: "Good" },
  { emoji: "💪", label: "Great" },
];

export default function WalkCard({
  walks,
  totalMinutes,
  date,
  onUpdate,
}: {
  walks: Walk[];
  totalMinutes: number;
  date: string;
  onUpdate: () => void;
}) {
  const [isAdding, setIsAdding] = useState(false);
  const [duration, setDuration] = useState<number | null>(null);
  const [feeling, setFeeling] = useState<Feeling | null>(null);
  const [customDuration, setCustomDuration] = useState("");

  async function handleSave() {
    const mins = duration || parseInt(customDuration);
    if (!mins || mins <= 0) return;
    await addWalk(date, mins, feeling);
    setIsAdding(false);
    setDuration(null);
    setFeeling(null);
    setCustomDuration("");
    onUpdate();
  }

  async function handleDelete(id: string) {
    await deleteWalk(id);
    onUpdate();
  }

  return (
    <div className="card slide-up" style={{ animationDelay: "0.05s" }}>
      <div className="flex items-center justify-between mb-3">
        <h2 className="font-display font-semibold text-lg text-ink-800">🚶 Walks</h2>
        <span className="text-sm text-ink-400 font-medium">
          {totalMinutes > 0 ? `${totalMinutes} min today` : "No walks yet"}
        </span>
      </div>

      {/* Existing walks */}
      {walks.length > 0 && (
        <div className="space-y-2 mb-3">
          {walks.map((w) => (
            <div
              key={w.id}
              className="flex items-center justify-between bg-ink-50 rounded-xl px-3 py-2.5 border border-ink-100/60"
            >
              <span className="text-sm text-ink-700 font-medium">
                {w.duration} min {w.feeling || ""}
              </span>
              <button
                onClick={() => handleDelete(w.id)}
                className="text-ink-300 hover:text-red-400 text-xs transition-colors"
              >
                Remove
              </button>
            </div>
          ))}
        </div>
      )}

      {!isAdding ? (
        <button
          onClick={() => setIsAdding(true)}
          className="w-full py-3 rounded-xl bg-accent-50 hover:bg-accent-100 transition-colors text-accent-600 text-sm font-semibold scale-tap border border-accent-200/50"
        >
          + Log a walk
        </button>
      ) : (
        <div className="space-y-3 fade-in">
          {/* Quick select */}
          <div>
            <p className="text-xs text-ink-400 mb-2 font-medium">Duration (minutes)</p>
            <div className="flex flex-wrap gap-2">
              {QUICK_DURATIONS.map((d) => (
                <button
                  key={d}
                  onClick={() => { setDuration(d); setCustomDuration(""); }}
                  className={`px-3 py-1.5 rounded-lg text-sm font-semibold transition-all scale-tap ${
                    duration === d
                      ? "bg-accent-500 text-white shadow-glow"
                      : "bg-ink-100 text-ink-600 hover:bg-ink-200"
                  }`}
                >
                  {d}
                </button>
              ))}
              <input
                type="number"
                placeholder="Other"
                value={customDuration}
                onChange={(e) => { setCustomDuration(e.target.value); setDuration(null); }}
                className="w-16 px-2 py-1.5 rounded-lg text-sm bg-ink-100 text-center border-0 focus:ring-2 focus:ring-accent-300 outline-none"
              />
            </div>
          </div>

          {/* Feeling */}
          <div>
            <p className="text-xs text-ink-400 mb-2 font-medium">How did it feel?</p>
            <div className="flex gap-2">
              {FEELINGS.map((f) => (
                <button
                  key={f.emoji}
                  onClick={() => setFeeling(feeling === f.emoji ? null : f.emoji)}
                  className={`flex-1 py-2 rounded-xl text-center transition-all scale-tap ${
                    feeling === f.emoji
                      ? "bg-accent-50 ring-2 ring-accent-400 shadow-glow"
                      : "bg-ink-50 hover:bg-ink-100 border border-ink-100/60"
                  }`}
                >
                  <span className="text-lg">{f.emoji}</span>
                  <span className="block text-xs text-ink-400 mt-0.5">{f.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-2">
            <button
              onClick={handleSave}
              disabled={!duration && !customDuration}
              className="flex-1 py-2.5 rounded-xl bg-accent-500 text-white font-semibold text-sm hover:bg-accent-600 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              Save Walk
            </button>
            <button
              onClick={() => { setIsAdding(false); setDuration(null); setFeeling(null); setCustomDuration(""); }}
              className="px-4 py-2.5 rounded-xl bg-ink-100 text-ink-500 text-sm font-medium hover:bg-ink-200 transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
