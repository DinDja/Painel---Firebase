import admin from "../../../lib/firebaseAdmin";

export default async function handler(req, res) {
  const { uid } = req.query;
  const db = admin.firestore();
  const ref = db.collection("admins").doc(uid);

  if (req.method === "PATCH") {
    try {
      await ref.update(req.body);
      res.status(200).json({ message: "Admin atualizado com sucesso" });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  }

  if (req.method === "DELETE") {
    try {
      await ref.delete();
      res.status(200).json({ message: "Admin removido" });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  }
}
