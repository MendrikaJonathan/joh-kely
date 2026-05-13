import { useState, useEffect } from "react";
import { api } from "../api";
import { fmt } from "../context/AppContext";

const CARD = { background:"#0d0d14", border:"1px solid rgba(255,255,255,0.07)", borderRadius:"16px", padding:"22px" };

export default function AdminDashboard() {
  const [tab, setTab] = useState("overview");
  const [users, setUsers] = useState([]);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [payments, setPayments] = useState([]);
  const [stats, setStats] = useState({});
  const [payForm, setPayForm] = useState({ userId:"", amount:"100000", note:"Abonnement mensuel 100 000 Ar" });
  const [paying, setPaying] = useState(false);

  const load = () => {
    api.getUsers().then(setUsers);
    api.getProducts().then(setProducts);
    api.getOrders().then(setOrders);
    api.getPayments().then(setPayments);
    api.getStats().then(setStats);
  };
  useEffect(() => { load(); }, []);

  const toggleBan = async id => {
    const u = await api.toggleBan(id);
    setUsers(prev => prev.map(x => x.id === u.id ? u : x));
  };

  const handlePay = async () => {
    if (!payForm.userId) { return; }
    setPaying(true);
    try {
      await api.createPayment({ userId: parseInt(payForm.userId), amount: parseInt(payForm.amount)||100000, note: payForm.note });
      load();
      setPayForm({ userId:"", amount:"100000", note:"Abonnement mensuel 100 000 Ar" });
    } catch {}
    setPaying(false);
  };

  const revokePayment = async id => {
    await api.updatePaymentStatus(id, "annule");
    setPayments(prev => prev.map(p => p.id === id ? { ...p, status:"annule" } : p));
  };

  const RC = { admin:"#f59e0b", vendeur:"#a78bfa", client:"#38bdf8" };
  const TB = ({ id, label }) => (
    <button onClick={() => setTab(id)} style={{ padding:"9px 18px", borderRadius:"9px", border:"none", cursor:"pointer", background:tab===id?"rgba(108,99,255,0.18)":"transparent", color:tab===id?"#a78bfa":"#48485a", fontWeight:tab===id?700:400, fontSize:"13px", fontFamily:"'Outfit',sans-serif", transition:"all 0.2s" }}>{label}</button>
  );
  const Bdg = ({ label, color, bg, border }) => (
    <span style={{ fontSize:"10px", fontWeight:700, color, background:bg, border:"1px solid "+border, padding:"3px 9px", borderRadius:"20px" }}>{label}</span>
  );
  const TH = ({ c }) => (
    <th style={{ padding:"13px 18px", textAlign:"left", fontSize:"10px", fontWeight:700, color:"#48485a", textTransform:"uppercase", letterSpacing:"0.07em" }}>{c}</th>
  );
  const TD = ({ children, style={} }) => (
    <td style={{ padding:"13px 18px", fontSize:"13px", color:"#8888a8", ...style }}>{children}</td>
  );

  const vendeurs = users.filter(u => u.role === "vendeur");

  return (
    <div style={{ padding:"40px 48px", maxWidth:"1300px", margin:"0 auto" }}>
      <div style={{ marginBottom:"28px" }}>
        <h1 style={{ fontSize:"26px", fontWeight:900, letterSpacing:"-0.04em", color:"#f0f0f8" }}>Administration</h1>
        <p style={{ color:"#48485a", fontSize:"13px", marginTop:"4px" }}>TECH-INSIDE Madagascar — Panel de controle</p>
      </div>

      {/* Stats */}
      <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:"13px", marginBottom:"28px" }}>
        {[
          { label:"Utilisateurs", val:stats.totalUsers||0, color:"#6c63ff" },
          { label:"Produits", val:stats.totalProducts||0, color:"#38bdf8" },
          { label:"Commandes", val:stats.totalOrders||0, color:"#22c55e" },
          { label:"Revenu commandes", val:fmt(stats.totalRevenue||0), color:"#f59e0b" },
          { label:"Vendeurs", val:stats.totalVendeurs||0, color:"#a78bfa" },
          { label:"Essai expire (non paye)", val:stats.vendeursTrialOver||0, color:"#ef4444" },
          { label:"Abonnements actifs", val:stats.totalPayments||0, color:"#22c55e" },
          { label:"Revenu abonnements", val:fmt(stats.revenueAbonnements||0), color:"#f59e0b" },
        ].map(s => (
          <div key={s.label} style={{ background:"#0d0d14", border:"1px solid rgba(255,255,255,0.07)", borderRadius:"14px", padding:"18px", borderLeft:"3px solid "+s.color }}>
            <div style={{ fontSize:"20px", fontWeight:900, color:"#f0f0f8", letterSpacing:"-0.03em", marginBottom:"4px" }}>{s.val}</div>
            <div style={{ fontSize:"11px", color:"#48485a" }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div style={{ display:"flex", gap:"4px", background:"rgba(255,255,255,0.03)", borderRadius:"11px", padding:"4px", marginBottom:"24px", width:"fit-content", border:"1px solid rgba(255,255,255,0.06)", flexWrap:"wrap" }}>
        <TB id="overview" label="Vue d ensemble" />
        <TB id="vendeurs" label="Vendeurs & Abonnements" />
        <TB id="users" label="Utilisateurs" />
        <TB id="products" label="Produits" />
        <TB id="orders" label="Commandes" />
      </div>

      {/* OVERVIEW */}
      {tab === "overview" && (
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:"18px" }}>
          <div style={CARD}>
            <h3 style={{ fontWeight:700, fontSize:"15px", color:"#f0f0f8", marginBottom:"16px" }}>Derniers utilisateurs</h3>
            {users.slice(0,6).map(u => (
              <div key={u.id} style={{ display:"flex", alignItems:"center", gap:"10px", padding:"9px 0", borderBottom:"1px solid rgba(255,255,255,0.05)" }}>
                <div style={{ width:30, height:30, borderRadius:"50%", background:"linear-gradient(135deg,#6c63ff,#a78bfa)", display:"flex", alignItems:"center", justifyContent:"center", fontWeight:700, fontSize:"11px", color:"#fff", flexShrink:0 }}>{u.avatar}</div>
                <div style={{ flex:1 }}><p style={{ fontWeight:600, fontSize:"13px", color:"#f0f0f8" }}>{u.name}</p><p style={{ color:"#48485a", fontSize:"11px" }}>{u.email}</p></div>
                <Bdg label={u.role} color={RC[u.role]||"#8888a8"} bg="rgba(255,255,255,0.04)" border="rgba(255,255,255,0.08)" />
              </div>
            ))}
          </div>
          <div style={CARD}>
            <h3 style={{ fontWeight:700, fontSize:"15px", color:"#f0f0f8", marginBottom:"16px" }}>Dernieres commandes</h3>
            {orders.slice(0,6).map(o => (
              <div key={o.id} style={{ padding:"9px 0", borderBottom:"1px solid rgba(255,255,255,0.05)" }}>
                <div style={{ display:"flex", justifyContent:"space-between", marginBottom:"3px" }}>
                  <p style={{ fontWeight:600, fontSize:"12px", color:"#f0f0f8", fontFamily:"monospace" }}>{o.id}</p>
                  <span style={{ fontWeight:700, color:"#f0f0f8", fontSize:"13px" }}>{fmt(o.total)}</span>
                </div>
                {o.clientName && <p style={{ fontSize:"11px", color:"#48485a" }}>Client : {o.clientName} — {o.adresse?.ville||""}</p>}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* VENDEURS & ABONNEMENTS */}
      {tab === "vendeurs" && (
        <div style={{ display:"flex", flexDirection:"column", gap:"16px" }}>
          {/* Formulaire paiement admin */}
          <div style={{ ...CARD, border:"1px solid rgba(108,99,255,0.2)" }}>
            <h3 style={{ fontWeight:700, fontSize:"16px", color:"#f0f0f8", marginBottom:"6px" }}>Enregistrer un paiement vendeur</h3>
            <p style={{ color:"#48485a", fontSize:"13px", marginBottom:"18px" }}>Quand un vendeur regle son abonnement (100 000 Ar/mois), enregistrez-le ici pour activer son acces.</p>
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 2fr auto", gap:"12px", alignItems:"end" }}>
              <div>
                <p style={{ fontSize:"11px", color:"#8888a8", fontWeight:700, textTransform:"uppercase", letterSpacing:"0.07em", marginBottom:"7px" }}>Vendeur</p>
                <select style={{ width:"100%", background:"rgba(255,255,255,0.04)", border:"1px solid rgba(255,255,255,0.09)", borderRadius:"10px", padding:"12px 16px", color:"#f0f0f8", fontSize:"14px", outline:"none", cursor:"pointer" }}
                  value={payForm.userId} onChange={e => setPayForm(f => ({ ...f, userId:e.target.value }))}>
                  <option value="" style={{ background:"#0d0d14" }}>Choisir un vendeur...</option>
                  {vendeurs.map(v => <option key={v.id} value={v.id} style={{ background:"#0d0d14" }}>{v.name} — {v.shopName||v.email}</option>)}
                </select>
              </div>
              <div>
                <p style={{ fontSize:"11px", color:"#8888a8", fontWeight:700, textTransform:"uppercase", letterSpacing:"0.07em", marginBottom:"7px" }}>Montant (Ar)</p>
                <input style={{ width:"100%", background:"rgba(255,255,255,0.04)", border:"1px solid rgba(255,255,255,0.09)", borderRadius:"10px", padding:"12px 16px", color:"#f0f0f8", fontSize:"14px", outline:"none" }}
                  type="number" value={payForm.amount} onChange={e => setPayForm(f => ({ ...f, amount:e.target.value }))} />
              </div>
              <div>
                <p style={{ fontSize:"11px", color:"#8888a8", fontWeight:700, textTransform:"uppercase", letterSpacing:"0.07em", marginBottom:"7px" }}>Note</p>
                <input style={{ width:"100%", background:"rgba(255,255,255,0.04)", border:"1px solid rgba(255,255,255,0.09)", borderRadius:"10px", padding:"12px 16px", color:"#f0f0f8", fontSize:"14px", outline:"none" }}
                  value={payForm.note} onChange={e => setPayForm(f => ({ ...f, note:e.target.value }))} />
              </div>
              <button onClick={handlePay} disabled={paying || !payForm.userId}
                style={{ background:paying||!payForm.userId?"rgba(34,197,94,0.2)":"linear-gradient(135deg,#22c55e,#16a34a)", border:"none", color:"#fff", borderRadius:"10px", padding:"12px 20px", fontSize:"14px", fontWeight:700, cursor:paying||!payForm.userId?"not-allowed":"pointer", whiteSpace:"nowrap" }}>
                {paying?"Traitement...":"Valider le paiement"}
              </button>
            </div>
          </div>

          {/* Liste vendeurs */}
          {vendeurs.length === 0
            ? <div style={{ ...CARD, textAlign:"center", padding:"50px" }}><p style={{ color:"#48485a", fontSize:"14px" }}>Aucun vendeur inscrit</p></div>
            : vendeurs.map(u => {
                const vs = u.vendeurStatus;
                const userPays = payments.filter(p => p.userId === u.id);
                return (
                  <div key={u.id} style={{ ...CARD, border:"1px solid "+(vs?.trialOver && !vs?.paid ? "rgba(239,68,68,0.22)" : "rgba(255,255,255,0.07)") }}>
                    <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:"14px" }}>
                      <div style={{ display:"flex", gap:"12px", alignItems:"center" }}>
                        <div style={{ width:40, height:40, borderRadius:"50%", background:"linear-gradient(135deg,#6c63ff,#a78bfa)", display:"flex", alignItems:"center", justifyContent:"center", fontWeight:700, fontSize:"14px", color:"#fff" }}>{u.avatar}</div>
                        <div>
                          <p style={{ fontWeight:700, fontSize:"15px", color:"#f0f0f8" }}>{u.name}</p>
                          <p style={{ color:"#48485a", fontSize:"12px" }}>{u.shopName ? u.shopName+" — " : ""}{u.email}</p>
                          <p style={{ color:"#48485a", fontSize:"11px", marginTop:"1px" }}>{u.city} {u.phone ? "— "+u.phone : ""}</p>
                        </div>
                      </div>
                      <div style={{ display:"flex", gap:"8px", alignItems:"center", flexWrap:"wrap", justifyContent:"flex-end" }}>
                        {vs?.paid && <Bdg label="Abonne" color="#22c55e" bg="rgba(34,197,94,0.1)" border="rgba(34,197,94,0.25)" />}
                        {!vs?.trialOver && !vs?.paid && <Bdg label={"Essai — "+vs?.trialDaysLeft+"j"} color="#f59e0b" bg="rgba(245,158,11,0.1)" border="rgba(245,158,11,0.25)" />}
                        {vs?.trialOver && !vs?.paid && <Bdg label="Expire — paiement requis" color="#ef4444" bg="rgba(239,68,68,0.1)" border="rgba(239,68,68,0.25)" />}
                        {u.banned && <Bdg label="Banni" color="#ef4444" bg="rgba(239,68,68,0.1)" border="rgba(239,68,68,0.25)" />}
                        <button onClick={() => toggleBan(u.id)}
                          style={{ background:u.banned?"rgba(34,197,94,0.1)":"rgba(239,68,68,0.1)", border:u.banned?"1px solid rgba(34,197,94,0.22)":"1px solid rgba(239,68,68,0.22)", color:u.banned?"#22c55e":"#ef4444", borderRadius:"8px", padding:"6px 13px", fontSize:"12px", fontWeight:600, cursor:"pointer" }}>
                          {u.banned?"Debannir":"Bannir"}
                        </button>
                      </div>
                    </div>
                    {userPays.length > 0 && (
                      <div>
                        <p style={{ fontSize:"11px", fontWeight:700, color:"#48485a", textTransform:"uppercase", letterSpacing:"0.06em", marginBottom:"8px" }}>Historique paiements</p>
                        <div style={{ display:"flex", flexDirection:"column", gap:"6px" }}>
                          {userPays.map(pay => (
                            <div key={pay.id} style={{ display:"flex", justifyContent:"space-between", alignItems:"center", padding:"9px 14px", background:"rgba(255,255,255,0.03)", borderRadius:"9px", fontSize:"13px" }}>
                              <span style={{ color:"#8888a8" }}>{pay.note} — {pay.createdAt?.split("T")[0]}</span>
                              <div style={{ display:"flex", gap:"8px", alignItems:"center" }}>
                                <span style={{ fontWeight:700, color:"#f0f0f8" }}>{fmt(pay.amount)}</span>
                                <Bdg label={pay.status==="valide"?"Valide":"Annule"} color={pay.status==="valide"?"#22c55e":"#ef4444"} bg={pay.status==="valide"?"rgba(34,197,94,0.1)":"rgba(239,68,68,0.1)"} border={pay.status==="valide"?"rgba(34,197,94,0.25)":"rgba(239,68,68,0.25)"} />
                                {pay.status === "valide" && (
                                  <button onClick={() => revokePayment(pay.id)} style={{ background:"rgba(239,68,68,0.08)", border:"1px solid rgba(239,68,68,0.18)", color:"#ef4444", borderRadius:"7px", padding:"4px 10px", fontSize:"11px", cursor:"pointer" }}>Revoquer</button>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                    {userPays.length === 0 && (
                      <p style={{ fontSize:"12px", color:"#48485a", fontStyle:"italic" }}>Aucun paiement enregistre pour ce vendeur.</p>
                    )}
                  </div>
                );
              })
          }
        </div>
      )}

      {/* USERS */}
      {tab === "users" && (
        <div style={{ background:"#0d0d14", border:"1px solid rgba(255,255,255,0.07)", borderRadius:"16px", overflow:"hidden" }}>
          <table style={{ width:"100%", borderCollapse:"collapse" }}>
            <thead><tr style={{ background:"rgba(255,255,255,0.03)" }}>
              <TH c="Utilisateur" /><TH c="Email" /><TH c="Ville" /><TH c="Role" /><TH c="Statut" /><TH c="Action" />
            </tr></thead>
            <tbody>
              {users.map(u => (
                <tr key={u.id} style={{ borderTop:"1px solid rgba(255,255,255,0.05)" }}>
                  <TD>
                    <div style={{ display:"flex", alignItems:"center", gap:"10px" }}>
                      <div style={{ width:30, height:30, borderRadius:"50%", background:"linear-gradient(135deg,#6c63ff,#a78bfa)", display:"flex", alignItems:"center", justifyContent:"center", fontWeight:700, fontSize:"11px", color:"#fff" }}>{u.avatar}</div>
                      <span style={{ fontWeight:600, color:"#f0f0f8", fontSize:"13px" }}>{u.name}</span>
                    </div>
                  </TD>
                  <TD>{u.email}</TD>
                  <TD>{u.city||"—"}</TD>
                  <TD><Bdg label={u.role} color={RC[u.role]||"#8888a8"} bg="rgba(255,255,255,0.04)" border="rgba(255,255,255,0.09)" /></TD>
                  <TD><Bdg label={u.banned?"Banni":"Actif"} color={u.banned?"#ef4444":"#22c55e"} bg={u.banned?"rgba(239,68,68,0.1)":"rgba(34,197,94,0.1)"} border={u.banned?"rgba(239,68,68,0.25)":"rgba(34,197,94,0.25)"} /></TD>
                  <TD>
                    {u.role !== "admin" && (
                      <button onClick={() => toggleBan(u.id)} style={{ background:u.banned?"rgba(34,197,94,0.1)":"rgba(239,68,68,0.1)", border:u.banned?"1px solid rgba(34,197,94,0.22)":"1px solid rgba(239,68,68,0.22)", color:u.banned?"#22c55e":"#ef4444", borderRadius:"8px", padding:"6px 14px", fontSize:"12px", fontWeight:600, cursor:"pointer" }}>
                        {u.banned?"Debannir":"Bannir"}
                      </button>
                    )}
                  </TD>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* PRODUCTS */}
      {tab === "products" && (
        <div style={{ background:"#0d0d14", border:"1px solid rgba(255,255,255,0.07)", borderRadius:"16px", overflow:"hidden" }}>
          <table style={{ width:"100%", borderCollapse:"collapse" }}>
            <thead><tr style={{ background:"rgba(255,255,255,0.03)" }}>
              <TH c="Produit" /><TH c="Categorie" /><TH c="Prix" /><TH c="Stock" /><TH c="Vendeur" />
            </tr></thead>
            <tbody>
              {products.map(p => {
                const v = users.find(u => u.id === p.vendeurId);
                return (
                  <tr key={p.id} style={{ borderTop:"1px solid rgba(255,255,255,0.05)" }}>
                    <TD>
                      <div style={{ display:"flex", gap:"10px", alignItems:"center" }}>
                        <div style={{ width:34, height:34, borderRadius:"7px", background:"#13131e", overflow:"hidden", flexShrink:0 }}>
                          {p.image && <img src={p.image} alt={p.name} style={{ width:"100%", height:"100%", objectFit:"cover" }} />}
                        </div>
                        <span style={{ fontWeight:600, color:"#f0f0f8", fontSize:"13px" }}>{p.name}</span>
                      </div>
                    </TD>
                    <TD>{p.category && <Bdg label={p.category} color="#6c63ff" bg="rgba(108,99,255,0.08)" border="rgba(108,99,255,0.18)" />}</TD>
                    <TD style={{ fontWeight:700, color:"#f0f0f8" }}>{fmt(p.price)}</TD>
                    <TD><Bdg label={p.stock>0?String(p.stock):"Rupture"} color={p.stock>0?"#22c55e":"#ef4444"} bg={p.stock>0?"rgba(34,197,94,0.1)":"rgba(239,68,68,0.1)"} border={p.stock>0?"rgba(34,197,94,0.25)":"rgba(239,68,68,0.25)"} /></TD>
                    <TD>{v?.name||"#"+p.vendeurId}</TD>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* ORDERS */}
      {tab === "orders" && (
        <div style={{ display:"flex", flexDirection:"column", gap:"12px" }}>
          {orders.map(o => (
            <div key={o.id} style={{ ...CARD, padding:"20px 24px" }}>
              <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:"12px" }}>
                <div>
                  <p style={{ fontWeight:700, fontSize:"14px", color:"#f0f0f8", fontFamily:"monospace" }}>{o.id}</p>
                  <p style={{ color:"#48485a", fontSize:"12px", marginTop:"2px" }}>{o.date}</p>
                </div>
                <div style={{ display:"flex", gap:"8px", alignItems:"center" }}>
                  <select value={o.status} onChange={async e => { await api.updateOrderStatus(o.id, e.target.value); setOrders(prev => prev.map(x => x.id===o.id?{...x,status:e.target.value}:x)); }}
                    style={{ background:"rgba(255,255,255,0.04)", border:"1px solid rgba(255,255,255,0.09)", borderRadius:"8px", padding:"6px 12px", color:"#f0f0f8", fontSize:"12px", cursor:"pointer", outline:"none" }}>
                    {["en attente","en cours","livre","annule"].map(s => <option key={s} value={s} style={{ background:"#0d0d14" }}>{s}</option>)}
                  </select>
                  <span style={{ fontWeight:900, fontSize:"16px", color:"#f0f0f8" }}>{fmt(o.total)}</span>
                </div>
              </div>
              <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:"12px" }}>
                <div style={{ padding:"10px 14px", background:"rgba(108,99,255,0.05)", border:"1px solid rgba(108,99,255,0.12)", borderRadius:"10px", fontSize:"12px" }}>
                  <p style={{ fontWeight:700, color:"#a78bfa", marginBottom:"6px", fontSize:"10px", textTransform:"uppercase", letterSpacing:"0.06em" }}>Informations client</p>
                  {o.clientName && <p style={{ color:"#f0f0f8" }}>{o.clientName}</p>}
                  {o.adresse?.nom && <p style={{ color:"#8888a8" }}>Dest : {o.adresse.nom}</p>}
                  {o.adresse?.ville && <p style={{ color:"#38bdf8" }}>Ville : {o.adresse.ville}</p>}
                  {o.adresse?.adresse && <p style={{ color:"#8888a8" }}>{o.adresse.adresse}{o.adresse.quartier?", "+o.adresse.quartier:""}</p>}
                  {o.adresse?.telephone && <p style={{ color:"#22c55e" }}>Tel : {o.adresse.telephone}</p>}
                </div>
                <div style={{ padding:"10px 14px", background:"rgba(34,197,94,0.04)", border:"1px solid rgba(34,197,94,0.12)", borderRadius:"10px", fontSize:"12px" }}>
                  <p style={{ fontWeight:700, color:"#22c55e", marginBottom:"6px", fontSize:"10px", textTransform:"uppercase", letterSpacing:"0.06em" }}>Paiement & livraison</p>
                  <p style={{ color:"#f0f0f8" }}>Paiement a la livraison</p>
                  <p style={{ color:"#8888a8", marginTop:"4px" }}>Livraison : <span style={{ color:"#f59e0b" }}>{fmt(o.livraison||0)}</span></p>
                  <p style={{ color:"#f0f0f8", fontWeight:700, marginTop:"4px" }}>Total : {fmt(o.total)}</p>
                </div>
              </div>
              {o.items && (
                <div style={{ marginTop:"10px" }}>
                  {o.items.map((item,i) => (
                    <div key={i} style={{ display:"flex", justifyContent:"space-between", padding:"5px 0", borderBottom:"1px solid rgba(255,255,255,0.04)", fontSize:"12px" }}>
                      <span style={{ color:"#8888a8" }}>{item.name||"Produit #"+item.productId} x{item.qty}</span>
                      <span style={{ fontWeight:600, color:"#f0f0f8" }}>{fmt(item.price*item.qty)}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
          {orders.length === 0 && <div style={{ ...CARD, textAlign:"center", padding:"50px" }}><p style={{ color:"#48485a" }}>Aucune commande</p></div>}
        </div>
      )}
    </div>
  );
}
