import admin from "../../../../lib/firebaseAdmin";

export default async function handler(req, res) {
  const { collection, id } = req.query;

  const db = admin.firestore();

  if (req.method === "GET") {
    try {
      let docRef;
      let doc;

      docRef = db.collection(collection).doc(id);
      doc = await docRef.get();

      if (!doc.exists) {
        const querySnapshot = await db.collection(collection).where("uid", "==", id).get();
        if (querySnapshot.empty) {
          return res.status(404).json({ error: "Documento não encontrado por ID ou UID" });
        }
        doc = querySnapshot.docs[0];
      }

      res.status(200).json(doc.data());
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  }

  if (req.method === "PATCH") {
    try {
      let docRef;
      let docSnapshot;

      docRef = db.collection(collection).doc(id);
      docSnapshot = await docRef.get();

      if (!docSnapshot.exists) {
        const querySnapshot = await db.collection(collection).where("uid", "==", id).get();
        if (querySnapshot.empty) {
          return res.status(404).json({ error: "Documento não encontrado para atualização" });
        }
        docRef = querySnapshot.docs[0].ref;
      }

      await docRef.update(req.body);
      res.status(200).json({ message: "Documento atualizado com sucesso" });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  }
}
