import "server-only";
import { timingSafeEqual } from "node:crypto";

export function validStaffKey(value: unknown) {
  const expected = process.env.STAFF_ACCESS_KEY;
  if (
    !expected ||
    !/^[a-zA-Z0-9_-]{32,128}$/.test(expected) ||
    typeof value !== "string"
  )
    return false;
  const candidate = Buffer.from(value);
  const key = Buffer.from(expected);
  return candidate.length === key.length && timingSafeEqual(candidate, key);
}
