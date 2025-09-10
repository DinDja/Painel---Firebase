import admin from "../../../lib/firebaseAdmin";

export default async function handler(req, res) {
  const db = admin.firestore();
  const ref = db.collection("admins");

  if (req.method === "GET") {
    try {
      const snapshot = await ref.get();
      const admins = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      res.status(200).json(admins);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  }

  if (req.method === "POST") {
    try {
      const { uid, email, roles } = req.body;
      if (!uid || !email) {
        return res.status(400).json({ error: "uid e email são obrigatórios" });
      }

      await ref.doc(uid).set({
        email,
        isAdminPED: roles?.isAdminPED || false,
        isAdminSystem: roles?.isAdminSystem || false,
        isAdmin2: roles?.isAdmin2 || false,
        isAdminCAP: roles?.isAdminCAP || false,
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
      });

      res.status(201).json({ message: "Admin criado com sucesso" });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  }
}
