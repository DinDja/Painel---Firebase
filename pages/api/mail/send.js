import admin from "../../../lib/firebaseAdmin";
import nodemailer from "nodemailer";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", ["POST"]);
    res.status(405).end(`Método ${req.method} não permitido`);
  }

  const { subject, message, recipients } = req.body;

  if (!subject || !message || !recipients) {
    return res
      .status(400)
      .json({ error: "Assunto, mensagem e destinatários são obrigatórios" });
  }

  try {
    const allUsers = (await admin.auth().listUsers()).users;
    let recipientEmails = [];

    if (recipients === "all") {
      recipientEmails = allUsers
        .map((user) => user.email)
        .filter((email) => email);
    } else if (Array.isArray(recipients)) {
      recipientEmails = allUsers
        .filter((user) => recipients.includes(user.uid))
        .map((user) => user.email)
        .filter((email) => email);
    } else {
      return res
        .status(400)
        .json({ error: "Formato de destinatários inválido." });
    }

    if (recipientEmails.length === 0) {
      return res
        .status(400)
        .json({ error: "Nenhum destinatário válido encontrado." });
    }

    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });

    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: recipientEmails.join(", "),
      subject: subject,
      html: `<p>${message}</p>`,
    };

    await transporter.sendMail(mailOptions);

    res.status(200).json({ message: "E-mail(s) enviado(s) com sucesso!" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}