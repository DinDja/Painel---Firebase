import admin from "../../../lib/firebaseAdmin";

export default async function handler(req, res) {
  if (req.method === "POST") {
    const { uid, providerId } = req.body;

    if (!uid || !providerId) {
      return res.status(400).json({ error: "uid e providerId são obrigatórios" });
    }

    try {
      const user = await admin.auth().updateUser(uid, {
        providersToUnlink: [providerId],
      });
      res.status(200).json({
        message: `Provedor ${providerId} removido com sucesso`,
        user,
      });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  } else {
    res.setHeader("Allow", ["POST"]);
    res.status(405).end(`Método ${req.method} não permitido`);
  }
}
