import admin from "firebase-admin";

const serviceAccountBase64 = process.env.FIREBASE_ADMIN_CREDENTIALS_BASE64;

if (!serviceAccountBase64) {
  throw new Error("A variável de ambiente FIREBASE_ADMIN_CREDENTIALS_BASE64 não está configurada.");
}

const serviceAccount = JSON.parse(
  Buffer.from(serviceAccountBase64, 'base64').toString('utf-8')
);

if (!admin.apps.length) {
  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
  });
}

export default admin;