"use client";
import { useParams } from "next/navigation";

export function useStaffRoute() {
  const { accessKey } = useParams<{ accessKey: string }>();
  return { accessKey, path: `/staff/${encodeURIComponent(accessKey)}` };
}
