import { useState } from "react";
import { useApp, fmt } from "../context/AppContext";
import { useNavigate } from "react-router-dom";
export function ProductCard({ product }) {
  const { addToCart, currentUser } = useApp();
  const navigate = useNavigate();
  const [hov, setHov] = useState(false);
  const disc = product.originalPrice > product.price ? Math.round((1-product.price/product.originalPrice)*100) : 0;
  return (
    <div onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)}
      style={{ background:hov?"#11111a":"#0d0d14", border:"1px solid "+(hov?"rgba(108,99,255,0.32)":"rgba(255,255,255,0.07)"), borderRadius:"18px", overflow:"hidden", transition:"all 0.25s", transform:hov?"translateY(-3px)":"none", boxShadow:hov?"0 14px 44px rgba(0,0,0,0.45)":"none", display:"flex", flexDirection:"column", cursor:"pointer" }}>
      <div onClick={() => navigate("/product/"+product.id)} style={{ height:195, background:"#13131e", position:"relative", overflow:"hidden" }}>
        {product.image ? <img src={product.image} alt={product.name} style={{ width:"100%", height:"100%", objectFit:"cover", transition:"transform 0.4s", transform:hov?"scale(1.06)":"scale(1)" }} /> : <div style={{ height:"100%", display:"flex", alignItems:"center", justifyContent:"center", color:"#2a2a3a", fontSize:"13px" }}>Aucune image</div>}
        {disc > 0 && <div style={{ position:"absolute", top:12, right:12, background:"#ef4444", color:"#fff", fontSize:"11px", fontWeight:700, padding:"3px 8px", borderRadius:"6px" }}>-{disc}%</div>}
        {product.stock<=5 && product.stock>0 && <div style={{ position:"absolute", top:12, left:12, background:"rgba(245,158,11,0.92)", color:"#000", fontSize:"10px", fontWeight:700, padding:"3px 8px", borderRadius:"6px" }}>Stock limite</div>}
        {product.stock===0 && <div style={{ position:"absolute", inset:0, background:"rgba(0,0,0,0.62)", display:"flex", alignItems:"center", justifyContent:"center" }}><span style={{ color:"#8888a8", fontSize:"13px", fontWeight:600 }}>Rupture de stock</span></div>}
      </div>
      <div style={{ padding:"15px", flex:1, display:"flex", flexDirection:"column" }}>
        {product.category && <span style={{ fontSize:"10px", fontWeight:700, color:"#6c63ff", textTransform:"uppercase", letterSpacing:"0.08em", marginBottom:"5px", display:"block" }}>{product.category}</span>}
        <h3 onClick={() => navigate("/product/"+product.id)} style={{ fontSize:"14px", fontWeight:600, color:"#f0f0f8", marginBottom:"5px", lineHeight:1.35, flex:1 }}>{product.name}</h3>
        {product.description && <p style={{ fontSize:"12px", color:"#48485a", marginBottom:"11px", lineHeight:1.45 }}>{product.description.slice(0,55)}{product.description.length>55?"...":""}</p>}
        <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginTop:"auto" }}>
          <div>
            <span style={{ fontSize:"17px", fontWeight:800, color:"#f0f0f8" }}>{fmt(product.price)}</span>
            {disc>0 && <span style={{ fontSize:"11px", color:"#48485a", textDecoration:"line-through", marginLeft:"6px" }}>{fmt(product.originalPrice)}</span>}
          </div>
          <button onClick={e => { e.stopPropagation(); currentUser ? addToCart(product) : navigate("/auth"); }} disabled={product.stock===0}
            style={{ background:product.stock===0?"rgba(255,255,255,0.04)":"linear-gradient(135deg,#6c63ff,#8b83ff)", border:"none", color:product.stock===0?"#48485a":"#fff", borderRadius:"9px", padding:"8px 15px", fontSize:"12px", fontWeight:600, cursor:product.stock===0?"not-allowed":"pointer" }}>
            {product.stock===0?"Indispo":"Ajouter"}
          </button>
        </div>
      </div>
    </div>
  );
}
