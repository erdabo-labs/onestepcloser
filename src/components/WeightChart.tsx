"use client";

import { useState, useEffect } from "react";
import { getWeightEntriesSince } from "@/lib/db";
import { daysAgo, formatShortDate } from "@/lib/dates";
import type { WeightEntry } from "@/lib/types";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

type Range = 7 | 30 | 90;

export default function WeightChart() {
  const [range, setRange] = useState<Range>(30);
  const [entries, setEntries] = useState<WeightEntry[]>([]);

  useEffect(() => {
    async function load() {
      const since = daysAgo(range);
      const data = await getWeightEntriesSince(since + "T00:00:00");
      setEntries(data);
    }
    load();
  }, [range]);

  const chartData = entries.map((e) => ({
    date: formatShortDate(e.logged_at.split("T")[0]),
    weight: Number(e.weight),
  }));

  const weights = chartData.map((d) => d.weight);
  const minW = weights.length > 0 ? Math.floor(Math.min(...weights) - 2) : 200;
  const maxW = weights.length > 0 ? Math.ceil(Math.max(...weights) + 2) : 300;

  return (
    <div className="mt-4 fade-in">
      {/* Range selector */}
      <div className="flex gap-1 mb-3 justify-center">
        {([7, 30, 90] as Range[]).map((r) => (
          <button
            key={r}
            onClick={() => setRange(r)}
            className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
              range === r
                ? "bg-accent-500 text-white shadow-glow"
                : "bg-ink-100 text-ink-500 hover:bg-ink-200"
            }`}
          >
            {r}d
          </button>
        ))}
      </div>

      {chartData.length < 2 ? (
        <p className="text-center text-ink-400 text-sm py-8">
          Need at least 2 entries to show trend
        </p>
      ) : (
        <ResponsiveContainer width="100%" height={180}>
          <LineChart data={chartData}>
            <XAxis
              dataKey="date"
              tick={{ fontSize: 11, fill: "#94A3B8" }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              domain={[minW, maxW]}
              tick={{ fontSize: 11, fill: "#94A3B8" }}
              axisLine={false}
              tickLine={false}
              width={40}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: "#fff",
                border: "1px solid #E2E8F0",
                borderRadius: "12px",
                fontSize: "13px",
                boxShadow: "0 4px 16px rgba(15,23,42,0.06)",
              }}
            />
            <Line
              type="monotone"
              dataKey="weight"
              stroke="#6366F1"
              strokeWidth={2.5}
              dot={{ r: 3, fill: "#6366F1" }}
              activeDot={{ r: 5, fill: "#6366F1", stroke: "#EEF2FF", strokeWidth: 2 }}
            />
          </LineChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}
