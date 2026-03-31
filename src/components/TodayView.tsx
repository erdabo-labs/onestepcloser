"use client";

import { useState, useEffect, useCallback } from "react";
import { formatDate, todayStr } from "@/lib/dates";
import { getOrCreateDailyLog, getWalks, getMeals, getWeightEntries, getWalkStreak, getAllSettings } from "@/lib/db";
import type { DailyLog, Walk, Meal, WeightEntry } from "@/lib/types";
import WaterCard from "./WaterCard";
import WalkCard from "./WalkCard";
import MealCard from "./MealCard";
import WeightCard from "./WeightCard";

export default function TodayView() {
  const [date] = useState(todayStr());
  const [log, setLog] = useState<DailyLog | null>(null);
  const [walks, setWalks] = useState<Walk[]>([]);
  const [meals, setMeals] = useState<Meal[]>([]);
  const [latestWeight, setLatestWeight] = useState<WeightEntry | null>(null);
  const [streak, setStreak] = useState(0);
  const [waterGoal, setWaterGoal] = useState(8);
  const [loading, setLoading] = useState(true);

  const loadData = useCallback(async () => {
    try {
      const [logData, walksData, mealsData, weightData, streakData, settings] =
        await Promise.all([
          getOrCreateDailyLog(date),
          getWalks(date),
          getMeals(date),
          getWeightEntries(1),
          getWalkStreak(),
          getAllSettings(),
        ]);
      setLog(logData);
      setWalks(walksData);
      setMeals(mealsData);
      setLatestWeight(weightData[0] || null);
      setStreak(streakData);
      if (settings.water_goal) setWaterGoal(parseInt(settings.water_goal));
    } catch (err) {
      console.error("Failed to load data:", err);
    } finally {
      setLoading(false);
    }
  }, [date]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  if (loading) {
    return (
      <div className="flex items-center justify-center pt-32">
        <div className="text-ink-400 text-lg">Loading...</div>
      </div>
    );
  }

  const totalWalkMinutes = walks.reduce((sum, w) => sum + w.duration, 0);
  const mealsLogged = meals.length;

  return (
    <div className="space-y-4 fade-in">
      {/* Header */}
      <div className="text-center mb-6">
        <h1 className="font-display text-2xl font-bold text-ink-900 tracking-tight">
          one<span className="text-accent-500">step</span>closer
        </h1>
        <p className="text-ink-400 text-sm mt-1">{formatDate(date)}</p>
        {streak > 0 && (
          <div className="inline-flex items-center gap-1.5 mt-2 px-3 py-1 rounded-full bg-coral-50 border border-coral-200/60">
            <span className="text-sm text-coral-600 font-semibold">
              Day {streak} 🔥
            </span>
          </div>
        )}
      </div>

      {/* Cards */}
      <WaterCard
        water={log?.water || 0}
        goal={waterGoal}
        date={date}
        onUpdate={loadData}
      />
      <WalkCard
        walks={walks}
        totalMinutes={totalWalkMinutes}
        date={date}
        onUpdate={loadData}
      />
      <MealCard
        meals={meals}
        mealsLogged={mealsLogged}
        date={date}
        onUpdate={loadData}
      />
      <WeightCard
        latestWeight={latestWeight}
        onUpdate={loadData}
      />
    </div>
  );
}
