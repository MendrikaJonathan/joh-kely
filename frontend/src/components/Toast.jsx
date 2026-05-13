import { useApp } from "../context/AppContext";
export function Toast() {
  const { toast } = useApp();
  if (!toast) return null;
  const c = { success:["#22c55e","rgba(34,197,94,0.12)","rgba(34,197,94,0.3)"], error:["#ef4444","rgba(239,68,68,0.12)","rgba(239,68,68,0.3)"], info:["#38bdf8","rgba(56,189,248,0.12)","rgba(56,189,248,0.3)"], warn:["#f59e0b","rgba(245,158,11,0.12)","rgba(245,158,11,0.3)"] }[toast.type] || ["#22c55e","rgba(34,197,94,0.12)","rgba(34,197,94,0.3)"];
  return (
    <div style={{ position:"fixed", bottom:28, right:28, zIndex:9999, background:"#0d0d14", border:"1px solid "+c[2], padding:"14px 20px", borderRadius:"14px", fontFamily:"'Outfit',sans-serif", fontWeight:500, fontSize:"14px", boxShadow:"0 8px 40px rgba(0,0,0,0.6)", animation:"toastIn 0.3s ease", display:"flex", alignItems:"center", gap:"10px", maxWidth:"380px", color:"#f0f0f8" }}>
      <span style={{ width:8, height:8, borderRadius:"50%", background:c[0], flexShrink:0 }} />
      {toast.msg}
    </div>
  );
}
