import { useApp } from "../context/AppContext";
import { Link, useNavigate, useLocation } from "react-router-dom";
export function Navbar() {
  const { currentUser, logout, cartCount } = useApp();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const link = (to, label) => {
    const active = pathname === to;
    return <Link to={to} style={{ color:active?"#f0f0f8":"#8888a8", fontSize:"14px", fontWeight:active?600:400, padding:"6px 12px", borderRadius:"8px", background:active?"rgba(255,255,255,0.07)":"transparent", textDecoration:"none", transition:"all 0.2s" }}>{label}</Link>;
  };
  return (
    <nav style={{ position:"sticky", top:0, zIndex:300, background:"rgba(6,6,10,0.9)", backdropFilter:"blur(20px)", borderBottom:"1px solid rgba(255,255,255,0.07)", padding:"0 32px", display:"flex", alignItems:"center", height:"62px", gap:"6px" }}>
      <Link to="/" style={{ display:"flex", alignItems:"center", gap:"10px", textDecoration:"none", marginRight:"20px" }}>
        <div style={{ width:32, height:32, borderRadius:"9px", background:"linear-gradient(135deg,#6c63ff,#a78bfa)", display:"flex", alignItems:"center", justifyContent:"center", fontWeight:900, fontSize:"13px", color:"#fff" }}>TI</div>
        <span style={{ fontWeight:900, fontSize:"16px", letterSpacing:"-0.04em", color:"#f0f0f8" }}>TECH<span style={{ color:"#6c63ff" }}>-INSIDE</span></span>
      </Link>
      <div style={{ flex:1, display:"flex", gap:"2px" }}>{link("/", "Accueil")}{link("/shop", "Boutique")}</div>
      <div style={{ display:"flex", alignItems:"center", gap:"8px" }}>
        {currentUser && (<>
          <button onClick={() => navigate("/cart")} style={{ display:"flex", alignItems:"center", gap:"7px", background:"rgba(255,255,255,0.05)", border:"1px solid rgba(255,255,255,0.09)", color:"#f0f0f8", borderRadius:"10px", padding:"7px 14px", fontSize:"13px", fontWeight:500, cursor:"pointer" }}>
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 01-8 0"/></svg>
            Panier
            {cartCount > 0 && <span style={{ background:"#6c63ff", color:"#fff", borderRadius:"50%", width:17, height:17, display:"flex", alignItems:"center", justifyContent:"center", fontSize:"10px", fontWeight:700 }}>{cartCount}</span>}
          </button>
          {currentUser.role === "client" && <button onClick={() => navigate("/orders")} style={{ background:"rgba(255,255,255,0.04)", border:"1px solid rgba(255,255,255,0.08)", color:"#8888a8", borderRadius:"10px", padding:"7px 14px", fontSize:"13px", cursor:"pointer" }}>Commandes</button>}
          {currentUser.role === "vendeur" && <button onClick={() => navigate("/vendeur")} style={{ background:"rgba(108,99,255,0.1)", border:"1px solid rgba(108,99,255,0.22)", color:"#a78bfa", borderRadius:"10px", padding:"7px 14px", fontSize:"13px", fontWeight:600, cursor:"pointer" }}>Dashboard</button>}
          {currentUser.role === "admin" && <button onClick={() => navigate("/admin")} style={{ background:"rgba(108,99,255,0.1)", border:"1px solid rgba(108,99,255,0.22)", color:"#a78bfa", borderRadius:"10px", padding:"7px 14px", fontSize:"13px", fontWeight:600, cursor:"pointer" }}>Admin</button>}
        </>)}
        {currentUser ? (
          <div style={{ display:"flex", alignItems:"center", gap:"8px" }}>
            <div style={{ width:34, height:34, borderRadius:"50%", background:"linear-gradient(135deg,#6c63ff,#a78bfa)", display:"flex", alignItems:"center", justifyContent:"center", fontWeight:700, fontSize:"12px", color:"#fff" }}>{currentUser.avatar}</div>
            <button onClick={() => { logout(); navigate("/"); }} style={{ background:"transparent", border:"1px solid rgba(255,255,255,0.08)", color:"#8888a8", borderRadius:"10px", padding:"7px 14px", fontSize:"13px", cursor:"pointer" }}>Deconnexion</button>
          </div>
        ) : (
          <button onClick={() => navigate("/auth")} style={{ background:"linear-gradient(135deg,#6c63ff,#8b83ff)", border:"none", color:"#fff", borderRadius:"10px", padding:"8px 22px", fontSize:"13px", fontWeight:700, cursor:"pointer", boxShadow:"0 0 18px rgba(108,99,255,0.3)" }}>Connexion</button>
        )}
      </div>
    </nav>
  );
}
