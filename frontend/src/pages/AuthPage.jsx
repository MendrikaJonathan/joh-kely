import { useState } from "react";
import { useApp } from "../context/AppContext";
import { useNavigate } from "react-router-dom";
const I = { width:"100%", background:"rgba(255,255,255,0.04)", border:"1px solid rgba(255,255,255,0.1)", borderRadius:"10px", padding:"12px 16px", color:"#f0f0f8", fontSize:"14px", outline:"none" };
const L = { fontSize:"11px", color:"#8888a8", fontWeight:700, textTransform:"uppercase", letterSpacing:"0.07em", display:"block", marginBottom:"7px" };
export default function AuthPage() {
  const { login, register, showToast } = useApp();
  const navigate = useNavigate();
  const [mode, setMode] = useState("login");
  const [role, setRole] = useState("client");
  const [loading, setLoading] = useState(false);
  const [f, setF] = useState({ email:"", password:"", confirm:"", name:"", shopName:"", phone:"", city:"Antananarivo" });
  const set = k => e => setF(p => ({ ...p, [k]: e.target.value }));
  const submit = async () => {
    if (mode==="register") {
      if (!f.name.trim()) { showToast("Le nom est requis","error"); return; }
      if (f.password !== f.confirm) { showToast("Mots de passe differents","error"); return; }
      if (f.password.length < 6) { showToast("Mot de passe : 6 caracteres minimum","error"); return; }
    }
    setLoading(true);
    let user;
    if (mode==="login") user = await login(f.email, f.password);
    else user = await register({ email:f.email, password:f.password, name:f.name, role, shopName:f.shopName, phone:f.phone, city:f.city });
    setLoading(false);
    if (user) { if (user.role==="admin") navigate("/admin"); else if (user.role==="vendeur") navigate("/vendeur"); else navigate("/"); }
  };
  return (
    <div style={{ minHeight:"calc(100vh - 62px)", display:"flex", alignItems:"center", justifyContent:"center", padding:"40px 20px", background:"radial-gradient(ellipse at 50% 0%,rgba(108,99,255,0.07) 0%,transparent 55%)" }}>
      <div style={{ width:"100%", maxWidth:440 }}>
        <div style={{ textAlign:"center", marginBottom:"36px" }}>
          <div style={{ width:50, height:50, borderRadius:"14px", background:"linear-gradient(135deg,#6c63ff,#a78bfa)", display:"flex", alignItems:"center", justifyContent:"center", margin:"0 auto 14px", fontWeight:900, fontSize:"18px", color:"#fff" }}>TI</div>
          <h1 style={{ fontSize:"24px", fontWeight:900, letterSpacing:"-0.04em", color:"#f0f0f8", marginBottom:"4px" }}>TECH-INSIDE</h1>
          <p style={{ color:"#48485a", fontSize:"13px" }}>Madagascar</p>
        </div>
        <div style={{ background:"#0d0d14", border:"1px solid rgba(255,255,255,0.07)", borderRadius:"20px", padding:"30px" }}>
          <div style={{ display:"flex", background:"rgba(255,255,255,0.03)", borderRadius:"10px", padding:"4px", marginBottom:"26px" }}>
            {["login","register"].map(m => (
              <button key={m} onClick={() => setMode(m)} style={{ flex:1, padding:"9px", borderRadius:"8px", border:"none", cursor:"pointer", background:mode===m?"rgba(108,99,255,0.18)":"transparent", color:mode===m?"#a78bfa":"#48485a", fontWeight:mode===m?700:400, fontSize:"13px", fontFamily:"'Outfit',sans-serif" }}>
                {m==="login"?"Connexion":"Inscription"}
              </button>
            ))}
          </div>
          <div style={{ display:"flex", flexDirection:"column", gap:"14px" }}>
            {mode==="register" && <>
              <div><span style={L}>Nom complet</span><input style={I} placeholder="Jean Rakoto" value={f.name} onChange={set("name")} /></div>
              <div><span style={L}>Type de compte</span>
                <div style={{ display:"flex", gap:"8px", background:"rgba(255,255,255,0.02)", borderRadius:"10px", padding:"4px" }}>
                  {["client","vendeur"].map(r => (
                    <button key={r} onClick={() => setRole(r)} style={{ flex:1, padding:"9px", borderRadius:"8px", border:"none", cursor:"pointer", background:role===r?"rgba(108,99,255,0.18)":"transparent", color:role===r?"#a78bfa":"#48485a", fontWeight:role===r?700:400, fontSize:"13px", fontFamily:"'Outfit',sans-serif" }}>
                      {r==="client"?"Client":"Vendeur"}
                    </button>
                  ))}
                </div>
              </div>
              {role==="vendeur" && <>
                <div><span style={L}>Nom de la boutique</span><input style={I} placeholder="Ma Boutique Tech" value={f.shopName} onChange={set("shopName")} /></div>
                <div><span style={L}>Telephone</span><input style={I} placeholder="+261 34 00 000 00" value={f.phone} onChange={set("phone")} /></div>
                <div style={{ background:"rgba(108,99,255,0.06)", border:"1px solid rgba(108,99,255,0.15)", borderRadius:"10px", padding:"12px 14px", fontSize:"12px", color:"#a78bfa", lineHeight:1.6 }}>
                  7 jours d essai gratuit. Ensuite, abonnement de 100 000 Ar/mois a regler directement aupres de l administration.
                </div>
              </>}
              <div><span style={L}>Ville</span><input style={I} placeholder="Antananarivo" value={f.city} onChange={set("city")} /></div>
            </>}
            <div><span style={L}>Email</span><input style={I} placeholder="email@exemple.mg" type="email" value={f.email} onChange={set("email")} /></div>
            <div><span style={L}>Mot de passe</span><input style={I} placeholder="••••••••" type="password" value={f.password} onChange={set("password")} /></div>
            {mode==="register" && <div><span style={L}>Confirmer</span><input style={I} placeholder="••••••••" type="password" value={f.confirm} onChange={set("confirm")} /></div>}
          </div>
          <button onClick={submit} disabled={loading} style={{ width:"100%", marginTop:"22px", background:loading?"rgba(108,99,255,0.3)":"linear-gradient(135deg,#6c63ff,#8b83ff)", border:"none", color:"#fff", borderRadius:"12px", padding:"14px", fontSize:"15px", fontWeight:700, cursor:loading?"not-allowed":"pointer", fontFamily:"'Outfit',sans-serif" }}>
            {loading?"Traitement...":mode==="login"?"Se connecter":"Creer mon compte"}
          </button>
        </div>
      </div>
    </div>
  );
}
