import "server-only";
import { getStorage } from "firebase-admin/storage";
import {
  applicationDefault,
  cert,
  getApps,
  initializeApp,
} from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";

export const configured = Boolean(process.env.FIREBASE_PROJECT_ID);
function app() {
  if (!configured) throw new Error("Firebase project is not configured");
  return (
    getApps()[0] ??
    initializeApp({
      projectId: process.env.FIREBASE_PROJECT_ID,
      credential: process.env.FIREBASE_SERVICE_ACCOUNT_JSON
        ? cert(JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_JSON))
        : applicationDefault(),
    })
  );
}
export const db = () => getFirestore(app());
export async function auth() {
  const { getAuth } = await import("firebase-admin/auth");
  return getAuth(app());
}

export const mediaBucket = () =>
  getStorage(app()).bucket(process.env.FIREBASE_STORAGE_BUCKET);
