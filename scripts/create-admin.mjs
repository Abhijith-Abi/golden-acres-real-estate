// Run with the same server-side Firebase configuration as the Next.js app.
import { randomBytes } from "node:crypto";
import { writeFile, unlink } from "node:fs/promises";
import { resolve } from "node:path";
import { applicationDefault, cert, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import nextEnv from "@next/env";

nextEnv.loadEnvConfig(process.cwd(), true);
const email = process.argv[2];
const projectId = process.env.FIREBASE_PROJECT_ID;
if (!email || !projectId)
  throw new Error(
    "Usage: npm run admin:create -- email@example.com (configure FIREBASE_PROJECT_ID first)",
  );
const app = initializeApp({
  projectId,
  credential: process.env.FIREBASE_SERVICE_ACCOUNT_JSON
    ? cert(JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_JSON))
    : applicationDefault(),
});
const auth = getAuth(app);
const password = randomBytes(24).toString("base64url");
const file = resolve(`.env.admin-${randomBytes(4).toString("hex")}.local`);
await writeFile(
  file,
  `Project: ${projectId}\nEmail: ${email}\nPassword: ${password}\n`,
  { mode: 0o600, flag: "wx" },
);
try {
  const user = await auth.createUser({ email, password });
  try {
    await auth.setCustomUserClaims(user.uid, { admin: true });
  } catch (error) {
    await auth.deleteUser(user.uid);
    throw error;
  }
  console.log(`Created admin in ${projectId}. Credentials: ${file}`);
} catch (error) {
  await unlink(file);
  throw error;
}
