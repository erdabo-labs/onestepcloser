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
        <h2 className="font-display font-semibold text-lg">🍽️ Meals</h2>
        <span className="text-sm text-warmgray-400">
          {mealsLogged > 0 ? `${mealsLogged} logged` : "Nothing yet"}
        </span>
      </div>

      <div className="space-y-3">
        {mealsBySlot.map((slot) => (
          <div key={slot.id}>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-sm">{slot.emoji}</span>
              <span className="text-xs font-medium text-warmgray-500 uppercase tracking-wide">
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
                      className="flex-1 px-3 py-1.5 rounded-lg bg-warmgray-50 text-sm border-0 focus:ring-2 focus:ring-sage-300 outline-none"
                      autoFocus
                    />
                    <button
                      onClick={handleUpdate}
                      className="text-sage-500 text-xs font-medium"
                    >
                      Save
                    </button>
                    <button
                      onClick={() => setEditingId(null)}
                      className="text-warmgray-400 text-xs"
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center justify-between group">
                    <button
                      onClick={() => startEdit(meal)}
                      className="text-sm text-earth-700 text-left hover:text-sage-600 transition-colors"
                    >
                      {meal.note}
                    </button>
                    <button
                      onClick={() => handleDelete(meal.id)}
                      className="text-warmgray-200 group-hover:text-red-400 text-xs transition-colors ml-2"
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
                  className="flex-1 px-3 py-1.5 rounded-lg bg-warmgray-50 text-sm border-0 focus:ring-2 focus:ring-sage-300 outline-none"
                  autoFocus
                />
                <button
                  onClick={handleAdd}
                  disabled={!noteText.trim()}
                  className="text-sage-500 text-xs font-medium disabled:opacity-40"
                >
                  Add
                </button>
                <button
                  onClick={() => { setAddingSlot(null); setNoteText(""); }}
                  className="text-warmgray-400 text-xs"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                onClick={() => { setAddingSlot(slot.id); setNoteText(""); }}
                className="ml-6 text-xs text-warmgray-300 hover:text-sage-500 transition-colors mt-0.5"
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
