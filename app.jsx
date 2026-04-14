import { useState, useEffect } from "react";

// ─── Persistência localStorage ───────────────────────────────────────────────
function usePersisted(key, initial) {
  const [value, setValue] = useState(() => {
    try {
      const saved = localStorage.getItem(key);
      return saved ? JSON.parse(saved) : initial;
    } catch { return initial; }
  });
  useEffect(() => {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch {}
  }, [key, value]);
  return [value, setValue];
}

// ─── Dados iniciais de exemplo ────────────────────────────────────────────────
const initialClients = [
  { id: 1, name: "João Silva",     phone: "(11) 99999-0001", value: 350, dueDay: 10, status: "pago",     equipmentIds: [1] },
  { id: 2, name: "Maria Oliveira", phone: "(11) 99999-0002", value: 480, dueDay: 14, status: "atrasado", equipmentIds: [2] },
  { id: 3, name: "Carlos Souza",   phone: "(11) 99999-0003", value: 290, dueDay: 15, status: "pendente", equipmentIds: [3] },
  { id: 4, name: "Ana Lima",       phone: "(11) 99999-0004", value: 520, dueDay: 18, status: "pago",     equipmentIds: [4] },
  { id: 5, name: "Pedro Alves",    phone: "(11) 99999-0005", value: 410, dueDay: 20, status: "pendente", equipmentIds: [] },
];
const initialEquipments = [
  { id: 1, name: "Bateria 100Ah",  type: "bateria",  status: "alugado",    clientId: 1 },
  { id: 2, name: "Inversor 1500W", type: "inversor", status: "alugado",    clientId: 2 },
  { id: 3, name: "Bateria 200Ah",  type: "bateria",  status: "alugado",    clientId: 3 },
  { id: 4, name: "Inversor 3000W", type: "inversor", status: "alugado",    clientId: 4 },
  { id: 5, name: "Bateria 150Ah",  type: "bateria",  status: "disponivel", clientId: null },
  { id: 6, name: "Inversor 2000W", type: "inversor", status: "disponivel", clientId: null },
];
const initialPayments = [
  { id: 1, clientId: 1, value: 350, status: "pago",     date: "2025-04-05" },
  { id: 2, clientId: 2, value: 480, status: "atrasado", date: "2025-03-14" },
  { id: 3, clientId: 3, value: 290, status: "pendente", date: null },
  { id: 4, clientId: 4, value: 520, status: "pago",     date: "2025-04-02" },
  { id: 5, clientId: 5, value: 410, status: "pendente", date: null },
];
const DEFAULT_USERS = [{ id: 1, name: "Admin", user: "admin", pass: "admin123" }];

// ─── Helpers ──────────────────────────────────────────────────────────────────
const today = new Date();
function getDueStatus(dueDay) {
  const thisMonth = new Date(today.getFullYear(), today.getMonth(), dueDay);
  const diff = Math.ceil((thisMonth - today) / (1000 * 60 * 60 * 24));
  if (diff < 0) return "atrasado";
  if (diff <= 2) return "vencendo";
  return "ok";
}

// ─── Componentes base ─────────────────────────────────────────────────────────
function Badge({ status }) {
  const map = {
    pago:       { bg: "#E9F7EF", color: "#1A7F4B", label: "Pago" },
    pendente:   { bg: "#FFF8E6", color: "#A07000", label: "Pendente" },
    atrasado:   { bg: "#FDECEA", color: "#C0392B", label: "Atrasado" },
    disponivel: { bg: "#EAF3FF", color: "#1A5FA8", label: "Disponível" },
    alugado:    { bg: "#F0EBF8", color: "#6B3FA0", label: "Alugado" },
  };
  const s = map[status] || { bg: "#F5F5F7", color: "#666", label: status };
  return <span style={{ background: s.bg, color: s.color, fontSize: 12, fontWeight: 500, padding: "3px 10px", borderRadius: 20, display: "inline-block" }}>{s.label}</span>;
}

function Modal({ title, onClose, children }) {
  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.18)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000 }} onClick={onClose}>
      <div style={{ background: "#fff", borderRadius: 16, padding: "32px", width: "100%", maxWidth: 480, boxShadow: "0 8px 40px rgba(0,0,0,0.12)" }} onClick={e => e.stopPropagation()}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
          <h2 style={{ margin: 0, fontSize: 18, fontWeight: 600, color: "#1d1d1f" }}>{title}</h2>
          <button onClick={onClose} style={{ background: "none", border: "none", fontSize: 20, cursor: "pointer", color: "#86868b" }}>x</button>
        </div>
        {children}
      </div>
    </div>
  );
}

const fs = { width: "100%", padding: "11px 14px", border: "1px solid #E5E5EA", borderRadius: 10, fontSize: 15, outline: "none", background: "#F5F5F7", boxSizing: "border-box" };

function Field({ label, children }) {
  return (
    <div style={{ marginBottom: 14 }}>
      {label && <label style={{ display: "block", fontSize: 13, fontWeight: 500, color: "#6e6e73", marginBottom: 6 }}>{label}</label>}
      {children}
    </div>
  );
}
function FInput({ label, style: s, ...p }) { return <Field label={label}><input {...p} style={{ ...fs, ...s }} /></Field>; }
function FSelect({ label, children, ...p }) { return <Field label={label}><select {...p} style={fs}>{children}</select></Field>; }

function Btn({ children, variant = "primary", style: s, ...p }) {
  const v = {
    primary:   { background: "#1d1d1f", color: "#fff",    border: "none" },
    secondary: { background: "#F5F5F7", color: "#1d1d1f", border: "1px solid #E5E5EA" },
    danger:    { background: "#FDECEA", color: "#C0392B", border: "1px solid #F5C6C6" },
    green:     { background: "#25D366", color: "#fff",    border: "none" },
  };
  return <button {...p} style={{ ...v[variant], padding: "9px 20px", borderRadius: 10, fontSize: 14, fontWeight: 500, cursor: "pointer", ...s }}>{children}</button>;
}

function StatCard({ label, value, sub, accent }) {
  return (
    <div style={{ background: "#fff", border: "1px solid #E5E5EA", borderRadius: 14, padding: "20px 22px", flex: 1, minWidth: 150 }}>
      <p style={{ margin: "0 0 6px", fontSize: 13, color: "#86868b", fontWeight: 500 }}>{label}</p>
      <p style={{ margin: 0, fontSize: 26, fontWeight: 600, color: accent || "#1d1d1f" }}>{value}</p>
      {sub && <p style={{ margin: "4px 0 0", fontSize: 12, color: "#86868b" }}>{sub}</p>}
    </div>
  );
}

function MiniBarChart({ data }) {
  const max = Math.max(...data.map(d => d.v), 1);
  return (
    <div style={{ display: "flex", alignItems: "flex-end", gap: 8, height: 80, padding: "0 4px" }}>
      {data.map((d, i) => (
        <div key={i} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
          <div style={{ width: "100%", background: "#1d1d1f", borderRadius: "4px 4px 0 0", height: `${Math.max((d.v / max) * 70, 4)}px`, opacity: i === data.length - 1 ? 1 : 0.25 }} />
          <span style={{ fontSize: 10, color: "#86868b" }}>{d.l}</span>
        </div>
      ))}
    </div>
  );
}

function DonutChart({ paid, pending }) {
  const total = paid + pending || 1;
  const pct = (paid / total) * 100;
  const r = 36, cx = 44, cy = 44, sw = 10;
  const circ = 2 * Math.PI * r;
  const dash = (pct / 100) * circ;
  return (
    <svg width={88} height={88}>
      <circle cx={cx} cy={cy} r={r} fill="none" stroke="#F5F5F7" strokeWidth={sw} />
      <circle cx={cx} cy={cy} r={r} fill="none" stroke="#1d1d1f" strokeWidth={sw}
        strokeDasharray={`${dash} ${circ - dash}`} strokeDashoffset={circ / 4} strokeLinecap="round" />
      <text x={cx} y={cy + 5} textAnchor="middle" fontSize={13} fontWeight={600} fill="#1d1d1f">{Math.round(pct)}%</text>
    </svg>
  );
}

// ─── TELA DE LOGIN ────────────────────────────────────────────────────────────
function LoginScreen({ onLogin }) {
  const [users, setUsers] = usePersisted("pr_users", DEFAULT_USERS);
  const [tab, setTab] = useState("login");
  const [form, setForm] = useState({ user: "", pass: "" });
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState("");
  const [reg, setReg] = useState({ name: "", user: "", pass: "", pass2: "", key: "" });
  const [regErr, setRegErr] = useState("");
  const [regOk, setRegOk] = useState(false);

  function handleLogin(e) {
    e.preventDefault();
    const found = users.find(u => u.user === form.user.trim() && u.pass === form.pass);
    if (found) { setError(""); onLogin(found); }
    else setError("Usuário ou senha incorretos.");
  }

  function handleRegister(e) {
    e.preventDefault();
    if (!reg.name || !reg.user || !reg.pass) return setRegErr("Preencha todos os campos.");
    if (reg.pass !== reg.pass2) return setRegErr("As senhas não coincidem.");
    if (reg.key !== "power2025") return setRegErr("Chave de administrador incorreta.");
    if (users.find(u => u.user === reg.user.trim())) return setRegErr("Este usuário já existe.");
    setUsers(us => [...us, { id: Date.now(), name: reg.name, user: reg.user.trim(), pass: reg.pass }]);
    setRegOk(true);
    setTimeout(() => {
      setTab("login");
      setForm({ user: reg.user.trim(), pass: "" });
      setRegOk(false);
      setReg({ name: "", user: "", pass: "", pass2: "", key: "" });
    }, 1500);
  }

  return (
    <div style={{ minHeight: "100vh", background: "#F5F5F7", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "-apple-system, BlinkMacSystemFont, 'SF Pro Display', 'Segoe UI', sans-serif", padding: 16 }}>
      <div style={{ background: "#fff", borderRadius: 20, padding: "40px 36px", width: "100%", maxWidth: 380, border: "1px solid #E5E5EA" }}>

        <div style={{ textAlign: "center", marginBottom: 32 }}>
          <div style={{ width: 60, height: 60, background: "#1d1d1f", borderRadius: 16, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 28, margin: "0 auto 14px" }}>⚡</div>
          <h1 style={{ margin: 0, fontSize: 22, fontWeight: 700, color: "#1d1d1f" }}>PowerRent</h1>
          <p style={{ margin: "4px 0 0", fontSize: 13, color: "#86868b" }}>Gestão de Locação de Energia</p>
        </div>

        <div style={{ display: "flex", background: "#F5F5F7", borderRadius: 10, padding: 3, marginBottom: 26 }}>
          {[["login", "Entrar"], ["cadastro", "Novo usuário"]].map(([t, l]) => (
            <button key={t} onClick={() => { setTab(t); setError(""); setRegErr(""); }} style={{
              flex: 1, padding: "8px", border: "none", borderRadius: 8, cursor: "pointer", fontSize: 13, fontWeight: 500,
              background: tab === t ? "#fff" : "transparent", color: tab === t ? "#1d1d1f" : "#86868b",
              boxShadow: tab === t ? "0 1px 4px rgba(0,0,0,0.08)" : "none"
            }}>{l}</button>
          ))}
        </div>

        {tab === "login" && (
          <form onSubmit={handleLogin}>
            <Field label="Usuário">
              <input value={form.user} onChange={e => setForm(f => ({ ...f, user: e.target.value }))} placeholder="seu_usuario" autoFocus style={fs} />
            </Field>
            <Field label="Senha">
              <div style={{ position: "relative" }}>
                <input type={showPass ? "text" : "password"} value={form.pass} onChange={e => setForm(f => ({ ...f, pass: e.target.value }))} placeholder="••••••••"
                  style={{ ...fs, paddingRight: 44 }} />
                <button type="button" onClick={() => setShowPass(s => !s)}
                  style={{ position: "absolute", right: 12, top: "50%", transform: "translateY(-50%)", background: "none", border: "none", cursor: "pointer", fontSize: 15, color: "#86868b" }}>
                  {showPass ? "🙈" : "👁️"}
                </button>
              </div>
            </Field>
            {error && (
              <div style={{ background: "#FFF5F5", border: "1px solid #FECACA", borderRadius: 8, padding: "10px 14px", marginBottom: 14 }}>
                <p style={{ margin: 0, fontSize: 13, color: "#C0392B" }}>⚠️ {error}</p>
              </div>
            )}
            <button type="submit" style={{ width: "100%", padding: "13px", background: "#1d1d1f", color: "#fff", border: "none", borderRadius: 12, fontSize: 15, fontWeight: 600, cursor: "pointer", marginTop: 4 }}>
              Entrar
            </button>
            <div style={{ marginTop: 18, padding: "12px 14px", background: "#F5F5F7", borderRadius: 10 }}>
              <p style={{ margin: 0, fontSize: 12, color: "#86868b", textAlign: "center" }}>
                Acesso padrão: <b style={{ color: "#1d1d1f" }}>admin</b> / <b style={{ color: "#1d1d1f" }}>admin123</b>
              </p>
            </div>
          </form>
        )}

        {tab === "cadastro" && (
          <form onSubmit={handleRegister}>
            {regOk ? (
              <div style={{ textAlign: "center", padding: "20px 0" }}>
                <p style={{ fontSize: 36, margin: "0 0 8px" }}>✅</p>
                <p style={{ color: "#1A7F4B", fontWeight: 600, margin: 0 }}>Conta criada! Redirecionando...</p>
              </div>
            ) : (
              <>
                <FInput label="Nome completo" value={reg.name} onChange={e => setReg(r => ({ ...r, name: e.target.value }))} placeholder="Ex: João Silva" />
                <FInput label="Usuário" value={reg.user} onChange={e => setReg(r => ({ ...r, user: e.target.value }))} placeholder="joao_silva" />
                <FInput label="Senha" type="password" value={reg.pass} onChange={e => setReg(r => ({ ...r, pass: e.target.value }))} placeholder="Mínimo 6 caracteres" />
                <FInput label="Confirmar senha" type="password" value={reg.pass2} onChange={e => setReg(r => ({ ...r, pass2: e.target.value }))} placeholder="Repita a senha" />
                <Field label="Chave de administrador">
                  <input type="password" value={reg.key} onChange={e => setReg(r => ({ ...r, key: e.target.value }))} placeholder="Solicite ao administrador" style={fs} />
                  <p style={{ margin: "4px 0 0", fontSize: 11, color: "#86868b" }}>Chave padrão: <b>power2025</b></p>
                </Field>
                {regErr && (
                  <div style={{ background: "#FFF5F5", border: "1px solid #FECACA", borderRadius: 8, padding: "10px 14px", marginBottom: 14 }}>
                    <p style={{ margin: 0, fontSize: 13, color: "#C0392B" }}>⚠️ {regErr}</p>
                  </div>
                )}
                <button type="submit" style={{ width: "100%", padding: "13px", background: "#1d1d1f", color: "#fff", border: "none", borderRadius: 12, fontSize: 15, fontWeight: 600, cursor: "pointer" }}>
                  Criar conta
                </button>
              </>
            )}
          </form>
        )}
      </div>
    </div>
  );
}

// ─── APP PRINCIPAL ────────────────────────────────────────────────────────────
export default function App() {
  const [session,    setSession]    = usePersisted("pr_session",    null);
  const [clients,    setClients]    = usePersisted("pr_clients",    initialClients);
  const [equipments, setEquipments] = usePersisted("pr_equipments", initialEquipments);
  const [payments,   setPayments]   = usePersisted("pr_payments",   initialPayments);
  const [wLog,       setWLog]       = usePersisted("pr_wlog",       []);
  const [page,    setPage]    = useState("dashboard");
  const [modal,   setModal]   = useState(null);
  const [editData,setEditData]= useState({});
  const [menuOpen,setMenuOpen]= useState(false);

  if (!session) return <LoginScreen onLogin={u => setSession(u)} />;

  const totalReceived    = payments.filter(p => p.status === "pago").reduce((a, b) => a + b.value, 0);
  const totalPending     = payments.filter(p => p.status !== "pago").reduce((a, b) => a + b.value, 0);
  const rentedEquipments = equipments.filter(e => e.status === "alugado").length;
  const revenueData      = ["Jan","Fev","Mar","Abr","Mai","Jun"].map((l, i) => ({ l, v: [800,1200,950,1100,1400,totalReceived][i] }));
  const alerts           = clients
    .filter(c => { const s = getDueStatus(c.dueDay); return s === "atrasado" || s === "vencendo"; })
    .map(c => ({ ...c, dueStatus: getDueStatus(c.dueDay) }));

  function saveClient() {
    if (!editData.name || !editData.phone || !editData.value || !editData.dueDay) return;
    if (editData.id) {
      setClients(cs => cs.map(c => c.id === editData.id ? { ...c, ...editData, value: +editData.value, dueDay: +editData.dueDay } : c));
    } else {
      const id = Date.now();
      setClients(cs => [...cs, { ...editData, id, value: +editData.value, dueDay: +editData.dueDay, status: "pendente", equipmentIds: [] }]);
      setPayments(ps => [...ps, { id, clientId: id, value: +editData.value, status: "pendente", date: null }]);
    }
    setModal(null);
  }
  function deleteClient(id) {
    if (!window.confirm("Excluir este cliente?")) return;
    setClients(cs => cs.filter(c => c.id !== id));
    setPayments(ps => ps.filter(p => p.clientId !== id));
    setEquipments(es => es.map(e => e.clientId === id ? { ...e, status: "disponivel", clientId: null } : e));
  }
  function saveEquipment() {
    if (!editData.name || !editData.type) return;
    if (editData.id) {
      setEquipments(es => es.map(e => e.id === editData.id ? { ...e, ...editData } : e));
    } else {
      setEquipments(es => [...es, { ...editData, id: Date.now(), status: "disponivel", clientId: null }]);
    }
    setModal(null);
  }
  function linkEquipment() {
    if (!editData.equipmentId || !editData.clientId) return;
    const eid = +editData.equipmentId, cid = +editData.clientId;
    setEquipments(es => es.map(e => e.id === eid ? { ...e, status: "alugado", clientId: cid } : e));
    setClients(cs => cs.map(c => c.id === cid ? { ...c, equipmentIds: [...(c.equipmentIds || []), eid] } : c));
    setModal(null);
  }
  function markPaid(clientId) {
    setPayments(ps => ps.map(p => p.clientId === clientId ? { ...p, status: "pago", date: today.toISOString().split("T")[0] } : p));
    setClients(cs => cs.map(c => c.id === clientId ? { ...c, status: "pago" } : c));
  }
  function sendWhatsapp(client) {
    const msg = `Olá ${client.name.split(" ")[0]}, seu pagamento de R$${client.value} vence dia ${client.dueDay}. Evite atrasos!`;
    setWLog(l => [{ id: Date.now(), client: client.name, msg, time: new Date().toLocaleTimeString("pt-BR") }, ...l]);
    alert(`Mensagem simulada para ${client.name}:\n\n"${msg}"`);
  }
  function exportData() {
    const blob = new Blob([JSON.stringify({ clients, equipments, payments }, null, 2)], { type: "application/json" });
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob);
    a.download = `powerrent-backup-${new Date().toISOString().split("T")[0]}.json`; a.click();
  }
  function importData(e) {
    const file = e.target.files[0]; if (!file) return;
    const reader = new FileReader();
    reader.onload = ev => {
      try {
        const d = JSON.parse(ev.target.result);
        if (d.clients) setClients(d.clients);
        if (d.equipments) setEquipments(d.equipments);
        if (d.payments) setPayments(d.payments);
        alert("Dados importados com sucesso!");
      } catch { alert("Arquivo inválido."); }
    };
    reader.readAsText(file); e.target.value = "";
  }
  function clearAll() {
    if (!window.confirm("Apagar TODOS os dados? Não pode ser desfeito.")) return;
    setClients([]); setEquipments([]); setPayments([]); setWLog([]);
  }

  const navItems = [
    { id: "dashboard",    icon: "▦", label: "Dashboard" },
    { id: "clientes",     icon: "◉", label: "Clientes" },
    { id: "equipamentos", icon: "◈", label: "Equipamentos" },
    { id: "financeiro",   icon: "◎", label: "Financeiro" },
    { id: "alertas",      icon: "◬", label: "Alertas", badge: alerts.length },
  ];

  const SidebarContent = ({ onNav }) => (
    <>
      <div style={{ padding: "0 24px 28px" }}>
        <p style={{ margin: 0, fontSize: 17, fontWeight: 700, color: "#1d1d1f", letterSpacing: -0.5 }}>⚡ PowerRent</p>
        <p style={{ margin: 0, fontSize: 11, color: "#86868b", marginTop: 2 }}>Gestão de Locação</p>
      </div>

      {navItems.map(n => (
        <button key={n.id} onClick={() => { setPage(n.id); onNav && onNav(); }} style={{
          display: "flex", alignItems: "center", gap: 10, padding: "11px 24px", border: "none", cursor: "pointer",
          fontSize: 14, fontWeight: page === n.id ? 600 : 400,
          background: page === n.id ? "#F5F5F7" : "transparent",
          color: page === n.id ? "#1d1d1f" : "#6e6e73", borderRadius: 0, textAlign: "left", width: "100%"
        }}>
          <span style={{ fontSize: 15 }}>{n.icon}</span>
          {n.label}
          {n.badge > 0 && <span style={{ marginLeft: "auto", background: "#FF3B30", color: "#fff", borderRadius: 20, fontSize: 11, fontWeight: 600, padding: "2px 7px" }}>{n.badge}</span>}
        </button>
      ))}

      <div style={{ margin: "16px 24px 0", padding: "12px 14px", background: "#F5F5F7", borderRadius: 12 }}>
        <p style={{ margin: 0, fontSize: 12, color: "#86868b" }}>Conectado como</p>
        <p style={{ margin: "2px 0 10px", fontSize: 14, fontWeight: 600, color: "#1d1d1f" }}>{session.name}</p>
        <button onClick={() => setSession(null)} style={{ width: "100%", padding: "7px", background: "#fff", border: "1px solid #E5E5EA", borderRadius: 8, fontSize: 12, cursor: "pointer", color: "#C0392B", fontWeight: 500 }}>
          Sair da conta
        </button>
      </div>

      <div style={{ marginTop: "auto", padding: "20px 24px", borderTop: "1px solid #F5F5F7" }}>
        <p style={{ margin: "0 0 10px", fontSize: 11, color: "#86868b", fontWeight: 500, textTransform: "uppercase", letterSpacing: 0.5 }}>Dados</p>
        <button onClick={exportData} style={{ width: "100%", padding: "8px", background: "#F5F5F7", border: "1px solid #E5E5EA", borderRadius: 8, fontSize: 12, cursor: "pointer", marginBottom: 6, color: "#1d1d1f" }}>⬇ Exportar backup</button>
        <label style={{ display: "block", width: "100%", padding: "8px", background: "#F5F5F7", border: "1px solid #E5E5EA", borderRadius: 8, fontSize: 12, cursor: "pointer", marginBottom: 6, color: "#1d1d1f", textAlign: "center", boxSizing: "border-box" }}>
          ⬆ Importar backup
          <input type="file" accept=".json" onChange={importData} style={{ display: "none" }} />
        </label>
        <button onClick={clearAll} style={{ width: "100%", padding: "8px", background: "#FFF5F5", border: "1px solid #FECACA", borderRadius: 8, fontSize: 12, cursor: "pointer", color: "#C0392B" }}>✕ Limpar dados</button>
      </div>
    </>
  );

  return (
    <div style={{ fontFamily: "-apple-system, BlinkMacSystemFont, 'SF Pro Display', 'Segoe UI', sans-serif", background: "#F5F5F7", minHeight: "100vh", display: "flex" }}>

      <div className="sidebar-desktop" style={{ width: 220, background: "#fff", borderRight: "1px solid #E5E5EA", display: "flex", flexDirection: "column", padding: "24px 0", minHeight: "100vh", flexShrink: 0 }}>
        <SidebarContent />
      </div>

      <div className="mobile-topbar" style={{ position: "fixed", top: 0, left: 0, right: 0, background: "#fff", borderBottom: "1px solid #E5E5EA", display: "flex", alignItems: "center", justifyContent: "space-between", padding: "14px 20px", zIndex: 500 }}>
        <p style={{ margin: 0, fontSize: 16, fontWeight: 700, color: "#1d1d1f" }}>⚡ PowerRent</p>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <span style={{ fontSize: 13, color: "#86868b" }}>{session.name}</span>
          <button onClick={() => setMenuOpen(m => !m)} style={{ background: "none", border: "none", fontSize: 20, cursor: "pointer" }}>☰</button>
        </div>
      </div>

      {menuOpen && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.3)", zIndex: 600 }} onClick={() => setMenuOpen(false)}>
          <div style={{ background: "#fff", width: 240, height: "100%", padding: "24px 0", display: "flex", flexDirection: "column" }} onClick={e => e.stopPropagation()}>
            <SidebarContent onNav={() => setMenuOpen(false)} />
          </div>
        </div>
      )}

      <main style={{ flex: 1, padding: "32px", maxWidth: "100%", overflow: "auto" }}>
        <style>{`
          @media (max-width: 700px) {
            .sidebar-desktop { display: none !important; }
            .mobile-topbar { display: flex !important; }
            main { padding-top: 72px !important; padding-left: 16px !important; padding-right: 16px !important; }
          }
          @media (min-width: 701px) { .mobile-topbar { display: none !important; } }
        `}</style>

        {page === "dashboard" && (
          <div>
            <h1 style={{ fontSize: 22, fontWeight: 700, color: "#1d1d1f", marginBottom: 4 }}>Dashboard</h1>
            <p style={{ color: "#86868b", marginBottom: 28, marginTop: 0, fontSize: 14 }}>Bem-vindo, {session.name} 👋</p>
            <div style={{ display: "flex", gap: 14, flexWrap: "wrap", marginBottom: 28 }}>
              <StatCard label="Total em caixa"  value={`R$ ${totalReceived.toLocaleString("pt-BR")}`} accent="#1A7F4B" sub="Pagamentos recebidos" />
              <StatCard label="Total pendente"  value={`R$ ${totalPending.toLocaleString("pt-BR")}`}  accent="#A07000" sub="Aguardando recebimento" />
              <StatCard label="Clientes ativos" value={clients.length} sub={`${alerts.length} com alertas`} />
              <StatCard label="Equip. alugados" value={rentedEquipments} sub={`de ${equipments.length} total`} />
            </div>
            <div style={{ display: "flex", gap: 16, flexWrap: "wrap" }}>
              <div style={{ background: "#fff", border: "1px solid #E5E5EA", borderRadius: 14, padding: "22px", flex: 2, minWidth: 240 }}>
                <p style={{ margin: "0 0 16px", fontWeight: 600, fontSize: 15, color: "#1d1d1f" }}>Receita mensal</p>
                <MiniBarChart data={revenueData} />
              </div>
              <div style={{ background: "#fff", border: "1px solid #E5E5EA", borderRadius: 14, padding: "22px", flex: 1, minWidth: 200 }}>
                <p style={{ margin: "0 0 16px", fontWeight: 600, fontSize: 15, color: "#1d1d1f" }}>Pagamentos</p>
                <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                  <DonutChart paid={totalReceived} pending={totalPending} />
                  <div>
                    <p style={{ margin: "0 0 8px", fontSize: 13 }}><span style={{ display: "inline-block", width: 10, height: 10, borderRadius: 2, background: "#1d1d1f", marginRight: 6 }} />Pago: <b>R$ {totalReceived.toLocaleString("pt-BR")}</b></p>
                    <p style={{ margin: 0, fontSize: 13 }}><span style={{ display: "inline-block", width: 10, height: 10, borderRadius: 2, background: "#E5E5EA", marginRight: 6 }} />Pendente: <b>R$ {totalPending.toLocaleString("pt-BR")}</b></p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {page === "clientes" && (
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
              <div>
                <h1 style={{ fontSize: 22, fontWeight: 700, color: "#1d1d1f", margin: 0 }}>Clientes</h1>
                <p style={{ color: "#86868b", margin: "4px 0 0", fontSize: 14 }}>{clients.length} cadastrados</p>
              </div>
              <Btn onClick={() => { setEditData({}); setModal("client"); }}>+ Novo Cliente</Btn>
            </div>
            <div style={{ background: "#fff", border: "1px solid #E5E5EA", borderRadius: 14, overflow: "hidden" }}>
              {clients.length === 0 && <p style={{ padding: 32, textAlign: "center", color: "#86868b", margin: 0 }}>Nenhum cliente cadastrado.</p>}
              {clients.map((c, i) => (
                <div key={c.id} style={{ display: "flex", alignItems: "center", padding: "16px 20px", borderBottom: i < clients.length - 1 ? "1px solid #F5F5F7" : "none", gap: 12, flexWrap: "wrap" }}>
                  <div style={{ width: 38, height: 38, borderRadius: "50%", background: "#F5F5F7", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14, fontWeight: 600, color: "#1d1d1f", flexShrink: 0 }}>
                    {c.name.charAt(0)}
                  </div>
                  <div style={{ flex: 1, minWidth: 120 }}>
                    <p style={{ margin: 0, fontWeight: 600, fontSize: 14, color: "#1d1d1f" }}>{c.name}</p>
                    <p style={{ margin: "2px 0 0", fontSize: 12, color: "#86868b" }}>{c.phone}</p>
                  </div>
                  <div style={{ textAlign: "right", minWidth: 80 }}>
                    <p style={{ margin: 0, fontWeight: 600, fontSize: 14, color: "#1d1d1f" }}>R$ {c.value}</p>
                    <p style={{ margin: "2px 0 0", fontSize: 12, color: "#86868b" }}>Vence dia {c.dueDay}</p>
                  </div>
                  <Badge status={c.status} />
                  <div style={{ display: "flex", gap: 8 }}>
                    <Btn variant="secondary" style={{ padding: "6px 12px", fontSize: 12 }} onClick={() => { setEditData({ ...c }); setModal("client"); }}>Editar</Btn>
                    <Btn variant="danger"    style={{ padding: "6px 12px", fontSize: 12 }} onClick={() => deleteClient(c.id)}>Excluir</Btn>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {page === "equipamentos" && (
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
              <div>
                <h1 style={{ fontSize: 22, fontWeight: 700, color: "#1d1d1f", margin: 0 }}>Equipamentos</h1>
                <p style={{ color: "#86868b", margin: "4px 0 0", fontSize: 14 }}>{equipments.length} cadastrados</p>
              </div>
              <div style={{ display: "flex", gap: 10 }}>
                <Btn variant="secondary" onClick={() => { setEditData({}); setModal("link"); }}>Vincular</Btn>
                <Btn onClick={() => { setEditData({}); setModal("equipment"); }}>+ Equipamento</Btn>
              </div>
            </div>
            <div style={{ background: "#fff", border: "1px solid #E5E5EA", borderRadius: 14, overflow: "hidden" }}>
              {equipments.length === 0 && <p style={{ padding: 32, textAlign: "center", color: "#86868b", margin: 0 }}>Nenhum equipamento cadastrado.</p>}
              {equipments.map((e, i) => {
                const lc = clients.find(c => c.id === e.clientId);
                return (
                  <div key={e.id} style={{ display: "flex", alignItems: "center", padding: "16px 20px", borderBottom: i < equipments.length - 1 ? "1px solid #F5F5F7" : "none", gap: 12, flexWrap: "wrap" }}>
                    <div style={{ width: 38, height: 38, borderRadius: 10, background: "#F5F5F7", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16, flexShrink: 0 }}>
                      {e.type === "bateria" ? "🔋" : "⚡"}
                    </div>
                    <div style={{ flex: 1, minWidth: 120 }}>
                      <p style={{ margin: 0, fontWeight: 600, fontSize: 14, color: "#1d1d1f" }}>{e.name}</p>
                      <p style={{ margin: "2px 0 0", fontSize: 12, color: "#86868b", textTransform: "capitalize" }}>{e.type}</p>
                    </div>
                    <div style={{ flex: 1, minWidth: 100 }}>
                      {lc ? <p style={{ margin: 0, fontSize: 13, color: "#1d1d1f" }}>{lc.name}</p> : <p style={{ margin: 0, fontSize: 13, color: "#86868b" }}>—</p>}
                    </div>
                    <Badge status={e.status} />
                    <Btn variant="secondary" style={{ padding: "6px 12px", fontSize: 12 }} onClick={() => { setEditData({ ...e }); setModal("equipment"); }}>Editar</Btn>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {page === "financeiro" && (
          <div>
            <h1 style={{ fontSize: 22, fontWeight: 700, color: "#1d1d1f", marginBottom: 6 }}>Financeiro</h1>
            <p style={{ color: "#86868b", marginBottom: 24, marginTop: 0, fontSize: 14 }}>Controle de cobranças</p>
            <div style={{ display: "flex", gap: 14, flexWrap: "wrap", marginBottom: 28 }}>
              <StatCard label="Total recebido" value={`R$ ${totalReceived.toLocaleString("pt-BR")}`} accent="#1A7F4B" />
              <StatCard label="Total pendente" value={`R$ ${totalPending.toLocaleString("pt-BR")}`}  accent="#A07000" />
            </div>
            <div style={{ background: "#fff", border: "1px solid #E5E5EA", borderRadius: 14, overflow: "hidden" }}>
              {payments.length === 0 && <p style={{ padding: 32, textAlign: "center", color: "#86868b", margin: 0 }}>Nenhuma cobrança.</p>}
              {payments.map((p, i) => {
                const client = clients.find(c => c.id === p.clientId);
                return (
                  <div key={p.id} style={{ display: "flex", alignItems: "center", padding: "16px 20px", borderBottom: i < payments.length - 1 ? "1px solid #F5F5F7" : "none", gap: 12, flexWrap: "wrap" }}>
                    <div style={{ flex: 2, minWidth: 120 }}>
                      <p style={{ margin: 0, fontWeight: 600, fontSize: 14, color: "#1d1d1f" }}>{client?.name || "—"}</p>
                      <p style={{ margin: "2px 0 0", fontSize: 12, color: "#86868b" }}>{p.date ? `Pago em ${p.date}` : "Sem data"}</p>
                    </div>
                    <p style={{ margin: 0, fontWeight: 600, fontSize: 15, color: "#1d1d1f", minWidth: 80 }}>R$ {p.value}</p>
                    <Badge status={p.status} />
                    {p.status !== "pago" && (
                      <Btn variant="secondary" style={{ padding: "6px 12px", fontSize: 12 }} onClick={() => markPaid(p.clientId)}>Marcar pago</Btn>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {page === "alertas" && (
          <div>
            <h1 style={{ fontSize: 22, fontWeight: 700, color: "#1d1d1f", marginBottom: 6 }}>Alertas</h1>
            <p style={{ color: "#86868b", marginBottom: 24, marginTop: 0, fontSize: 14 }}>Vencimentos e atrasos</p>
            {alerts.length === 0 && (
              <div style={{ background: "#fff", border: "1px solid #E5E5EA", borderRadius: 14, padding: 32, textAlign: "center" }}>
                <p style={{ fontSize: 32, margin: "0 0 8px" }}>✅</p>
                <p style={{ color: "#86868b", margin: 0 }}>Nenhum alerta no momento</p>
              </div>
            )}
            {alerts.map(c => (
              <div key={c.id} style={{
                background: c.dueStatus === "atrasado" ? "#FFF5F5" : "#FFFBEA",
                border: `1px solid ${c.dueStatus === "atrasado" ? "#FECACA" : "#FDE68A"}`,
                borderRadius: 14, padding: "18px 22px", marginBottom: 12,
                display: "flex", alignItems: "center", gap: 16, flexWrap: "wrap"
              }}>
                <div style={{ fontSize: 22 }}>{c.dueStatus === "atrasado" ? "🔴" : "🟡"}</div>
                <div style={{ flex: 1 }}>
                  <p style={{ margin: 0, fontWeight: 600, fontSize: 15, color: "#1d1d1f" }}>{c.name}</p>
                  <p style={{ margin: "3px 0 0", fontSize: 13, color: "#86868b" }}>
                    {c.dueStatus === "atrasado" ? `Venceu dia ${c.dueDay} — ATRASADO` : `Vence dia ${c.dueDay} — Em breve`}
                    {" · "}R$ {c.value}
                  </p>
                </div>
                <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                  {c.status !== "pago" && <Btn variant="secondary" style={{ padding: "7px 14px", fontSize: 13 }} onClick={() => markPaid(c.id)}>Marcar pago</Btn>}
                  <Btn variant="green" style={{ padding: "7px 14px", fontSize: 13 }} onClick={() => sendWhatsapp(c)}>📲 WhatsApp</Btn>
                </div>
              </div>
            ))}
            {wLog.length > 0 && (
              <div style={{ marginTop: 28 }}>
                <p style={{ fontWeight: 600, fontSize: 14, color: "#1d1d1f", marginBottom: 12 }}>Log de mensagens enviadas</p>
                {wLog.map(l => (
                  <div key={l.id} style={{ background: "#F5F5F7", borderRadius: 10, padding: "12px 16px", marginBottom: 8 }}>
                    <p style={{ margin: "0 0 4px", fontSize: 13, fontWeight: 600, color: "#1d1d1f" }}>{l.client} · <span style={{ fontWeight: 400, color: "#86868b" }}>{l.time}</span></p>
                    <p style={{ margin: 0, fontSize: 13, color: "#6e6e73" }}>{l.msg}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </main>

      {modal === "client" && (
        <Modal title={editData.id ? "Editar Cliente" : "Novo Cliente"} onClose={() => setModal(null)}>
          <FInput label="Nome completo"      value={editData.name    || ""} onChange={e => setEditData(d => ({ ...d, name:   e.target.value }))} placeholder="Ex: João Silva" />
          <FInput label="Telefone / WhatsApp" value={editData.phone   || ""} onChange={e => setEditData(d => ({ ...d, phone:  e.target.value }))} placeholder="(11) 99999-0000" />
          <FInput label="Valor mensal (R$)"  type="number" value={editData.value  || ""} onChange={e => setEditData(d => ({ ...d, value:  e.target.value }))} placeholder="350" />
          <FInput label="Dia de vencimento"  type="number" min={1} max={31} value={editData.dueDay || ""} onChange={e => setEditData(d => ({ ...d, dueDay: e.target.value }))} placeholder="10" />
          {editData.id && (
            <FSelect label="Status" value={editData.status || "pendente"} onChange={e => setEditData(d => ({ ...d, status: e.target.value }))}>
              <option value="pago">Pago</option>
              <option value="pendente">Pendente</option>
              <option value="atrasado">Atrasado</option>
            </FSelect>
          )}
          <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", marginTop: 8 }}>
            <Btn variant="secondary" onClick={() => setModal(null)}>Cancelar</Btn>
            <Btn onClick={saveClient}>Salvar</Btn>
          </div>
        </Modal>
      )}

      {modal === "equipment" && (
        <Modal title={editData.id ? "Editar Equipamento" : "Novo Equipamento"} onClose={() => setModal(null)}>
          <FInput label="Nome do equipamento" value={editData.name || ""} onChange={e => setEditData(d => ({ ...d, name: e.target.value }))} placeholder="Ex: Bateria 100Ah" />
          <FSelect label="Tipo" value={editData.type || "bateria"} onChange={e => setEditData(d => ({ ...d, type: e.target.value }))}>
            <option value="bateria">Bateria</option>
            <option value="inversor">Inversor</option>
          </FSelect>
          <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", marginTop: 8 }}>
            <Btn variant="secondary" onClick={() => setModal(null)}>Cancelar</Btn>
            <Btn onClick={saveEquipment}>Salvar</Btn>
          </div>
        </Modal>
      )}

      {modal === "link" && (
        <Modal title="Vincular Equipamento a Cliente" onClose={() => setModal(null)}>
          <FSelect label="Equipamento disponível" value={editData.equipmentId || ""} onChange={e => setEditData(d => ({ ...d, equipmentId: e.target.value }))}>
            <option value="">Selecione...</option>
            {equipments.filter(e => e.status === "disponivel").map(e => (
              <option key={e.id} value={e.id}>{e.name} ({e.type})</option>
            ))}
          </FSelect>
          <FSelect label="Cliente" value={editData.clientId || ""} onChange={e => setEditData(d => ({ ...d, clientId: e.target.value }))}>
            <option value="">Selecione...</option>
            {clients.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
          </FSelect>
          <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", marginTop: 8 }}>
            <Btn variant="secondary" onClick={() => setModal(null)}>Cancelar</Btn>
            <Btn onClick={linkEquipment}>Vincular</Btn>
          </div>
        </Modal>
      )}
    </div>
  );
}
