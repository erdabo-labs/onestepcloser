"use client";

type Tab = "today" | "history" | "settings";

const tabs: { id: Tab; label: string; icon: string }[] = [
  { id: "today", label: "Today", icon: "📅" },
  { id: "history", label: "History", icon: "📊" },
  { id: "settings", label: "Settings", icon: "⚙️" },
];

export default function BottomNav({
  active,
  onChange,
}: {
  active: Tab;
  onChange: (tab: Tab) => void;
}) {
  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white/80 backdrop-blur-xl border-t border-ink-200/50 safe-bottom z-50">
      <div className="max-w-lg mx-auto flex justify-around py-2">
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => onChange(t.id)}
            className={`flex flex-col items-center gap-0.5 px-6 py-1.5 rounded-xl transition-all scale-tap ${
              active === t.id
                ? "text-accent-600"
                : "text-ink-400 hover:text-ink-600"
            }`}
          >
            <span className="text-xl">{t.icon}</span>
            <span className={`text-xs ${active === t.id ? "font-semibold" : "font-medium"}`}>
              {t.label}
            </span>
          </button>
        ))}
      </div>
    </nav>
  );
}
