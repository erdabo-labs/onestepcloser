"use client";

import { useState, useEffect } from "react";
import { getAllSettings, setSetting } from "@/lib/db";

export default function SettingsView() {
  const [waterGoal, setWaterGoal] = useState("8");
  const [weightUnit, setWeightUnit] = useState("lbs");
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    async function load() {
      const settings = await getAllSettings();
      if (settings.water_goal) setWaterGoal(settings.water_goal);
      if (settings.weight_unit) setWeightUnit(settings.weight_unit);
    }
    load();
  }, []);

  async function handleSave() {
    await Promise.all([
      setSetting("water_goal", waterGoal),
      setSetting("weight_unit", weightUnit),
    ]);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  return (
    <div className="space-y-4 fade-in">
      <h1 className="font-display text-2xl font-bold text-ink-900 text-center tracking-tight">
        ⚙️ Settings
      </h1>

      <div className="card">
        <div className="space-y-5">
          {/* Water goal */}
          <div>
            <label className="block text-sm font-semibold text-ink-700 mb-1.5">
              Daily water goal (glasses)
            </label>
            <input
              type="number"
              value={waterGoal}
              onChange={(e) => setWaterGoal(e.target.value)}
              min={1}
              max={20}
              className="w-full px-3 py-2.5 rounded-xl bg-ink-50 text-sm border border-ink-200/60 focus:ring-2 focus:ring-accent-300 outline-none"
            />
          </div>

          {/* Weight unit */}
          <div>
            <label className="block text-sm font-semibold text-ink-700 mb-1.5">
              Weight unit
            </label>
            <div className="flex gap-2">
              {["lbs", "kg"].map((unit) => (
                <button
                  key={unit}
                  onClick={() => setWeightUnit(unit)}
                  className={`flex-1 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                    weightUnit === unit
                      ? "bg-accent-500 text-white shadow-glow"
                      : "bg-ink-100 text-ink-600 hover:bg-ink-200"
                  }`}
                >
                  {unit}
                </button>
              ))}
            </div>
          </div>

          {/* Save */}
          <button
            onClick={handleSave}
            className={`w-full py-3 rounded-xl font-semibold text-sm transition-all scale-tap ${
              saved
                ? "bg-emerald-500 text-white"
                : "bg-accent-500 text-white hover:bg-accent-600"
            }`}
          >
            {saved ? "Saved ✓" : "Save Settings"}
          </button>
        </div>
      </div>

      {/* About */}
      <div className="card">
        <h3 className="font-display font-semibold text-ink-800 mb-2">About</h3>
        <p className="text-sm text-ink-500 leading-relaxed">
          one<span className="text-accent-500 font-semibold">step</span>closer
          is about getting back to basics — building habits one day at a time.
          Track water, walks, meals, and weight. That&apos;s it. No noise.
        </p>
        <p className="text-xs text-ink-300 mt-3">v0.1.0</p>
      </div>
    </div>
  );
}
