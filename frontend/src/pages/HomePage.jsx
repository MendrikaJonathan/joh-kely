import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../api";
import { fmt, useApp } from "../context/AppContext";
import { ProductCard } from "../components/ProductCard";

export default function HomePage() {
  const navigate = useNavigate();
  const { currentUser } = useApp();
  const [products, setProducts] = useState([]);

  useEffect(() => { api.getProducts().then(d => setProducts(d.slice(0,8))).catch(()=>{}); }, []);

  return (
    <div>
      <section style={{ padding:"80px 48px 90px", maxWidth:"1280px", margin:"0 auto", position:"relative" }}>
        <div style={{ position:"absolute", top:0, left:"50%", transform:"translateX(-50%)", width:"700px", height:"400px", background:"radial-gradient(ellipse,rgba(108,99,255,0.07) 0%,transparent 70%)", pointerEvents:"none" }} />
        <div style={{ maxWidth:660, position:"relative" }}>
          <div style={{ display:"inline-flex", alignItems:"center", gap:"8px", background:"rgba(108,99,255,0.09)", border:"1px solid rgba(108,99,255,0.2)", borderRadius:"20px", padding:"6px 14px", marginBottom:"24px" }}>
            <span style={{ width:6, height:6, borderRadius:"50%", background:"#6c63ff", display:"inline-block", animation:"pulse 2s infinite" }} />
            <span style={{ fontSize:"12px", color:"#a78bfa", fontWeight:600, letterSpacing:"0.04em" }}>Plateforme e-commerce — Madagascar</span>
          </div>
          <h1 style={{ fontSize:"clamp(38px,6vw,70px)", fontWeight:900, letterSpacing:"-0.05em", lineHeight:1.05, color:"#f0f0f8", marginBottom:"22px" }}>
            La tech,<br />
            <span style={{ background:"linear-gradient(135deg,#6c63ff,#a78bfa,#38bdf8)", WebkitBackgroundClip:"text", WebkitTextFillColor:"transparent" }}>livree chez vous</span>
          </h1>
          <p style={{ fontSize:"17px", color:"#8888a8", lineHeight:1.7, marginBottom:"36px", maxWidth:480 }}>
            Des milliers de produits vendus par des marchands malgaches certifies. Paiement a la livraison, partout a Madagascar.
          </p>
          <div style={{ display:"flex", gap:"12px", flexWrap:"wrap" }}>
            <button onClick={() => navigate("/shop")} style={{ background:"linear-gradient(135deg,#6c63ff,#8b83ff)", border:"none", color:"#fff", borderRadius:"12px", padding:"14px 32px", fontSize:"15px", fontWeight:700, cursor:"pointer", boxShadow:"0 0 30px rgba(108,99,255,0.3)" }}>Explorer la boutique</button>
            {!currentUser && <button onClick={() => navigate("/auth")} style={{ background:"transparent", border:"1px solid rgba(255,255,255,0.12)", color:"#8888a8", borderRadius:"12px", padding:"14px 28px", fontSize:"15px", fontWeight:500, cursor:"pointer" }}>Devenir vendeur</button>}
          </div>
          <div style={{ display:"flex", gap:"36px", marginTop:"54px" }}>
            {[["Livraison","5 000 a 10 000 Ar"],["Paiement","A la livraison"],["Vendeurs","Verifies Madagascar"]].map(([k,v]) => (
              <div key={k}><div style={{ fontSize:"14px", fontWeight:700, color:"#f0f0f8" }}>{v}</div><div style={{ fontSize:"12px", color:"#48485a", marginTop:"2px" }}>{k}</div></div>
            ))}
          </div>
        </div>
      </section>

      <section style={{ padding:"0 48px 50px", maxWidth:"1280px", margin:"0 auto" }}>
        <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:"14px" }}>
          {[{icon:"🚚",title:"Livraison Madagascar",desc:"5 000 Ar pour commandes > 100 000 Ar, 7 000 Ar jusqu a 100 000 Ar, 10 000 Ar sinon"},{icon:"💵",title:"Paiement a la livraison",desc:"Payez en especes lors de la reception de votre colis"},{icon:"🛡️",title:"Vendeurs verifies",desc:"Tous nos vendeurs sont enregistres et verifies a Madagascar"}].map(c => (
            <div key={c.title} style={{ background:"#0d0d14", border:"1px solid rgba(255,255,255,0.07)", borderRadius:"16px", padding:"20px 22px", display:"flex", gap:"14px", alignItems:"flex-start" }}>
              <span style={{ fontSize:"24px", flexShrink:0 }}>{c.icon}</span>
              <div><p style={{ fontWeight:700, fontSize:"14px", color:"#f0f0f8", marginBottom:"4px" }}>{c.title}</p><p style={{ fontSize:"12px", color:"#48485a", lineHeight:1.5 }}>{c.desc}</p></div>
            </div>
          ))}
        </div>
      </section>

      <section style={{ padding:"0 48px 80px", maxWidth:"1280px", margin:"0 auto" }}>
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:"24px" }}>
          <div>
            <h2 style={{ fontSize:"22px", fontWeight:800, letterSpacing:"-0.03em", color:"#f0f0f8" }}>Produits disponibles</h2>
            <p style={{ fontSize:"13px", color:"#48485a", marginTop:"4px" }}>{products.length} article{products.length!==1?"s":""}</p>
          </div>
          <button onClick={() => navigate("/shop")} style={{ background:"transparent", border:"1px solid rgba(255,255,255,0.09)", color:"#8888a8", borderRadius:"10px", padding:"8px 18px", fontSize:"13px", cursor:"pointer" }}>Voir tout</button>
        </div>
        {products.length === 0
          ? <div style={{ background:"#0d0d14", border:"1px solid rgba(255,255,255,0.07)", borderRadius:"20px", padding:"60px 40px", textAlign:"center" }}>
              <div style={{ fontSize:"36px", marginBottom:"14px" }}>📦</div>
              <h3 style={{ fontSize:"18px", fontWeight:700, color:"#f0f0f8", marginBottom:"8px" }}>Aucun produit pour l instant</h3>
              <p style={{ color:"#48485a", marginBottom:"20px", fontSize:"14px" }}>Les vendeurs n ont pas encore publie de produits.</p>
              {!currentUser && <button onClick={() => navigate("/auth")} style={{ background:"linear-gradient(135deg,#6c63ff,#8b83ff)", border:"none", color:"#fff", borderRadius:"10px", padding:"11px 26px", fontSize:"14px", fontWeight:600, cursor:"pointer" }}>Devenir vendeur</button>}
            </div>
          : <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(235px,1fr))", gap:"15px" }}>
              {products.map(p => <ProductCard key={p.id} product={p} />)}
            </div>
        }
      </section>
    </div>
  );
}
