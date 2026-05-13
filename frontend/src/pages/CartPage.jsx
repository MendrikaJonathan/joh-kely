import { useApp, fmt } from "../context/AppContext";
import { useNavigate } from "react-router-dom";

export default function CartPage() {
  const { cart, removeFromCart, updateCartQty, cartSub, cartLiv, cartTotal } = useApp();
  const navigate = useNavigate();

  if (cart.length === 0) return (
    <div style={{ padding:"80px 48px", textAlign:"center" }}>
      <div style={{ width:68, height:68, borderRadius:"18px", background:"rgba(108,99,255,0.08)", display:"flex", alignItems:"center", justifyContent:"center", margin:"0 auto 22px", fontSize:"28px" }}>🛒</div>
      <h2 style={{ fontSize:"22px", fontWeight:700, color:"#f0f0f8", marginBottom:"10px" }}>Votre panier est vide</h2>
      <p style={{ color:"#48485a", marginBottom:"26px", fontSize:"14px" }}>Parcourez notre boutique pour trouver des produits.</p>
      <button onClick={() => navigate("/shop")} style={{ background:"linear-gradient(135deg,#6c63ff,#8b83ff)", border:"none", color:"#fff", borderRadius:"12px", padding:"12px 28px", fontSize:"14px", fontWeight:600, cursor:"pointer" }}>Explorer la boutique</button>
    </div>
  );

  return (
    <div style={{ padding:"40px 48px", maxWidth:"1100px", margin:"0 auto" }}>
      <h1 style={{ fontSize:"26px", fontWeight:900, letterSpacing:"-0.04em", color:"#f0f0f8", marginBottom:"26px" }}>Panier ({cart.length})</h1>
      <div style={{ display:"grid", gridTemplateColumns:"1fr 330px", gap:"22px" }}>
        <div style={{ display:"flex", flexDirection:"column", gap:"10px" }}>
          {cart.map(item => (
            <div key={item.productId} style={{ background:"#0d0d14", border:"1px solid rgba(255,255,255,0.07)", borderRadius:"14px", padding:"15px", display:"flex", alignItems:"center", gap:"14px" }}>
              <div style={{ width:54, height:54, borderRadius:"10px", background:"#13131e", flexShrink:0, overflow:"hidden" }}>
                {item.image && <img src={item.image} alt={item.name} style={{ width:"100%", height:"100%", objectFit:"cover" }} />}
              </div>
              <div style={{ flex:1 }}>
                <p style={{ fontWeight:600, fontSize:"14px", color:"#f0f0f8", marginBottom:"3px" }}>{item.name}</p>
                <p style={{ color:"#6c63ff", fontWeight:700, fontSize:"14px" }}>{fmt(item.price)}</p>
              </div>
              <div style={{ display:"flex", alignItems:"center", background:"rgba(255,255,255,0.04)", border:"1px solid rgba(255,255,255,0.08)", borderRadius:"8px", overflow:"hidden" }}>
                <button onClick={() => updateCartQty(item.productId,item.qty-1)} style={{ background:"transparent", border:"none", color:"#f0f0f8", padding:"6px 12px", cursor:"pointer", fontSize:"16px" }}>-</button>
                <span style={{ padding:"6px 10px", fontWeight:600, color:"#f0f0f8", fontSize:"14px", minWidth:"30px", textAlign:"center" }}>{item.qty}</span>
                <button onClick={() => updateCartQty(item.productId,item.qty+1)} style={{ background:"transparent", border:"none", color:"#f0f0f8", padding:"6px 12px", cursor:"pointer", fontSize:"16px" }}>+</button>
              </div>
              <span style={{ fontWeight:700, color:"#f0f0f8", minWidth:"100px", textAlign:"right", fontSize:"14px" }}>{fmt(item.price*item.qty)}</span>
              <button onClick={() => removeFromCart(item.productId)} style={{ background:"rgba(239,68,68,0.08)", border:"1px solid rgba(239,68,68,0.2)", color:"#ef4444", borderRadius:"8px", padding:"6px 10px", cursor:"pointer", fontSize:"14px" }}>x</button>
            </div>
          ))}
        </div>
        <div style={{ background:"#0d0d14", border:"1px solid rgba(255,255,255,0.07)", borderRadius:"18px", padding:"22px", alignSelf:"start", position:"sticky", top:"80px" }}>
          <h3 style={{ fontWeight:700, fontSize:"17px", color:"#f0f0f8", marginBottom:"18px" }}>Recapitulatif</h3>
          <div style={{ display:"flex", flexDirection:"column", gap:"10px", marginBottom:"18px" }}>
            <div style={{ display:"flex", justifyContent:"space-between", fontSize:"14px", color:"#8888a8" }}><span>Sous-total</span><span>{fmt(cartSub)}</span></div>
            <div style={{ display:"flex", justifyContent:"space-between", fontSize:"14px" }}>
              <span style={{ color:"#8888a8" }}>Livraison</span>
              <span style={{ color:"#f59e0b", fontWeight:600 }}>{fmt(cartLiv)}</span>
            </div>
            <div style={{ fontSize:"11px", color:"#48485a", lineHeight:1.5 }}>5 000 Ar (plus de 100 000 Ar) — 7 000 Ar (50 000-100 000 Ar) — 10 000 Ar (moins de 50 000 Ar)</div>
            <div style={{ borderTop:"1px solid rgba(255,255,255,0.07)", paddingTop:"10px", display:"flex", justifyContent:"space-between" }}>
              <span style={{ fontWeight:700, fontSize:"16px", color:"#f0f0f8" }}>Total</span>
              <span style={{ fontWeight:900, fontSize:"19px", color:"#f0f0f8" }}>{fmt(cartTotal)}</span>
            </div>
          </div>
          <div style={{ padding:"10px 12px", background:"rgba(34,197,94,0.06)", border:"1px solid rgba(34,197,94,0.15)", borderRadius:"9px", fontSize:"12px", color:"#22c55e", marginBottom:"14px" }}>
            💵 Paiement a la livraison
          </div>
          <button onClick={() => navigate("/checkout")} style={{ width:"100%", background:"linear-gradient(135deg,#6c63ff,#8b83ff)", border:"none", color:"#fff", borderRadius:"12px", padding:"14px", fontSize:"15px", fontWeight:700, cursor:"pointer", boxShadow:"0 0 22px rgba(108,99,255,0.3)" }}>
            Commander
          </button>
        </div>
      </div>
    </div>
  );
}
