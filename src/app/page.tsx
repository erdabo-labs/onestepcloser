"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import BottomNav from "@/components/BottomNav";

const TodayView = dynamic(() => import("@/components/TodayView"), { ssr: false });
const HistoryView = dynamic(() => import("@/components/HistoryView"), { ssr: false });
const SettingsView = dynamic(() => import("@/components/SettingsView"), { ssr: false });

type Tab = "today" | "history" | "settings";

export default function Home() {
  const [tab, setTab] = useState<Tab>("today");

  return (
    <div className="min-h-screen pb-20">
      <main className="max-w-lg mx-auto px-4 pt-6">
        {tab === "today" && <TodayView />}
        {tab === "history" && <HistoryView />}
        {tab === "settings" && <SettingsView />}
      </main>
      <BottomNav active={tab} onChange={setTab} />
    </div>
  );
}
