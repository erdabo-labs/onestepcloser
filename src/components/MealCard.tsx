"use client";

import { useState } from "react";
import { addMeal, updateMeal, deleteMeal } from "@/lib/db";
import type { Meal, MealSlot } from "@/lib/types";

const SLOTS: { id: MealSlot; label: string; emoji: string }[] = [
  { id: "morning", label: "Morning", emoji: "🌅" },
  { id: "midday", label: "Midday", emoji: "☀️" },
  { id: "evening", label: "Evening", emoji: "🌙" },
  { id: "snack", label: "Snacks", emoji: "🍎" },
];

export default function MealCard({
  meals,
  mealsLogged,
  date,
  onUpdate,
}: {
  meals: Meal[];
  mealsLogged: number;
  date: string;
  onUpdate: () => void;
}) {
  const [addingSlot, setAddingSlot] = useState<MealSlot | null>(null);
  const [noteText, setNoteText] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editText, setEditText] = useState("");

  async function handleAdd() {
    if (!addingSlot || !noteText.trim()) return;
    await addMeal(date, addingSlot, noteText.trim());
    setAddingSlot(null);
    setNoteText("");
    onUpdate();
  }

  async function handleUpdate() {
    if (!editingId || !editText.trim()) return;
    await updateMeal(editingId, editText.trim());
    setEditingId(null);
    setEditText("");
    onUpdate();
  }

  async function handleDelete(id: string) {
    await deleteMeal(id);
    onUpdate();
  }

  function startEdit(meal: Meal) {
    setEditingId(meal.id);
    setEditText(meal.note);
  }

  const mealsBySlot = SLOTS.map((slot) => ({
    ...slot,
    meals: meals.filter((m) => m.slot === slot.id),
  }));

  return (
    <div className="card slide-up" style={{ animationDelay: "0.1s" }}>
      <div className="flex items-center justify-between mb-3">
        <h2 className="font-display font-semibold text-lg text-ink-800">🍽️ Meals</h2>
        <span className="text-sm text-ink-400 font-medium">
          {mealsLogged > 0 ? `${mealsLogged} logged` : "Nothing yet"}
        </span>
      </div>

      <div className="space-y-3">
        {mealsBySlot.map((slot) => (
          <div key={slot.id}>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-sm">{slot.emoji}</span>
              <span className="text-xs font-semibold text-ink-400 uppercase tracking-wide">
                {slot.label}
              </span>
            </div>

            {/* Existing meals for this slot */}
            {slot.meals.map((meal) => (
              <div key={meal.id} className="ml-6 mb-1">
                {editingId === meal.id ? (
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={editText}
                      onChange={(e) => setEditText(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && handleUpdate()}
                      className="flex-1 px-3 py-1.5 rounded-lg bg-ink-50 text-sm border border-ink-200/60 focus:ring-2 focus:ring-accent-300 outline-none"
                      autoFocus
                    />
                    <button
                      onClick={handleUpdate}
                      className="text-accent-500 text-xs font-semibold"
                    >
                      Save
                    </button>
                    <button
                      onClick={() => setEditingId(null)}
                      className="text-ink-400 text-xs"
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center justify-between group">
                    <button
                      onClick={() => startEdit(meal)}
                      className="text-sm text-ink-700 text-left hover:text-accent-600 transition-colors"
                    >
                      {meal.note}
                    </button>
                    <button
                      onClick={() => handleDelete(meal.id)}
                      className="text-ink-200 group-hover:text-red-400 text-xs transition-colors ml-2"
                    >
                      ×
                    </button>
                  </div>
                )}
              </div>
            ))}

            {/* Add for this slot */}
            {addingSlot === slot.id ? (
              <div className="ml-6 flex gap-2 mt-1">
                <input
                  type="text"
                  value={noteText}
                  onChange={(e) => setNoteText(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleAdd()}
                  placeholder={`What'd you have?`}
                  className="flex-1 px-3 py-1.5 rounded-lg bg-ink-50 text-sm border border-ink-200/60 focus:ring-2 focus:ring-accent-300 outline-none"
                  autoFocus
                />
                <button
                  onClick={handleAdd}
                  disabled={!noteText.trim()}
                  className="text-accent-500 text-xs font-semibold disabled:opacity-40"
                >
                  Add
                </button>
                <button
                  onClick={() => { setAddingSlot(null); setNoteText(""); }}
                  className="text-ink-400 text-xs"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                onClick={() => { setAddingSlot(slot.id); setNoteText(""); }}
                className="ml-6 text-xs text-ink-300 hover:text-accent-500 transition-colors mt-0.5 font-medium"
              >
                + Add
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
