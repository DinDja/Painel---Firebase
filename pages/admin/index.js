import { useEffect, useState } from "react";

export default function AdminPage() {
  const [admins, setAdmins] = useState([]);
  const [form, setForm] = useState({ uid: "", email: "", roles: {} });

  useEffect(() => {
    fetch("/api/admins")
      .then(res => res.json())
      .then(setAdmins);
  }, []);

  async function addAdmin() {
    await fetch("/api/admins", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    location.reload();
  }

  async function removeAdmin(uid) {
    await fetch(`/api/admins/${uid}`, { method: "DELETE" });
    location.reload();
  }

  function toggleRole(role) {
    setForm(prev => ({
      ...prev,
      roles: { ...prev.roles, [role]: !prev.roles?.[role] }
    }));
  }

  return (
    <div style={{ padding: 20 }}>
      <h1>⚙️ Gerenciar Admins</h1>

      <h2>Adicionar novo</h2>
      <input
        placeholder="UID"
        value={form.uid}
        onChange={e => setForm({ ...form, uid: e.target.value })}
      />
      <input
        placeholder="Email"
        value={form.email}
        onChange={e => setForm({ ...form, email: e.target.value })}
      />

      <div>
        <label>
          <input type="checkbox" checked={form.roles.isAdminPED || false} onChange={() => toggleRole("isAdminPED")} style={{ cursor: "pointer" }}/>
          isAdminPED
        </label>
        <label>
          <input type="checkbox" checked={form.roles.isAdminSystem || false} onChange={() => toggleRole("isAdminSystem")} style={{ cursor: "pointer" }}/>
          isAdminSystem
        </label>
        <label>
          <input type="checkbox" checked={form.roles.isAdmin2 || false} onChange={() => toggleRole("isAdmin2")} style={{ cursor: "pointer" }}/>
          isAdmin2
        </label>
        <label>
          <input type="checkbox" checked={form.roles.isAdminCAP || false} onChange={() => toggleRole("isAdminCAP")} style={{ cursor: "pointer" }} />
          isAdminCAP
        </label>
      </div>

      <button onClick={addAdmin}>Adicionar Admin</button>

      <h2>Admins atuais</h2>
      <ul>
        {admins.map(a => (
          <li key={a.id}>
            {a.email} — {Object.keys(a).filter(k => k.startsWith("isAdmin") && a[k]).join(", ")}
            <button onClick={() => removeAdmin(a.id)}>Remover</button>
          </li>
        ))}
      </ul>
    </div>
  );
}
