
import { initializeApp, getApps, cert } from "firebase-admin/app";
import { getMessaging } from "firebase-admin/messaging";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);

// Load Firebase service account key
const serviceAccount = require("../../serviceAccountKey.json");

// Initialize Firebase Admin
const firebaseApp =
  getApps().length === 0
    ? initializeApp({
        credential: cert(serviceAccount),
      })
    : getApps()[0];

// Firebase Cloud Messaging
const messaging = getMessaging(firebaseApp);

export { firebaseApp, messaging };
