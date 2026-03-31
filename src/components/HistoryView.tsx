"use client";

import { useState, useEffect, useCallback } from "react";
import { getDailyLogs, getWalksInRange, getMealsInRange, getWeightEntriesSince } from "@/lib/db";
import { daysAgo, getDaysInMonth, getFirstDayOfMonth, formatDate } from "@/lib/dates";
import type { DailyLog, Walk, Meal, WeightEntry } from "@/lib/types";

export default function HistoryView() {
  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth());
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [logs, setLogs] = useState<DailyLog[]>([]);
  const [walks, setWalks] = useState<Walk[]>([]);
  const [meals, setMeals] = useState<Meal[]>([]);
  const [weights, setWeights] = useState<WeightEntry[]>([]);

  const loadMonth = useCallback(async () => {
    const startDate = `${year}-${String(month + 1).padStart(2, "0")}-01`;
    const lastDay = getDaysInMonth(year, month);
    const endDate = `${year}-${String(month + 1).padStart(2, "0")}-${String(lastDay).padStart(2, "0")}`;

    const [logsData, walksData, mealsData] = await Promise.all([
      getDailyLogs(startDate, endDate),
      getWalksInRange(startDate, endDate),
      getMealsInRange(startDate, endDate),
    ]);
    setLogs(logsData);
    setWalks(walksData);
    setMeals(mealsData);
  }, [year, month]);

  useEffect(() => {
    loadMonth();
  }, [loadMonth]);

  useEffect(() => {
    async function loadWeights() {
      const data = await getWeightEntriesSince(daysAgo(90) + "T00:00:00");
      setWeights(data);
    }
    loadWeights();
  }, []);

  function prevMonth() {
    if (month === 0) { setMonth(11); setYear(year - 1); }
    else setMonth(month - 1);
    setSelectedDate(null);
  }

  function nextMonth() {
    if (month === 11) { setMonth(0); setYear(year + 1); }
    else setMonth(month + 1);
    setSelectedDate(null);
  }

  const daysInMonth = getDaysInMonth(year, month);
  const firstDay = getFirstDayOfMonth(year, month);
  const monthName = new Date(year, month).toLocaleString("en-US", { month: "long", year: "numeric" });
  const todayStr = new Date().toISOString().split("T")[0];

  // Build date-indexed maps
  const logMap = new Map(logs.map((l) => [l.date, l]));
  const walksByDate = new Map<string, Walk[]>();
  walks.forEach((w) => {
    const existing = walksByDate.get(w.date) || [];
    existing.push(w);
    walksByDate.set(w.date, existing);
  });
  const mealsByDate = new Map<string, Meal[]>();
  meals.forEach((m) => {
    const existing = mealsByDate.get(m.date) || [];
    existing.push(m);
    mealsByDate.set(m.date, existing);
  });

  function hasActivity(dateStr: string): boolean {
    return logMap.has(dateStr) || walksByDate.has(dateStr) || mealsByDate.has(dateStr);
  }

  // Weekly summary
  const last7Start = daysAgo(6);
  const last7Walks = walks.filter((w) => w.date >= last7Start);
  const last7WalkDays = new Set(last7Walks.map((w) => w.date)).size;
  const last7WalkMin = last7Walks.reduce((s, w) => s + w.duration, 0);
  const last7Logs = logs.filter((l) => l.date >= last7Start && l.water > 0);
  const avgWater = last7Logs.length > 0
    ? Math.round(last7Logs.reduce((s, l) => s + l.water, 0) / last7Logs.length)
    : 0;

  // Selected day detail
  const selLog = selectedDate ? logMap.get(selectedDate) : null;
  const selWalks = selectedDate ? walksByDate.get(selectedDate) || [] : [];
  const selMeals = selectedDate ? mealsByDate.get(selectedDate) || [] : [];

  return (
    <div className="space-y-4 fade-in">
      <h1 className="font-display text-2xl font-bold text-ink-900 text-center tracking-tight">
        📊 History
      </h1>

      {/* Weekly summary */}
      <div className="card">
        <h3 className="text-xs font-semibold text-ink-400 uppercase tracking-wide mb-3">
          Last 7 Days
        </h3>
        <div className="grid grid-cols-3 gap-3 text-center">
          <div className="bg-accent-50 rounded-xl py-3 border border-accent-100/60">
            <p className="text-xl font-display font-bold text-accent-600">{last7WalkDays}</p>
            <p className="text-xs text-ink-400 mt-0.5">Days walked</p>
          </div>
          <div className="bg-accent-50 rounded-xl py-3 border border-accent-100/60">
            <p className="text-xl font-display font-bold text-accent-600">{last7WalkMin}</p>
            <p className="text-xs text-ink-400 mt-0.5">Walk mins</p>
          </div>
          <div className="bg-accent-50 rounded-xl py-3 border border-accent-100/60">
            <p className="text-xl font-display font-bold text-accent-600">{avgWater}</p>
            <p className="text-xs text-ink-400 mt-0.5">Avg water</p>
          </div>
        </div>
        {weights.length >= 2 && (
          <div className="mt-3 pt-3 border-t border-ink-100 text-center">
            <p className="text-xs text-ink-400">
              Weight trend:{" "}
              <span className="font-semibold text-ink-700">
                {weights[0].weight} → {weights[weights.length - 1].weight} lbs
              </span>
            </p>
          </div>
        )}
      </div>

      {/* Calendar */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <button
            onClick={prevMonth}
            className="p-2 rounded-xl hover:bg-ink-100 transition-colors text-ink-500 font-medium"
          >
            ←
          </button>
          <h3 className="font-display font-semibold text-ink-800">{monthName}</h3>
          <button
            onClick={nextMonth}
            className="p-2 rounded-xl hover:bg-ink-100 transition-colors text-ink-500 font-medium"
          >
            →
          </button>
        </div>

        {/* Day headers */}
        <div className="grid grid-cols-7 gap-1 mb-1">
          {["S", "M", "T", "W", "T", "F", "S"].map((d, i) => (
            <div key={i} className="text-center text-xs text-ink-400 font-semibold py-1">
              {d}
            </div>
          ))}
        </div>

        {/* Days */}
        <div className="grid grid-cols-7 gap-1">
          {Array.from({ length: firstDay }).map((_, i) => (
            <div key={`empty-${i}`} />
          ))}
          {Array.from({ length: daysInMonth }).map((_, i) => {
            const day = i + 1;
            const dateStr = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
            const isToday = dateStr === todayStr;
            const isSelected = dateStr === selectedDate;
            const active = hasActivity(dateStr);

            return (
              <button
                key={day}
                onClick={() => setSelectedDate(isSelected ? null : dateStr)}
                className={`aspect-square flex flex-col items-center justify-center rounded-xl text-sm transition-all relative ${
                  isSelected
                    ? "bg-accent-500 text-white shadow-glow font-semibold"
                    : isToday
                    ? "bg-accent-50 text-accent-700 font-semibold border border-accent-200/60"
                    : "hover:bg-ink-50 text-ink-700"
                }`}
              >
                {day}
                {active && !isSelected && (
                  <span className="absolute bottom-0.5 w-1 h-1 rounded-full bg-accent-400" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected day detail */}
      {selectedDate && (
        <div className="card fade-in">
          <h3 className="font-display font-semibold text-ink-800 mb-3">
            {formatDate(selectedDate)}
          </h3>

          <div className="space-y-2 text-sm">
            <div className="flex items-center gap-2">
              <span>💧</span>
              <span className="text-ink-600">
                {selLog ? `${selLog.water} glasses` : "No water logged"}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span>🚶</span>
              <span className="text-ink-600">
                {selWalks.length > 0
                  ? `${selWalks.reduce((s, w) => s + w.duration, 0)} min (${selWalks.length} walk${selWalks.length > 1 ? "s" : ""})`
                  : "No walks"}
              </span>
            </div>
            <div className="flex items-start gap-2">
              <span>🍽️</span>
              <div className="text-ink-600">
                {selMeals.length > 0 ? (
                  selMeals.map((m) => (
                    <p key={m.id}>
                      <span className="text-ink-400 text-xs capitalize font-medium">{m.slot}:</span>{" "}
                      {m.note}
                    </p>
                  ))
                ) : (
                  <span>No meals logged</span>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
