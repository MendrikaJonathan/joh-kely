import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useApp, fmt } from "../context/AppContext";
import { api } from "../api";

export default function ProductDetailPage() {
  const { id } = useParams();
  const { addToCart, currentUser } = useApp();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [qty, setQty] = useState(1);

  useEffect(() => { api.getProduct(id).then(setProduct).catch(() => navigate("/shop")); }, [id]);
  if (!product) return <div style={{ padding:"80px", textAlign:"center", color:"#48485a" }}>Chargement...</div>;

  const disc = product.originalPrice > product.price ? Math.round((1-product.price/product.originalPrice)*100) : 0;

  return (
    <div style={{ padding:"40px 48px", maxWidth:"1100px", margin:"0 auto" }}>
      <button onClick={() => navigate("/shop")} style={{ background:"transparent", border:"1px solid rgba(255,255,255,0.08)", color:"#8888a8", borderRadius:"10px", padding:"8px 18px", fontSize:"13px", cursor:"pointer", marginBottom:"30px" }}>← Retour boutique</button>
      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:"44px", alignItems:"start" }}>
        <div style={{ background:"#0d0d14", borderRadius:"20px", height:"400px", border:"1px solid rgba(255,255,255,0.07)", overflow:"hidden", position:"relative" }}>
          {product.image ? <img src={product.image} alt={product.name} style={{ width:"100%", height:"100%", objectFit:"cover" }} /> : <div style={{ height:"100%", display:"flex", alignItems:"center", justifyContent:"center", color:"#2a2a3a", fontSize:"14px" }}>Aucune image</div>}
          {disc > 0 && <div style={{ position:"absolute", top:16, right:16, background:"#ef4444", color:"#fff", fontSize:"13px", fontWeight:700, padding:"4px 12px", borderRadius:"8px" }}>-{disc}%</div>}
        </div>
        <div>
          {product.category && <span style={{ fontSize:"11px", fontWeight:700, color:"#6c63ff", textTransform:"uppercase", letterSpacing:"0.08em" }}>{product.category}</span>}
          <h1 style={{ fontSize:"28px", fontWeight:800, letterSpacing:"-0.03em", color:"#f0f0f8", margin:"10px 0 14px", lineHeight:1.2 }}>{product.name}</h1>
          {product.brand && <p style={{ color:"#48485a", fontSize:"13px", marginBottom:"12px" }}>Marque : <strong style={{ color:"#8888a8" }}>{product.brand}</strong></p>}
          <p style={{ color:"#8888a8", lineHeight:1.75, marginBottom:"26px", fontSize:"15px" }}>{product.description}</p>
          <div style={{ display:"flex", alignItems:"baseline", gap:"12px", marginBottom:"10px" }}>
            <span style={{ fontSize:"34px", fontWeight:900, color:"#f0f0f8", letterSpacing:"-0.03em" }}>{fmt(product.price)}</span>
            {disc > 0 && <span style={{ color:"#48485a", textDecoration:"line-through", fontSize:"18px" }}>{fmt(product.originalPrice)}</span>}
          </div>
          {product.condition && <p style={{ fontSize:"12px", color:"#8888a8", marginBottom:"6px" }}>Etat : <span style={{ color:"#22c55e", fontWeight:600 }}>{product.condition}</span></p>}
          <p style={{ fontSize:"13px", color:product.stock>0?"#22c55e":"#ef4444", fontWeight:500, marginBottom:"26px" }}>
            {product.stock>0?"En stock ("+product.stock+" disponible"+(product.stock>1?"s":"")+")" :"Rupture de stock"}
          </p>
          <div style={{ marginBottom:"16px", padding:"12px 14px", background:"rgba(34,197,94,0.06)", border:"1px solid rgba(34,197,94,0.15)", borderRadius:"10px", fontSize:"13px", color:"#22c55e" }}>
            💵 Paiement a la livraison — Payez quand vous recevez votre commande
          </div>
          <div style={{ display:"flex", gap:"12px", alignItems:"center", marginBottom:"28px" }}>
            <div style={{ display:"flex", alignItems:"center", background:"rgba(255,255,255,0.04)", border:"1px solid rgba(255,255,255,0.08)", borderRadius:"10px", overflow:"hidden" }}>
              <button onClick={() => setQty(q => Math.max(1,q-1))} style={{ background:"transparent", border:"none", color:"#f0f0f8", padding:"10px 16px", fontSize:"18px", cursor:"pointer" }}>-</button>
              <span style={{ padding:"10px 16px", fontWeight:700, color:"#f0f0f8", minWidth:"44px", textAlign:"center", fontSize:"15px" }}>{qty}</span>
              <button onClick={() => setQty(q => Math.min(product.stock,q+1))} style={{ background:"transparent", border:"none", color:"#f0f0f8", padding:"10px 16px", fontSize:"18px", cursor:"pointer" }}>+</button>
            </div>
            <button onClick={() => { if (currentUser) addToCart(product,qty); else navigate("/auth"); }} disabled={product.stock===0}
              style={{ flex:1, background:product.stock===0?"rgba(255,255,255,0.04)":"linear-gradient(135deg,#6c63ff,#8b83ff)", border:"none", color:product.stock===0?"#48485a":"#fff", borderRadius:"12px", padding:"14px", fontSize:"15px", fontWeight:700, cursor:product.stock===0?"not-allowed":"pointer", boxShadow:product.stock===0?"none":"0 0 22px rgba(108,99,255,0.3)" }}>
              {product.stock===0?"Indisponible":"Ajouter au panier"}
            </button>
          </div>
          {product.warranty && <p style={{ fontSize:"12px", color:"#8888a8" }}>Garantie : {product.warranty}</p>}
        </div>
      </div>
    </div>
  );
}
