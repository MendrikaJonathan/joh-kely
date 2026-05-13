import { useState } from "react";
import { useApp, fmt } from "../context/AppContext";
import { api } from "../api";
import { useNavigate } from "react-router-dom";

const I = { width:"100%", background:"rgba(255,255,255,0.04)", border:"1px solid rgba(255,255,255,0.09)", borderRadius:"10px", padding:"12px 16px", color:"#f0f0f8", fontSize:"14px", outline:"none" };
const L = { fontSize:"11px", color:"#8888a8", fontWeight:700, textTransform:"uppercase", letterSpacing:"0.07em", display:"block", marginBottom:"7px" };

export default function CheckoutPage() {
  const { cart, cartSub, cartLiv, cartTotal, currentUser, showToast, clearCart } = useApp();
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [addr, setAddr] = useState({ nom:"", adresse:"", ville:"Antananarivo", quartier:"", telephone:"" });
  const [loading, setLoading] = useState(false);
  const setA = k => e => setAddr(a => ({ ...a, [k]: e.target.value }));

  const handleOrder = async () => {
    if (!addr.nom || !addr.adresse || !addr.telephone) { showToast("Remplissez tous les champs obligatoires","error"); return; }
    setLoading(true);
    try {
      await api.createOrder({
        clientId: currentUser.id,
        clientName: currentUser.name,
        clientCity: currentUser.city || addr.ville,
        items: cart.map(i => ({ productId:i.productId, qty:i.qty, price:i.price, name:i.name })),
        subtotal: cartSub, livraison: cartLiv, total: cartTotal,
        adresse: addr, payment: "paiement a la livraison",
      });
      clearCart();
      showToast("Commande confirmee ! Vous payerez a la livraison.");
      navigate("/orders");
    } catch (e) { showToast(e.message || "Erreur","error"); }
    setLoading(false);
  };

  const Step = ({ n, label }) => (
    <div style={{ display:"flex", alignItems:"center", flex:n<2?1:0 }}>
      <div style={{ display:"flex", alignItems:"center", gap:"8px" }}>
        <div style={{ width:32, height:32, borderRadius:"50%", display:"flex", alignItems:"center", justifyContent:"center", fontWeight:700, fontSize:"13px", color:"#fff", flexShrink:0, background:step>n?"#22c55e":step===n?"linear-gradient(135deg,#6c63ff,#8b83ff)":"rgba(255,255,255,0.08)" }}>
          {step>n?"v":n}
        </div>
        <span style={{ fontSize:"13px", fontWeight:step===n?600:400, color:step===n?"#f0f0f8":"#48485a", whiteSpace:"nowrap" }}>{label}</span>
      </div>
      {n < 2 && <div style={{ flex:1, height:1, background:step>n?"#22c55e":"rgba(255,255,255,0.07)", margin:"0 14px" }} />}
    </div>
  );

  return (
    <div style={{ padding:"40px 48px", maxWidth:"900px", margin:"0 auto" }}>
      <h1 style={{ fontSize:"26px", fontWeight:900, letterSpacing:"-0.04em", color:"#f0f0f8", marginBottom:"32px" }}>Finaliser la commande</h1>
      <div style={{ display:"flex", alignItems:"center", marginBottom:"36px" }}>
        <Step n={1} label="Livraison" />
        <Step n={2} label="Confirmation" />
      </div>
      <div style={{ display:"grid", gridTemplateColumns:"1fr 290px", gap:"22px" }}>
        <div>
          {step === 1 && (
            <div style={{ background:"#0d0d14", border:"1px solid rgba(255,255,255,0.07)", borderRadius:"18px", padding:"28px" }}>
              <h3 style={{ fontWeight:700, fontSize:"17px", color:"#f0f0f8", marginBottom:"20px" }}>Adresse de livraison — Madagascar</h3>
              <div style={{ display:"flex", flexDirection:"column", gap:"14px" }}>
                <div><span style={L}>Nom complet *</span><input style={I} placeholder="Jean Rakoto" value={addr.nom} onChange={setA("nom")} /></div>
                <div><span style={L}>Adresse *</span><input style={I} placeholder="Rue, numero..." value={addr.adresse} onChange={setA("adresse")} /></div>
                <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:"12px" }}>
                  <div><span style={L}>Ville</span><input style={I} placeholder="Antananarivo" value={addr.ville} onChange={setA("ville")} /></div>
                  <div><span style={L}>Quartier</span><input style={I} placeholder="Analakely..." value={addr.quartier} onChange={setA("quartier")} /></div>
                </div>
                <div><span style={L}>Telephone *</span><input style={I} placeholder="+261 34 00 000 00" value={addr.telephone} onChange={setA("telephone")} /></div>
              </div>
              <div style={{ marginTop:"20px", padding:"12px 14px", background:"rgba(34,197,94,0.06)", border:"1px solid rgba(34,197,94,0.15)", borderRadius:"10px", fontSize:"13px", color:"#22c55e" }}>
                💵 Vous paierez <strong>{fmt(cartTotal)}</strong> en especes a la reception de votre commande.
              </div>
              <button onClick={() => { if (!addr.nom||!addr.adresse||!addr.telephone){showToast("Remplissez les champs obligatoires","error");return;} setStep(2); }} style={{ width:"100%", marginTop:"16px", background:"linear-gradient(135deg,#6c63ff,#8b83ff)", border:"none", color:"#fff", borderRadius:"12px", padding:"13px", fontSize:"14px", fontWeight:700, cursor:"pointer" }}>Continuer</button>
            </div>
          )}
          {step === 2 && (
            <div style={{ background:"#0d0d14", border:"1px solid rgba(255,255,255,0.07)", borderRadius:"18px", padding:"28px" }}>
              <h3 style={{ fontWeight:700, fontSize:"17px", color:"#f0f0f8", marginBottom:"18px" }}>Confirmation</h3>
              <div style={{ display:"flex", flexDirection:"column", gap:"8px", marginBottom:"16px" }}>
                {cart.map(item => (
                  <div key={item.productId} style={{ display:"flex", justifyContent:"space-between", padding:"10px 12px", background:"rgba(255,255,255,0.02)", borderRadius:"10px", fontSize:"14px" }}>
                    <span style={{ color:"#8888a8" }}>{item.name} x {item.qty}</span>
                    <span style={{ fontWeight:600, color:"#f0f0f8" }}>{fmt(item.price*item.qty)}</span>
                  </div>
                ))}
              </div>
              <div style={{ padding:"12px 14px", background:"rgba(245,158,11,0.06)", border:"1px solid rgba(245,158,11,0.15)", borderRadius:"10px", marginBottom:"14px", fontSize:"13px" }}>
                <div style={{ display:"flex", justifyContent:"space-between", color:"#8888a8", marginBottom:"4px" }}><span>Sous-total</span><span>{fmt(cartSub)}</span></div>
                <div style={{ display:"flex", justifyContent:"space-between" }}><span style={{ color:"#f59e0b" }}>Livraison</span><span style={{ color:"#f59e0b", fontWeight:600 }}>{fmt(cartLiv)}</span></div>
              </div>
              <div style={{ padding:"12px 14px", background:"rgba(34,197,94,0.06)", border:"1px solid rgba(34,197,94,0.15)", borderRadius:"10px", marginBottom:"20px", fontSize:"13px" }}>
                <p style={{ color:"#22c55e", fontWeight:600, marginBottom:"4px" }}>Livraison a :</p>
                <p style={{ color:"#8888a8" }}>{addr.nom} — {addr.adresse}, {addr.quartier} {addr.ville}</p>
                <p style={{ color:"#8888a8" }}>Tel: {addr.telephone}</p>
                <p style={{ color:"#22c55e", marginTop:"8px", fontWeight:600 }}>Paiement : {fmt(cartTotal)} a la livraison</p>
              </div>
              <div style={{ display:"flex", gap:"10px" }}>
                <button onClick={() => setStep(1)} style={{ flex:1, background:"transparent", border:"1px solid rgba(255,255,255,0.08)", color:"#8888a8", borderRadius:"12px", padding:"13px", fontSize:"14px", fontWeight:600, cursor:"pointer" }}>Retour</button>
                <button onClick={handleOrder} disabled={loading} style={{ flex:2, background:loading?"rgba(34,197,94,0.3)":"linear-gradient(135deg,#22c55e,#16a34a)", border:"none", color:"#fff", borderRadius:"12px", padding:"13px", fontSize:"15px", fontWeight:700, cursor:loading?"not-allowed":"pointer", opacity:loading?0.7:1 }}>
                  {loading?"Traitement...":"Confirmer la commande"}
                </button>
              </div>
            </div>
          )}
        </div>
        <div style={{ background:"#0d0d14", border:"1px solid rgba(255,255,255,0.07)", borderRadius:"18px", padding:"20px", alignSelf:"start" }}>
          <h4 style={{ fontWeight:700, fontSize:"15px", color:"#f0f0f8", marginBottom:"14px" }}>Votre commande</h4>
          {cart.map(item => (
            <div key={item.productId} style={{ display:"flex", justifyContent:"space-between", padding:"7px 0", borderBottom:"1px solid rgba(255,255,255,0.05)", fontSize:"12px" }}>
              <span style={{ color:"#8888a8" }}>{item.name} x{item.qty}</span>
              <span style={{ fontWeight:600, color:"#f0f0f8" }}>{fmt(item.price*item.qty)}</span>
            </div>
          ))}
          <div style={{ padding:"7px 0", borderBottom:"1px solid rgba(255,255,255,0.05)", fontSize:"12px", display:"flex", justifyContent:"space-between" }}>
            <span style={{ color:"#8888a8" }}>Livraison</span>
            <span style={{ color:"#f59e0b", fontWeight:600 }}>{fmt(cartLiv)}</span>
          </div>
          <div style={{ display:"flex", justifyContent:"space-between", marginTop:"12px" }}>
            <span style={{ fontWeight:700, color:"#f0f0f8" }}>Total</span>
            <span style={{ fontWeight:900, fontSize:"17px", color:"#f0f0f8" }}>{fmt(cartTotal)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
