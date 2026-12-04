import dotenv from "dotenv";
dotenv.config();

import admin from "../config/firebaseAdmin.js";

if (process.argv.length < 3) {
  console.error("Usage: npm run set-admin -- <firebase-uid>");
  process.exit(1);
}

const uid = process.argv[2];

async function run() {
  try {
    if (!admin.apps?.length) {
      throw new Error(
        "Firebase Admin is not initialized. Set FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, and FIREBASE_PRIVATE_KEY in .env",
      );
    }
    await admin.auth().setCustomUserClaims(uid, { admin: true });
    console.log(`Custom claim 'admin: true' set for uid: ${uid}`);
    console.log(
      "Instruct the user to sign out and back in, or call getIdToken(true) to refresh the token.",
    );
    process.exit(0);
  } catch (err) {
    console.error("Failed to set custom claim:", err);
    process.exit(2);
  }
}

run();
