import { useState, useEffect, useRef } from "react";
import { useApp, fmt } from "../context/AppContext";
import { api } from "../api";

const I = { width:"100%", background:"rgba(255,255,255,0.04)", border:"1px solid rgba(255,255,255,0.09)", borderRadius:"10px", padding:"12px 16px", color:"#f0f0f8", fontSize:"14px", outline:"none" };
const L = { fontSize:"11px", color:"#8888a8", fontWeight:700, textTransform:"uppercase", letterSpacing:"0.07em", display:"block", marginBottom:"7px" };
const CARD = { background:"#0d0d14", border:"1px solid rgba(255,255,255,0.07)", borderRadius:"16px", padding:"22px" };

const STATUS_COLORS = {
  "en attente": { bg:"rgba(245,158,11,0.12)", border:"rgba(245,158,11,0.3)",  text:"#f59e0b" },
  "en cours":   { bg:"rgba(56,189,248,0.12)",  border:"rgba(56,189,248,0.3)",  text:"#38bdf8" },
  "livre":      { bg:"rgba(34,197,94,0.12)",   border:"rgba(34,197,94,0.3)",   text:"#22c55e" },
  "annule":     { bg:"rgba(239,68,68,0.12)",   border:"rgba(239,68,68,0.3)",   text:"#ef4444" },
};

function StatusBadge({ status }) {
  const c = STATUS_COLORS[status] || STATUS_COLORS["en attente"];
  return (
    <span style={{ background:c.bg, border:"1px solid "+c.border, color:c.text, fontSize:"11px", fontWeight:700, padding:"4px 12px", borderRadius:"20px", whiteSpace:"nowrap" }}>
      {status}
    </span>
  );
}

function TH({ children, align="left" }) {
  return (
    <th style={{ padding:"13px 16px", textAlign:align, fontSize:"10px", fontWeight:700, color:"#48485a", textTransform:"uppercase", letterSpacing:"0.08em", background:"rgba(255,255,255,0.02)", borderBottom:"1px solid rgba(255,255,255,0.07)", whiteSpace:"nowrap" }}>
      {children}
    </th>
  );
}
function TD({ children, align="left", style={} }) {
  return (
    <td style={{ padding:"14px 16px", fontSize:"13px", color:"#8888a8", textAlign:align, borderBottom:"1px solid rgba(255,255,255,0.04)", verticalAlign:"middle", ...style }}>
      {children}
    </td>
  );
}

export default function VendeurDashboard() {
  const { currentUser, showToast } = useApp();
  const [tab, setTab] = useState("overview");
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [editing, setEditing] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [drag, setDrag] = useState(false);
  const [expandedOrder, setExpandedOrder] = useState(null);
  const fileRef = useRef();
  const blank = { name:"", price:"", originalPrice:"", category:"", stock:"", description:"", brand:"", condition:"Neuf", color:"", warranty:"", image:"" };
  const [form, setForm] = useState(blank);
  const set = k => e => setForm(f => ({ ...f, [k]: e.target.value }));
  const vs = currentUser?.vendeurStatus;
  const canSell = !vs || vs.canSell;

  useEffect(() => {
    if (!currentUser) return;
    api.getProducts({ vendeurId: currentUser.id }).then(setProducts).catch(()=>{});
    api.getOrders().then(all => setOrders(all)).catch(()=>{});
  }, [currentUser]);

  const myOrders = orders.filter(o =>
    o.items?.some(i => products.find(p => p.id === i.productId))
  );
  const totalRevenue = myOrders.reduce((s,o) => s+(o.total||0), 0);
  const pendingOrders = myOrders.filter(o => o.status === "en attente").length;

  const processImg = async file => {
    if (!file || !file.type.startsWith("image/")) { showToast("Fichier invalide","error"); return; }
    if (file.size > 10*1024*1024) { showToast("Image trop lourde","error"); return; }
    setUploading(true);
    try { const url = await api.uploadImage(file); setForm(f => ({ ...f, image:url })); showToast("Image ajoutee"); }
    catch { showToast("Erreur upload","error"); }
    setUploading(false);
  };

  const handleSubmit = async () => {
    if (!canSell) { showToast("Abonnement requis","error"); return; }
    if (!form.name.trim()) { showToast("Nom requis","error"); return; }
    if (!form.price || parseFloat(form.price)<=0) { showToast("Prix invalide","error"); return; }
    if (form.stock === "" || parseInt(form.stock)<0) { showToast("Stock invalide","error"); return; }
    setSaving(true);
    const data = { ...form, price:parseFloat(form.price), originalPrice:parseFloat(form.originalPrice)||0, stock:parseInt(form.stock), vendeurId:currentUser.id };
    try {
      if (editing) {
        const u = await api.updateProduct(editing.id, data);
        setProducts(prev => prev.map(p => p.id===u.id?u:p));
        showToast("Produit mis a jour");
      } else {
        const c = await api.createProduct(data);
        setProducts(prev => [...prev, c]);
        showToast("Produit publie");
      }
      setTab("products"); setEditing(null); setForm(blank);
    } catch (e) { showToast(e.message||"Erreur","error"); }
    setSaving(false);
  };

  const handleDelete = async id => {
    if (!window.confirm("Supprimer ce produit ?")) return;
    try { await api.deleteProduct(id); setProducts(p => p.filter(x => x.id!==id)); showToast("Supprime","error"); }
    catch { showToast("Erreur","error"); }
  };

  const openEdit = p => {
    setEditing(p);
    setForm({ name:p.name||"", price:String(p.price||""), originalPrice:String(p.originalPrice||""), category:p.category||"", stock:String(p.stock||""), description:p.description||"", brand:p.brand||"", condition:p.condition||"Neuf", color:p.color||"", warranty:p.warranty||"", image:p.image||"" });
    setTab("add");
  };

  const TB = ({ id, label, badge }) => (
    <button onClick={() => setTab(id)} style={{ position:"relative", padding:"9px 18px", borderRadius:"9px", border:"none", cursor:"pointer", background:tab===id?"rgba(108,99,255,0.18)":"transparent", color:tab===id?"#a78bfa":"#48485a", fontWeight:tab===id?700:400, fontSize:"13px", fontFamily:"'Outfit',sans-serif", transition:"all 0.2s", display:"flex", alignItems:"center", gap:"7px" }}>
      {label}
      {badge > 0 && <span style={{ background:"#ef4444", color:"#fff", borderRadius:"50%", width:16, height:16, display:"flex", alignItems:"center", justifyContent:"center", fontSize:"9px", fontWeight:700 }}>{badge}</span>}
    </button>
  );
  const ST = ({ label, val, color, sub }) => (
    <div style={{ background:"#0d0d14", border:"1px solid rgba(255,255,255,0.07)", borderRadius:"16px", padding:"20px", borderLeft:"3px solid "+color }}>
      <div style={{ fontSize:"22px", fontWeight:900, color:"#f0f0f8", letterSpacing:"-0.03em", marginBottom:"4px" }}>{val}</div>
      <div style={{ fontSize:"12px", color:"#48485a" }}>{label}</div>
      {sub && <div style={{ fontSize:"11px", color:color, marginTop:"4px" }}>{sub}</div>}
    </div>
  );

  return (
    <div style={{ padding:"40px 48px", maxWidth:"1300px", margin:"0 auto" }}>
      <style>{"@keyframes spin{to{transform:rotate(360deg)}} @keyframes fadeUp{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:translateY(0)}}"}</style>

      {/* Header */}
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:"28px" }}>
        <div>
          <h1 style={{ fontSize:"26px", fontWeight:900, letterSpacing:"-0.04em", color:"#f0f0f8", marginBottom:"3px" }}>Dashboard Vendeur</h1>
          <p style={{ color:"#48485a", fontSize:"14px" }}>{currentUser?.shopName||currentUser?.name} — {currentUser?.city||"Madagascar"}</p>
        </div>
        <button onClick={() => { setEditing(null); setForm(blank); setTab("add"); }} style={{ background:"linear-gradient(135deg,#6c63ff,#8b83ff)", border:"none", color:"#fff", borderRadius:"12px", padding:"11px 22px", fontSize:"14px", fontWeight:700, cursor:"pointer", display:"flex", alignItems:"center", gap:"8px", boxShadow:"0 0 22px rgba(108,99,255,0.28)" }}>
          + Ajouter un produit
        </button>
      </div>

      {/* Alertes abonnement */}
      {vs?.trialOver && !vs?.paid && (
        <div style={{ background:"rgba(239,68,68,0.08)", border:"1px solid rgba(239,68,68,0.2)", borderRadius:"14px", padding:"16px 20px", marginBottom:"22px", display:"flex", justifyContent:"space-between", alignItems:"center" }}>
          <div>
            <p style={{ fontWeight:700, color:"#ef4444", fontSize:"14px", marginBottom:"3px" }}>Periode d essai expiree</p>
            <p style={{ color:"#8888a8", fontSize:"13px" }}>Contactez l administration pour activer votre abonnement (100 000 Ar/mois).</p>
          </div>
          <span style={{ fontSize:"22px" }}>⚠️</span>
        </div>
      )}
      {vs && !vs.trialOver && (
        <div style={{ background:"rgba(34,197,94,0.06)", border:"1px solid rgba(34,197,94,0.18)", borderRadius:"12px", padding:"12px 18px", marginBottom:"20px", fontSize:"13px", color:"#22c55e", display:"flex", justifyContent:"space-between", alignItems:"center" }}>
          <span>Periode d essai gratuite — <strong>{vs.trialDaysLeft} jour{vs.trialDaysLeft>1?"s":""}</strong> restant{vs.trialDaysLeft>1?"s":""}.</span>
          <span style={{ color:"#48485a", fontSize:"12px" }}>Apres : 100 000 Ar/mois via l administration.</span>
        </div>
      )}
      {vs?.paid && (
        <div style={{ background:"rgba(108,99,255,0.06)", border:"1px solid rgba(108,99,255,0.15)", borderRadius:"12px", padding:"12px 18px", marginBottom:"20px", fontSize:"13px", color:"#a78bfa" }}>
          Abonnement actif — acces complet a la plateforme
        </div>
      )}

      {/* Stats */}
      <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:"14px", marginBottom:"28px" }}>
        <ST label="Produits en vente" val={products.length} color="#6c63ff" />
        <ST label="Commandes totales" val={myOrders.length} color="#38bdf8" sub={pendingOrders>0?pendingOrders+" en attente":null} />
        <ST label="Unites vendues" val={products.reduce((s,p)=>s+(p.sold||0),0)} color="#22c55e" />
        <ST label="Revenu total" val={fmt(totalRevenue)} color="#f59e0b" />
      </div>

      {/* Tabs */}
      <div style={{ display:"flex", gap:"4px", background:"rgba(255,255,255,0.03)", borderRadius:"11px", padding:"4px", marginBottom:"26px", width:"fit-content", border:"1px solid rgba(255,255,255,0.06)" }}>
        <TB id="overview" label="Vue d ensemble" />
        <TB id="orders" label="Commandes clients" badge={pendingOrders} />
        <TB id="products" label="Mes produits" />
        <TB id="add" label={editing?"Modifier":"Ajouter produit"} />
      </div>

      {/* ── OVERVIEW ── */}
      {tab === "overview" && (
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:"18px", animation:"fadeUp 0.3s ease" }}>
          <div style={CARD}>
            <h3 style={{ fontWeight:700, fontSize:"15px", color:"#f0f0f8", marginBottom:"16px" }}>Derniers produits</h3>
            {products.length===0
              ? <div style={{ textAlign:"center", padding:"22px 0" }}>
                  <p style={{ color:"#48485a", fontSize:"13px", marginBottom:"14px" }}>Aucun produit</p>
                  <button onClick={() => setTab("add")} style={{ background:"rgba(108,99,255,0.12)", border:"1px solid rgba(108,99,255,0.22)", color:"#a78bfa", borderRadius:"9px", padding:"8px 16px", fontSize:"12px", fontWeight:600, cursor:"pointer" }}>Ajouter</button>
                </div>
              : products.slice(0,6).map(p => (
                  <div key={p.id} style={{ display:"flex", alignItems:"center", gap:"12px", padding:"9px 0", borderBottom:"1px solid rgba(255,255,255,0.05)" }}>
                    <div style={{ width:38, height:38, borderRadius:"8px", background:"#13131e", overflow:"hidden", flexShrink:0 }}>
                      {p.image && <img src={p.image} alt={p.name} style={{ width:"100%", height:"100%", objectFit:"cover" }} />}
                    </div>
                    <div style={{ flex:1, minWidth:0 }}>
                      <p style={{ fontWeight:600, fontSize:"13px", color:"#f0f0f8", overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{p.name}</p>
                      <p style={{ color:"#48485a", fontSize:"11px" }}>Stock : {p.stock}</p>
                    </div>
                    <span style={{ fontWeight:700, color:"#f0f0f8", fontSize:"13px", flexShrink:0 }}>{fmt(p.price)}</span>
                  </div>
                ))
            }
          </div>

          <div style={CARD}>
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:"16px" }}>
              <h3 style={{ fontWeight:700, fontSize:"15px", color:"#f0f0f8" }}>Commandes recentes</h3>
              {myOrders.length > 0 && (
                <button onClick={() => setTab("orders")} style={{ background:"transparent", border:"1px solid rgba(255,255,255,0.09)", color:"#8888a8", borderRadius:"8px", padding:"5px 12px", fontSize:"12px", cursor:"pointer" }}>Voir tout</button>
              )}
            </div>
            {myOrders.length===0
              ? <p style={{ color:"#48485a", fontSize:"13px", textAlign:"center", padding:"22px 0" }}>Aucune commande</p>
              : myOrders.slice(0,5).map(o => (
                  <div key={o.id} style={{ padding:"10px 0", borderBottom:"1px solid rgba(255,255,255,0.05)" }}>
                    <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:"5px" }}>
                      <p style={{ fontWeight:700, fontSize:"12px", color:"#f0f0f8", fontFamily:"monospace" }}>{o.id}</p>
                      <div style={{ display:"flex", gap:"8px", alignItems:"center" }}>
                        <StatusBadge status={o.status} />
                        <span style={{ fontWeight:700, color:"#f0f0f8", fontSize:"13px" }}>{fmt(o.total)}</span>
                      </div>
                    </div>
                    <div style={{ display:"flex", gap:"12px", fontSize:"12px", color:"#8888a8" }}>
                      {o.adresse?.nom && <span>👤 {o.adresse.nom}</span>}
                      {o.adresse?.ville && <span>📍 {o.adresse.ville}</span>}
                      {o.adresse?.telephone && <span>📞 {o.adresse.telephone}</span>}
                    </div>
                  </div>
                ))
            }
          </div>
        </div>
      )}

      {/* ── COMMANDES (tableau complet) ── */}
      {tab === "orders" && (
        <div style={{ animation:"fadeUp 0.3s ease" }}>
          <div style={{ marginBottom:"18px", display:"flex", justifyContent:"space-between", alignItems:"center" }}>
            <div>
              <h2 style={{ fontSize:"18px", fontWeight:800, color:"#f0f0f8", letterSpacing:"-0.03em" }}>Commandes clients</h2>
              <p style={{ color:"#48485a", fontSize:"13px", marginTop:"3px" }}>{myOrders.length} commande{myOrders.length!==1?"s":""} — paiement a la livraison</p>
            </div>
            {pendingOrders > 0 && (
              <div style={{ background:"rgba(245,158,11,0.1)", border:"1px solid rgba(245,158,11,0.25)", borderRadius:"10px", padding:"8px 16px", fontSize:"13px", color:"#f59e0b", fontWeight:600 }}>
                ⏳ {pendingOrders} commande{pendingOrders>1?"s":""} en attente de livraison
              </div>
            )}
          </div>

          {myOrders.length === 0 ? (
            <div style={{ ...CARD, textAlign:"center", padding:"60px" }}>
              <div style={{ fontSize:"40px", marginBottom:"14px" }}>📦</div>
              <h3 style={{ fontSize:"17px", fontWeight:700, color:"#f0f0f8", marginBottom:"8px" }}>Aucune commande pour l instant</h3>
              <p style={{ color:"#48485a", fontSize:"13px" }}>Les commandes de vos clients apparaitront ici.</p>
            </div>
          ) : (
            <div style={{ background:"#0d0d14", border:"1px solid rgba(255,255,255,0.07)", borderRadius:"18px", overflow:"hidden" }}>
              <table style={{ width:"100%", borderCollapse:"collapse" }}>
                <thead>
                  <tr>
                    <TH>Commande</TH>
                    <TH>Date</TH>
                    <TH>Client</TH>
                    <TH>Ville</TH>
                    <TH>Adresse de livraison</TH>
                    <TH>Telephone</TH>
                    <TH>Articles</TH>
                    <TH align="right">Livraison</TH>
                    <TH align="right">Total a percevoir</TH>
                    <TH>Statut</TH>
                    <TH>Details</TH>
                  </tr>
                </thead>
                <tbody>
                  {myOrders.map(o => {
                    const isExpanded = expandedOrder === o.id;
                    const myItems = o.items?.filter(i => products.find(p => p.id === i.productId)) || [];
                    const myTotal = myItems.reduce((s,i) => s + (i.price * i.qty), 0);
                    return [
                      <tr key={o.id} style={{ transition:"background 0.2s", cursor:"pointer" }}
                        onMouseEnter={e => e.currentTarget.style.background="rgba(255,255,255,0.02)"}
                        onMouseLeave={e => e.currentTarget.style.background="transparent"}
                      >
                        <TD style={{ fontFamily:"monospace", fontWeight:700, color:"#f0f0f8", fontSize:"12px" }}>{o.id}</TD>
                        <TD style={{ whiteSpace:"nowrap" }}>{o.date}</TD>
                        <TD style={{ color:"#f0f0f8", fontWeight:600 }}>{o.adresse?.nom || o.clientName || "—"}</TD>
                        <TD style={{ color:"#38bdf8", fontWeight:600 }}>{o.adresse?.ville || "—"}</TD>
                        <TD style={{ maxWidth:"180px" }}>
                          <span style={{ display:"block", overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap", maxWidth:"180px" }}>
                            {o.adresse?.adresse ? o.adresse.adresse + (o.adresse.quartier ? ", " + o.adresse.quartier : "") : "—"}
                          </span>
                        </TD>
                        <TD style={{ color:"#22c55e", fontWeight:600, whiteSpace:"nowrap" }}>{o.adresse?.telephone || "—"}</TD>
                        <TD>
                          <span style={{ display:"inline-flex", alignItems:"center", justifyContent:"center", background:"rgba(108,99,255,0.12)", border:"1px solid rgba(108,99,255,0.22)", color:"#a78bfa", borderRadius:"8px", padding:"3px 10px", fontSize:"12px", fontWeight:700 }}>
                            {myItems.length} art.
                          </span>
                        </TD>
                        <TD align="right" style={{ color:"#f59e0b", fontWeight:600, whiteSpace:"nowrap" }}>{fmt(o.livraison||0)}</TD>
                        <TD align="right" style={{ color:"#f0f0f8", fontWeight:900, fontSize:"14px", whiteSpace:"nowrap" }}>{fmt(o.total)}</TD>
                        <TD><StatusBadge status={o.status} /></TD>
                        <TD>
                          <button onClick={() => setExpandedOrder(isExpanded ? null : o.id)}
                            style={{ background:"rgba(255,255,255,0.05)", border:"1px solid rgba(255,255,255,0.09)", color:"#8888a8", borderRadius:"8px", padding:"5px 12px", fontSize:"12px", cursor:"pointer", whiteSpace:"nowrap" }}>
                            {isExpanded ? "▲ Masquer" : "▼ Voir"}
                          </button>
                        </TD>
                      </tr>,

                      isExpanded && (
                        <tr key={o.id+"-detail"}>
                          <td colSpan={11} style={{ padding:"0", borderBottom:"1px solid rgba(255,255,255,0.04)" }}>
                            <div style={{ background:"rgba(108,99,255,0.04)", borderTop:"1px solid rgba(108,99,255,0.1)", padding:"20px 24px" }}>
                              <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:"16px" }}>
                                {/* Info client */}
                                <div style={{ background:"rgba(255,255,255,0.03)", borderRadius:"12px", padding:"16px" }}>
                                  <p style={{ fontSize:"10px", fontWeight:700, color:"#6c63ff", textTransform:"uppercase", letterSpacing:"0.08em", marginBottom:"12px" }}>Informations client</p>
                                  <div style={{ display:"flex", flexDirection:"column", gap:"7px" }}>
                                    <div style={{ display:"flex", gap:"8px", fontSize:"13px" }}>
                                      <span style={{ color:"#48485a", minWidth:90 }}>Nom</span>
                                      <span style={{ color:"#f0f0f8", fontWeight:600 }}>{o.adresse?.nom || o.clientName || "—"}</span>
                                    </div>
                                    <div style={{ display:"flex", gap:"8px", fontSize:"13px" }}>
                                      <span style={{ color:"#48485a", minWidth:90 }}>Telephone</span>
                                      <span style={{ color:"#22c55e", fontWeight:600 }}>{o.adresse?.telephone || "—"}</span>
                                    </div>
                                    <div style={{ display:"flex", gap:"8px", fontSize:"13px" }}>
                                      <span style={{ color:"#48485a", minWidth:90 }}>Ville</span>
                                      <span style={{ color:"#38bdf8", fontWeight:600 }}>{o.adresse?.ville || "—"}</span>
                                    </div>
                                    <div style={{ display:"flex", gap:"8px", fontSize:"13px" }}>
                                      <span style={{ color:"#48485a", minWidth:90 }}>Quartier</span>
                                      <span style={{ color:"#f0f0f8" }}>{o.adresse?.quartier || "—"}</span>
                                    </div>
                                    <div style={{ display:"flex", gap:"8px", fontSize:"13px" }}>
                                      <span style={{ color:"#48485a", minWidth:90 }}>Adresse</span>
                                      <span style={{ color:"#f0f0f8" }}>{o.adresse?.adresse || "—"}</span>
                                    </div>
                                  </div>
                                </div>

                                {/* Articles commandés */}
                                <div style={{ background:"rgba(255,255,255,0.03)", borderRadius:"12px", padding:"16px" }}>
                                  <p style={{ fontSize:"10px", fontWeight:700, color:"#6c63ff", textTransform:"uppercase", letterSpacing:"0.08em", marginBottom:"12px" }}>Articles commandes</p>
                                  <div style={{ display:"flex", flexDirection:"column", gap:"8px" }}>
                                    {myItems.map((item, idx) => (
                                      <div key={idx} style={{ display:"flex", justifyContent:"space-between", alignItems:"center", fontSize:"13px" }}>
                                        <div style={{ flex:1, minWidth:0 }}>
                                          <p style={{ color:"#f0f0f8", fontWeight:600, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{item.name || "Produit #"+item.productId}</p>
                                          <p style={{ color:"#48485a", fontSize:"11px" }}>Quantite : {item.qty}</p>
                                        </div>
                                        <span style={{ color:"#f0f0f8", fontWeight:700, flexShrink:0, marginLeft:"12px" }}>{fmt(item.price * item.qty)}</span>
                                      </div>
                                    ))}
                                  </div>
                                </div>

                                {/* Recap paiement */}
                                <div style={{ background:"rgba(34,197,94,0.05)", border:"1px solid rgba(34,197,94,0.15)", borderRadius:"12px", padding:"16px" }}>
                                  <p style={{ fontSize:"10px", fontWeight:700, color:"#22c55e", textTransform:"uppercase", letterSpacing:"0.08em", marginBottom:"12px" }}>Paiement a la livraison</p>
                                  <div style={{ display:"flex", flexDirection:"column", gap:"8px" }}>
                                    <div style={{ display:"flex", justifyContent:"space-between", fontSize:"13px" }}>
                                      <span style={{ color:"#48485a" }}>Sous-total articles</span>
                                      <span style={{ color:"#f0f0f8" }}>{fmt(o.subtotal || (o.total - (o.livraison||0)))}</span>
                                    </div>
                                    <div style={{ display:"flex", justifyContent:"space-between", fontSize:"13px" }}>
                                      <span style={{ color:"#48485a" }}>Frais de livraison</span>
                                      <span style={{ color:"#f59e0b", fontWeight:600 }}>{fmt(o.livraison||0)}</span>
                                    </div>
                                    <div style={{ borderTop:"1px solid rgba(34,197,94,0.2)", paddingTop:"8px", display:"flex", justifyContent:"space-between", fontSize:"15px" }}>
                                      <span style={{ color:"#f0f0f8", fontWeight:700 }}>TOTAL A PERCEVOIR</span>
                                      <span style={{ color:"#22c55e", fontWeight:900 }}>{fmt(o.total)}</span>
                                    </div>
                                    <div style={{ marginTop:"8px", padding:"8px 12px", background:"rgba(34,197,94,0.08)", borderRadius:"8px", fontSize:"12px", color:"#22c55e", textAlign:"center", fontWeight:600 }}>
                                      Encaisser en especes lors de la livraison
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </td>
                        </tr>
                      ),
                    ];
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* ── PRODUITS ── */}
      {tab === "products" && (
        <div style={{ animation:"fadeUp 0.3s ease" }}>
          {products.length===0
            ? <div style={{ ...CARD, textAlign:"center", padding:"60px" }}>
                <div style={{ fontSize:"36px", marginBottom:"14px" }}>📦</div>
                <h3 style={{ fontSize:"18px", fontWeight:700, color:"#f0f0f8", marginBottom:"8px" }}>Aucun produit</h3>
                <button onClick={() => setTab("add")} style={{ background:"linear-gradient(135deg,#6c63ff,#8b83ff)", border:"none", color:"#fff", borderRadius:"12px", padding:"12px 26px", fontSize:"14px", fontWeight:700, cursor:"pointer", marginTop:"12px" }}>+ Ajouter</button>
              </div>
            : <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(255px,1fr))", gap:"15px" }}>
                {products.map(p => (
                  <div key={p.id} style={{ background:"#0d0d14", border:"1px solid rgba(255,255,255,0.07)", borderRadius:"18px", overflow:"hidden", transition:"border-color 0.2s,transform 0.2s" }}
                    onMouseEnter={e => { e.currentTarget.style.borderColor="rgba(108,99,255,0.32)"; e.currentTarget.style.transform="translateY(-2px)"; }}
                    onMouseLeave={e => { e.currentTarget.style.borderColor="rgba(255,255,255,0.07)"; e.currentTarget.style.transform="none"; }}
                  >
                    <div style={{ height:158, background:"#13131e", position:"relative", overflow:"hidden" }}>
                      {p.image ? <img src={p.image} alt={p.name} style={{ width:"100%", height:"100%", objectFit:"cover" }} /> : <div style={{ height:"100%", display:"flex", alignItems:"center", justifyContent:"center", color:"#2a2a3a", fontSize:"12px" }}>Aucune image</div>}
                      <div style={{ position:"absolute", top:10, right:10 }}>
                        <span style={{ background:p.stock>0?"rgba(34,197,94,0.9)":"rgba(239,68,68,0.9)", color:"#fff", fontSize:"10px", fontWeight:700, padding:"3px 8px", borderRadius:"6px" }}>{p.stock>0?p.stock+" en stock":"Rupture"}</span>
                      </div>
                    </div>
                    <div style={{ padding:"15px" }}>
                      {p.category && <p style={{ fontSize:"10px", fontWeight:700, color:"#6c63ff", textTransform:"uppercase", letterSpacing:"0.07em", marginBottom:"4px" }}>{p.category}</p>}
                      <p style={{ fontWeight:700, fontSize:"14px", color:"#f0f0f8", marginBottom:"2px", overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{p.name}</p>
                      {p.brand && <p style={{ fontSize:"11px", color:"#48485a", marginBottom:"7px" }}>{p.brand}</p>}
                      <p style={{ fontWeight:800, fontSize:"16px", color:"#f0f0f8", marginBottom:"13px" }}>{fmt(p.price)}</p>
                      <div style={{ display:"flex", gap:"7px" }}>
                        <button onClick={() => openEdit(p)} style={{ flex:1, background:"rgba(108,99,255,0.1)", border:"1px solid rgba(108,99,255,0.2)", color:"#a78bfa", borderRadius:"8px", padding:"8px", fontSize:"12px", fontWeight:600, cursor:"pointer" }}>Modifier</button>
                        <button onClick={() => handleDelete(p.id)} style={{ background:"rgba(239,68,68,0.08)", border:"1px solid rgba(239,68,68,0.18)", color:"#ef4444", borderRadius:"8px", padding:"8px 12px", fontSize:"13px", cursor:"pointer" }}>x</button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
          }
        </div>
      )}

      {/* ── FORMULAIRE PRODUIT ── */}
      {tab === "add" && (
        <div style={{ animation:"fadeUp 0.3s ease", maxWidth:760 }}>
          {!canSell && (
            <div style={{ background:"rgba(239,68,68,0.08)", border:"1px solid rgba(239,68,68,0.2)", borderRadius:"12px", padding:"14px 18px", marginBottom:"20px" }}>
              <p style={{ color:"#ef4444", fontSize:"13px", fontWeight:600 }}>Abonnement requis — Contactez l administration (100 000 Ar/mois)</p>
            </div>
          )}
          <div style={{ ...CARD, padding:"32px" }}>
            <div style={{ marginBottom:"28px" }}>
              <h2 style={{ fontSize:"20px", fontWeight:800, letterSpacing:"-0.03em", color:"#f0f0f8", marginBottom:"4px" }}>{editing?"Modifier le produit":"Ajouter un produit"}</h2>
              <p style={{ color:"#48485a", fontSize:"13px" }}>* Champs obligatoires</p>
            </div>

            <div style={{ marginBottom:"24px" }}>
              <span style={L}>Photo du produit</span>
              <div onClick={() => fileRef.current?.click()}
                onDrop={e => { e.preventDefault(); setDrag(false); processImg(e.dataTransfer.files[0]); }}
                onDragOver={e => { e.preventDefault(); setDrag(true); }}
                onDragLeave={() => setDrag(false)}
                style={{ width:"100%", height:200, borderRadius:"13px", overflow:"hidden", background:drag?"rgba(108,99,255,0.07)":"rgba(255,255,255,0.02)", border:"2px dashed "+(drag?"rgba(108,99,255,0.6)":form.image?"rgba(108,99,255,0.38)":"rgba(255,255,255,0.1)"), display:"flex", alignItems:"center", justifyContent:"center", cursor:"pointer", position:"relative", transition:"all 0.2s" }}
              >
                {form.image ? (
                  <>
                    <img src={form.image} alt="preview" style={{ width:"100%", height:"100%", objectFit:"cover" }} />
                    <div style={{ position:"absolute", inset:0, background:"rgba(0,0,0,0.5)", display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", opacity:0, transition:"opacity 0.2s" }}
                      onMouseEnter={e => e.currentTarget.style.opacity=1}
                      onMouseLeave={e => e.currentTarget.style.opacity=0}>
                      <span style={{ color:"#fff", fontSize:"14px", fontWeight:600 }}>Changer l image</span>
                    </div>
                  </>
                ) : uploading ? (
                  <div style={{ textAlign:"center" }}>
                    <div style={{ width:36, height:36, borderRadius:"50%", border:"3px solid rgba(108,99,255,0.2)", borderTopColor:"#6c63ff", margin:"0 auto 10px", animation:"spin 0.8s linear infinite" }} />
                    <p style={{ color:"#8888a8", fontSize:"13px" }}>Upload...</p>
                  </div>
                ) : (
                  <div style={{ textAlign:"center" }}>
                    <div style={{ fontSize:"30px", marginBottom:"10px" }}>📷</div>
                    <p style={{ color:"#8888a8", fontSize:"14px", fontWeight:500 }}>Cliquer pour ajouter une photo</p>
                    <p style={{ color:"#48485a", fontSize:"11px", marginTop:"5px" }}>PNG, JPG, WEBP — max 10 Mo</p>
                  </div>
                )}
                <input ref={fileRef} type="file" accept="image/*" onChange={e => processImg(e.target.files[0])} style={{ display:"none" }} />
              </div>
            </div>

            <div style={{ marginBottom:"18px" }}>
              <span style={L}>Nom du produit *</span>
              <input style={I} placeholder="Smartphone Samsung, Chaussure Nike..." value={form.name} onChange={set("name")} />
            </div>
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:"14px", marginBottom:"18px" }}>
              <div><span style={L}>Marque</span><input style={I} placeholder="Samsung, Nike..." value={form.brand} onChange={set("brand")} /></div>
              <div><span style={L}>Categorie</span><input style={I} placeholder="Electronique, Mode..." value={form.category} onChange={set("category")} /></div>
            </div>
            <div style={{ marginBottom:"18px" }}>
              <span style={L}>Description</span>
              <textarea style={{ ...I, minHeight:"95px", resize:"vertical", lineHeight:1.6 }} placeholder="Decrivez votre produit..." value={form.description} onChange={set("description")} />
            </div>
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:"14px", marginBottom:"18px" }}>
              <div>
                <span style={L}>Prix Ariary *</span>
                <div style={{ position:"relative" }}>
                  <input style={{ ...I, paddingRight:"42px" }} type="number" min="0" placeholder="0" value={form.price} onChange={set("price")} />
                  <span style={{ position:"absolute", right:"12px", top:"50%", transform:"translateY(-50%)", color:"#48485a", fontSize:"12px", fontWeight:600, pointerEvents:"none" }}>Ar</span>
                </div>
              </div>
              <div>
                <span style={L}>Ancien prix Ar</span>
                <div style={{ position:"relative" }}>
                  <input style={{ ...I, paddingRight:"42px" }} type="number" min="0" placeholder="0" value={form.originalPrice} onChange={set("originalPrice")} />
                  <span style={{ position:"absolute", right:"12px", top:"50%", transform:"translateY(-50%)", color:"#48485a", fontSize:"12px", fontWeight:600, pointerEvents:"none" }}>Ar</span>
                </div>
              </div>
              <div>
                <span style={L}>Stock *</span>
                <input style={I} type="number" min="0" placeholder="0" value={form.stock} onChange={set("stock")} />
              </div>
            </div>
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:"14px", marginBottom:"18px" }}>
              <div>
                <span style={L}>Etat du produit</span>
                <select style={{ ...I, cursor:"pointer" }} value={form.condition} onChange={set("condition")}>
                  {["Neuf","Comme neuf","Bon etat","Etat correct"].map(c => <option key={c} value={c} style={{ background:"#0d0d14" }}>{c}</option>)}
                </select>
              </div>
              <div><span style={L}>Couleur</span><input style={I} placeholder="Noir, Blanc..." value={form.color} onChange={set("color")} /></div>
              <div style={{ gridColumn:"1 / -1" }}>
                <span style={L}>Garantie</span>
                <input style={I} placeholder="12 mois constructeur..." value={form.warranty} onChange={set("warranty")} />
              </div>
            </div>

            {(form.name || form.price) && (
              <div style={{ background:"rgba(108,99,255,0.04)", border:"1px solid rgba(108,99,255,0.12)", borderRadius:"12px", padding:"14px", marginBottom:"22px" }}>
                <p style={{ fontSize:"10px", fontWeight:700, color:"#6c63ff", textTransform:"uppercase", letterSpacing:"0.07em", marginBottom:"10px" }}>Apercu</p>
                <div style={{ display:"flex", gap:"12px", alignItems:"center" }}>
                  <div style={{ width:48, height:48, borderRadius:"8px", background:"#13131e", overflow:"hidden", flexShrink:0 }}>
                    {form.image && <img src={form.image} alt="p" style={{ width:"100%", height:"100%", objectFit:"cover" }} />}
                  </div>
                  <div style={{ flex:1 }}>
                    <p style={{ fontWeight:700, fontSize:"14px", color:"#f0f0f8" }}>{form.name||"—"}</p>
                    {form.brand && <p style={{ fontSize:"11px", color:"#48485a" }}>{form.brand}</p>}
                  </div>
                  <div style={{ textAlign:"right" }}>
                    <p style={{ fontWeight:800, fontSize:"15px", color:"#f0f0f8" }}>{form.price?fmt(parseFloat(form.price)):"—"}</p>
                    {form.stock !== "" && <p style={{ fontSize:"11px", color:parseInt(form.stock)>0?"#22c55e":"#ef4444", marginTop:"2px" }}>Stock : {form.stock}</p>}
                  </div>
                </div>
              </div>
            )}

            <div style={{ display:"flex", gap:"12px" }}>
              <button onClick={() => { setTab(editing?"products":"overview"); setEditing(null); setForm(blank); }}
                style={{ flex:1, background:"transparent", border:"1px solid rgba(255,255,255,0.08)", color:"#8888a8", borderRadius:"12px", padding:"13px", fontSize:"14px", fontWeight:600, cursor:"pointer" }}>
                Annuler
              </button>
              <button onClick={handleSubmit} disabled={saving}
                style={{ flex:3, background:saving?"rgba(108,99,255,0.3)":"linear-gradient(135deg,#6c63ff,#8b83ff)", border:"none", color:"#fff", borderRadius:"12px", padding:"13px", fontSize:"15px", fontWeight:700, cursor:saving?"not-allowed":"pointer", boxShadow:saving?"none":"0 0 22px rgba(108,99,255,0.28)", fontFamily:"'Outfit',sans-serif" }}>
                {saving?"Enregistrement...":editing?"Mettre a jour":"Publier le produit"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
