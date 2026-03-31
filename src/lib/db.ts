import { getSupabase } from "./supabase";
import type { DailyLog, Walk, Meal, WeightEntry } from "./types";

// ── Daily Logs ──────────────────────────────────────────────

export async function getOrCreateDailyLog(date: string): Promise<DailyLog> {
  const sb = getSupabase();
  const { data: existing } = await sb
    .from("dg_daily_logs")
    .select("*")
    .eq("date", date)
    .single();

  if (existing) return existing as DailyLog;

  const { data, error } = await sb
    .from("dg_daily_logs")
    .insert({ date, water: 0 })
    .select()
    .single();

  if (error) throw error;
  return data as DailyLog;
}

export async function updateWater(date: string, water: number) {
  const { error } = await getSupabase()
    .from("dg_daily_logs")
    .update({ water })
    .eq("date", date);
  if (error) throw error;
}

export async function getDailyLogs(startDate: string, endDate: string): Promise<DailyLog[]> {
  const { data, error } = await getSupabase()
    .from("dg_daily_logs")
    .select("*")
    .gte("date", startDate)
    .lte("date", endDate)
    .order("date", { ascending: true });
  if (error) throw error;
  return (data || []) as DailyLog[];
}

// ── Walks ───────────────────────────────────────────────────

export async function getWalks(date: string): Promise<Walk[]> {
  const { data, error } = await getSupabase()
    .from("dg_walks")
    .select("*")
    .eq("date", date)
    .order("logged_at", { ascending: true });
  if (error) throw error;
  return (data || []) as Walk[];
}

export async function addWalk(date: string, duration: number, feeling: string | null): Promise<Walk> {
  await getOrCreateDailyLog(date);
  const { data, error } = await getSupabase()
    .from("dg_walks")
    .insert({ date, duration, feeling })
    .select()
    .single();
  if (error) throw error;
  return data as Walk;
}

export async function deleteWalk(id: string) {
  const { error } = await getSupabase().from("dg_walks").delete().eq("id", id);
  if (error) throw error;
}

export async function getWalksInRange(startDate: string, endDate: string): Promise<Walk[]> {
  const { data, error } = await getSupabase()
    .from("dg_walks")
    .select("*")
    .gte("date", startDate)
    .lte("date", endDate)
    .order("date", { ascending: true });
  if (error) throw error;
  return (data || []) as Walk[];
}

// ── Meals ───────────────────────────────────────────────────

export async function getMeals(date: string): Promise<Meal[]> {
  const { data, error } = await getSupabase()
    .from("dg_meals")
    .select("*")
    .eq("date", date)
    .order("logged_at", { ascending: true });
  if (error) throw error;
  return (data || []) as Meal[];
}

export async function addMeal(date: string, slot: string, note: string): Promise<Meal> {
  await getOrCreateDailyLog(date);
  const { data, error } = await getSupabase()
    .from("dg_meals")
    .insert({ date, slot, note })
    .select()
    .single();
  if (error) throw error;
  return data as Meal;
}

export async function updateMeal(id: string, note: string) {
  const { error } = await getSupabase()
    .from("dg_meals")
    .update({ note })
    .eq("id", id);
  if (error) throw error;
}

export async function deleteMeal(id: string) {
  const { error } = await getSupabase().from("dg_meals").delete().eq("id", id);
  if (error) throw error;
}

export async function getMealsInRange(startDate: string, endDate: string): Promise<Meal[]> {
  const { data, error } = await getSupabase()
    .from("dg_meals")
    .select("*")
    .gte("date", startDate)
    .lte("date", endDate)
    .order("date", { ascending: true });
  if (error) throw error;
  return (data || []) as Meal[];
}

// ── Weight ──────────────────────────────────────────────────

export async function getWeightEntries(limit?: number): Promise<WeightEntry[]> {
  let query = getSupabase()
    .from("dg_weight")
    .select("*")
    .order("logged_at", { ascending: false });
  if (limit) query = query.limit(limit);
  const { data, error } = await query;
  if (error) throw error;
  return (data || []) as WeightEntry[];
}

export async function getWeightEntriesSince(since: string): Promise<WeightEntry[]> {
  const { data, error } = await getSupabase()
    .from("dg_weight")
    .select("*")
    .gte("logged_at", since)
    .order("logged_at", { ascending: true });
  if (error) throw error;
  return (data || []) as WeightEntry[];
}

export async function addWeight(weight: number): Promise<WeightEntry> {
  const { data, error } = await getSupabase()
    .from("dg_weight")
    .insert({ weight })
    .select()
    .single();
  if (error) throw error;
  return data as WeightEntry;
}

export async function deleteWeight(id: string) {
  const { error } = await getSupabase().from("dg_weight").delete().eq("id", id);
  if (error) throw error;
}

// ── Settings ────────────────────────────────────────────────

export async function getSetting(key: string): Promise<string | null> {
  const { data } = await getSupabase()
    .from("dg_settings")
    .select("value")
    .eq("key", key)
    .single();
  return data?.value || null;
}

export async function setSetting(key: string, value: string) {
  const { error } = await getSupabase()
    .from("dg_settings")
    .upsert({ key, value }, { onConflict: "key" });
  if (error) throw error;
}

export async function getAllSettings(): Promise<Record<string, string>> {
  const { data, error } = await getSupabase()
    .from("dg_settings")
    .select("key, value");
  if (error) throw error;
  const settings: Record<string, string> = {};
  (data || []).forEach((s: { key: string; value: string }) => {
    settings[s.key] = s.value;
  });
  return settings;
}

// ── Streaks ─────────────────────────────────────────────────

export async function getWalkStreak(): Promise<number> {
  const { data, error } = await getSupabase()
    .from("dg_walks")
    .select("date")
    .order("date", { ascending: false });
  if (error || !data || data.length === 0) return 0;

  const uniqueDates = [...new Set(data.map((w: { date: string }) => w.date))].sort().reverse();
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  let streak = 0;
  for (let i = 0; i < uniqueDates.length; i++) {
    const expected = new Date(today);
    expected.setDate(expected.getDate() - i);
    const expectedStr = expected.toISOString().split("T")[0];
    if (uniqueDates[i] === expectedStr) {
      streak++;
    } else if (i === 0) {
      const yesterday = new Date(today);
      yesterday.setDate(yesterday.getDate() - 1);
      const yesterdayStr = yesterday.toISOString().split("T")[0];
      if (uniqueDates[i] === yesterdayStr) {
        streak++;
      } else {
        break;
      }
    } else {
      break;
    }
  }
  return streak;
}
