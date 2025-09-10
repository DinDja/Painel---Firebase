import admin from "../../../lib/firebaseAdmin";

export default async function handler(req, res) {
  if (req.method === "GET") {
    try {
      const result = await admin.auth().listUsers(1000);
      const users = result.users.map(u => ({
        uid: u.uid,
        email: u.email,
        providers: u.providerData.map(p => ({
          providerId: p.providerId,
          email: p.email || u.email,
        })),
      }));
      res.status(200).json(users);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  } else {
    res.setHeader("Allow", ["GET"]);
    res.status(405).end(`Método ${req.method} não permitido`);
  }
}
