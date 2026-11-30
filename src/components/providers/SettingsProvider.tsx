"use client";
import { createContext, useContext } from "react";
import type { getSettings } from "@/lib/cms/store";
type Settings = Awaited<ReturnType<typeof getSettings>>;
const Context = createContext<Settings | null>(null);
export function SettingsProvider({
  value,
  children,
}: {
  value: Settings;
  children: React.ReactNode;
}) {
  return <Context.Provider value={value}>{children}</Context.Provider>;
}
export function useSettings() {
  const settings = useContext(Context);
  if (!settings) throw new Error("Missing site settings");
  return settings;
}
