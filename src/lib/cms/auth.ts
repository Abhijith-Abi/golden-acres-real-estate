import { cookies } from "next/headers";
import { auth, configured } from "./firebase";

export const sessionName = "ga_admin";
export async function isAdmin() {
  const token = (await cookies()).get(sessionName)?.value;
  if (!token || !configured) return false;
  try {
    return (await (await auth()).verifyIdToken(token, true)).admin === true;
  } catch {
    return false;
  }
}
