import { useEffect, useState } from "react";
import { useApp, fmt } from "../context/AppContext";
import { api } from "../api";
import { useNavigate } from "react-router-dom";

const SC = {
  "en attente":{ bg:"rgba(245,158,11,0.1)", border:"rgba(245,158,11,0.25)", text:"#f59e0b" },
  "en cours":  { bg:"rgba(56,189,248,0.1)",  border:"rgba(56,189,248,0.25)",  text:"#38bdf8" },
  "livre":     { bg:"rgba(34,197,94,0.1)",   border:"rgba(34,197,94,0.25)",   text:"#22c55e" },
  "annule":    { bg:"rgba(239,68,68,0.1)",   border:"rgba(239,68,68,0.25)",   text:"#ef4444" },
};

export default function OrdersPage() {
  const { currentUser } = useApp();
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { api.getOrders(currentUser?.id).then(setOrders).finally(() => setLoading(false)); }, [currentUser]);

  if (loading) return <div style={{ padding:"80px", textAlign:"center", color:"#48485a" }}>Chargement...</div>;

  if (orders.length === 0) return (
    <div style={{ padding:"80px 48px", textAlign:"center" }}>
      <div style={{ fontSize:"40px", marginBottom:"18px" }}>📦</div>
      <h2 style={{ fontSize:"22px", fontWeight:700, color:"#f0f0f8", marginBottom:"10px" }}>Aucune commande</h2>
      <p style={{ color:"#48485a", marginBottom:"26px", fontSize:"14px" }}>Vous n avez pas encore passe de commande.</p>
      <button onClick={() => navigate("/shop")} style={{ background:"linear-gradient(135deg,#6c63ff,#8b83ff)", border:"none", color:"#fff", borderRadius:"12px", padding:"12px 28px", fontSize:"14px", fontWeight:600, cursor:"pointer" }}>Decouvrir la boutique</button>
    </div>
  );

  return (
    <div style={{ padding:"40px 48px", maxWidth:"900px", margin:"0 auto" }}>
      <h1 style={{ fontSize:"26px", fontWeight:900, letterSpacing:"-0.04em", color:"#f0f0f8", marginBottom:"26px" }}>Mes Commandes</h1>
      <div style={{ display:"flex", flexDirection:"column", gap:"12px" }}>
        {orders.map(order => {
          const sc = SC[order.status] || SC["en attente"];
          return (
            <div key={order.id} style={{ background:"#0d0d14", border:"1px solid rgba(255,255,255,0.07)", borderRadius:"16px", padding:"20px" }}>
              <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:"14px" }}>
                <div>
                  <p style={{ fontWeight:700, fontSize:"14px", color:"#f0f0f8", fontFamily:"monospace" }}>{order.id}</p>
                  <p style={{ color:"#48485a", fontSize:"12px", marginTop:"2px" }}>{order.date}</p>
                </div>
                <div style={{ display:"flex", gap:"8px" }}>
                  <span style={{ background:sc.bg, border:"1px solid "+sc.border, color:sc.text, fontSize:"11px", fontWeight:700, padding:"4px 12px", borderRadius:"20px" }}>{order.status}</span>
                  <span style={{ background:"rgba(34,197,94,0.1)", border:"1px solid rgba(34,197,94,0.25)", color:"#22c55e", fontSize:"11px", fontWeight:700, padding:"4px 12px", borderRadius:"20px" }}>Paiement a la livraison</span>
                </div>
              </div>
              {order.items?.map((item,i) => (
                <div key={i} style={{ display:"flex", justifyContent:"space-between", padding:"7px 0", borderBottom:"1px solid rgba(255,255,255,0.05)", fontSize:"13px" }}>
                  <span style={{ color:"#8888a8" }}>{item.name||"Produit #"+item.productId} x {item.qty}</span>
                  <span style={{ fontWeight:600, color:"#f0f0f8" }}>{fmt(item.price*item.qty)}</span>
                </div>
              ))}
              <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginTop:"12px", paddingTop:"10px", borderTop:"1px solid rgba(255,255,255,0.05)" }}>
                <div style={{ fontSize:"12px", color:"#48485a" }}>
                  Livraison : <span style={{ color:"#f59e0b" }}>{fmt(order.livraison||0)}</span>
                  {order.adresse?.ville && <span> — {order.adresse.ville}</span>}
                </div>
                <span style={{ fontWeight:900, fontSize:"17px", color:"#f0f0f8" }}>{fmt(order.total)}</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
