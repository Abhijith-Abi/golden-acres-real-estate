"use server";
import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { validStaffKey } from "@/lib/cms/staff-access";
import { z } from "zod";
import { initializeCatalogue } from "@/lib/cms/store";
import { auth, configured, db } from "@/lib/cms/firebase";
import { isAdmin, sessionName } from "@/lib/cms/auth";
import { models, type Section } from "@/lib/cms/models";

export async function signIn(accessKey: string, form: FormData) {
  if (!validStaffKey(accessKey)) return "Staff access is unavailable.";
  if (!configured || !process.env.FIREBASE_WEB_API_KEY)
    return "Configure Firebase to enable admin sign-in.";
  const host = process.env.FIREBASE_AUTH_EMULATOR_HOST;
  const endpoint = host
    ? `http://${host}/identitytoolkit.googleapis.com`
    : "https://identitytoolkit.googleapis.com";
  try {
    const response = await fetch(
      `${endpoint}/v1/accounts:signInWithPassword?key=${process.env.FIREBASE_WEB_API_KEY}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        cache: "no-store",
        body: JSON.stringify({
          email: form.get("email"),
          password: form.get("password"),
          returnSecureToken: true,
        }),
      },
    );
    if (!response.ok) return "Sign-in failed. Check your email and password.";
    const { idToken } = await response.json();
    if ((await (await auth()).verifyIdToken(idToken, true)).admin !== true)
      return "This account does not have admin access.";
    await initializeCatalogue();
    (await cookies()).set(sessionName, idToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production" && !host,
      sameSite: "strict",
      path: "/",
      maxAge: 3600,
    });
    return "";
  } catch {
    return "Firebase sign-in is unavailable. Please try again.";
  }
}
export async function signOut() {
  (await cookies()).delete(sessionName);
}

export async function saveSection(
  accessKey: string,
  section: Section,
  input: unknown,
  previous: string,
) {
  if (!validStaffKey(accessKey) || !(await isAdmin()))
    return { error: "Your session has expired. Sign in again." };
  if (!Object.hasOwn(models, section)) return { error: "Unknown section." };
  const result = z.array(models[section]).safeParse(input);
  if (!result.success) {
    const issue = result.error.issues[0];
    return {
      fieldPath: issue.path.slice(1).join("."),
      error: `Record ${Number(issue.path[0]) + 1}, ${issue.path.slice(1).join(" / ")} — ${issue.message}`,
    };
  }
  if (section === "settings" && result.data.length !== 1)
    return { error: "Site settings must contain one entry." };
  const slugs = result.data.flatMap((item) =>
    "slug" in item ? [item.slug] : "path" in item ? [item.path] : [],
  );
  if (new Set(slugs).size !== slugs.length)
    return { error: "Each entry needs a unique URL slug." };
  if (Buffer.byteLength(JSON.stringify(result.data)) > 850000)
    return { error: "This section exceeds its storage limit." };
  const ref = db().collection("siteContent").doc(section);
  try {
    const saved = await db().runTransaction(async (tx) => {
      const current = await tx.get(ref);
      if ((current.get("revision") ?? "") !== previous)
        return {
          error:
            "This section changed in another session. Reload before editing again.",
        };
      const revision = new Date().toISOString();
      tx.set(ref, { items: result.data, revision });
      return { revision };
    });
    if ("revision" in saved) revalidatePath("/", "layout");
    return saved;
  } catch {
    return {
      error: "Firestore could not save your changes. Your draft is still open.",
    };
  }
}
