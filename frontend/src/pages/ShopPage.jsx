import { useEffect, useState } from "react";
import { useApp } from "../context/AppContext";
import { api } from "../api";
import { ProductCard } from "../components/ProductCard";

export default function ShopPage() {
  const { searchQuery, setSearchQuery, filterCategory, setFilterCategory } = useApp();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { api.getCategories().then(setCategories).catch(()=>{}); }, []);
  useEffect(() => {
    setLoading(true);
    const p = {};
    if (searchQuery) p.search = searchQuery;
    if (filterCategory !== "Tous") p.category = filterCategory;
    api.getProducts(p).then(setProducts).finally(() => setLoading(false));
  }, [searchQuery, filterCategory]);

  const inp = { background:"rgba(255,255,255,0.04)", border:"1px solid rgba(255,255,255,0.09)", borderRadius:"10px", padding:"10px 16px", color:"#f0f0f8", fontSize:"14px", outline:"none", width:"280px" };

  return (
    <div style={{ padding:"40px 48px", maxWidth:"1280px", margin:"0 auto" }}>
      <div style={{ marginBottom:"28px" }}>
        <h1 style={{ fontSize:"30px", fontWeight:900, letterSpacing:"-0.04em", color:"#f0f0f8" }}>Boutique</h1>
        <p style={{ color:"#48485a", fontSize:"13px", marginTop:"4px" }}>{products.length} produit{products.length!==1?"s":""}</p>
      </div>
      <div style={{ display:"flex", gap:"12px", marginBottom:"26px", flexWrap:"wrap", alignItems:"center" }}>
        <input style={inp} placeholder="Rechercher..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)} />
        <div style={{ display:"flex", gap:"6px", flexWrap:"wrap" }}>
          {["Tous",...categories].map(c => (
            <button key={c} onClick={() => setFilterCategory(c)} style={{ padding:"8px 15px", borderRadius:"8px", cursor:"pointer", fontSize:"13px", fontWeight:500, background:filterCategory===c?"rgba(108,99,255,0.15)":"transparent", border:filterCategory===c?"1px solid rgba(108,99,255,0.3)":"1px solid rgba(255,255,255,0.07)", color:filterCategory===c?"#a78bfa":"#8888a8", fontFamily:"'Outfit',sans-serif" }}>{c}</button>
          ))}
        </div>
      </div>
      {loading ? <div style={{ textAlign:"center", padding:"80px", color:"#48485a" }}>Chargement...</div>
        : products.length === 0 ? <div style={{ textAlign:"center", padding:"80px" }}><p style={{ color:"#48485a", fontSize:"16px" }}>Aucun produit trouve</p></div>
        : <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(235px,1fr))", gap:"15px" }}>{products.map(p => <ProductCard key={p.id} product={p} />)}</div>
      }
    </div>
  );
}
