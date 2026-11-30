"use client";
import { usePathname } from "next/navigation";

// Keep the customer navigation and contact widgets off staff screens.
export function PublicChrome({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  return path === "/admin" || path.startsWith("/admin/") ? null : children;
}
