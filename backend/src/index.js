require("dotenv").config();
const express = require("express");
const cors = require("cors");
const multer = require("multer");
const path = require("path");
const fs = require("fs");

const app = express();
app.use(cors());
app.use(express.json());

// ── MODE : Supabase OU JSON local (fallback) ──────────────────────────────────
const USE_SUPABASE = !!(process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_KEY &&
  process.env.SUPABASE_URL !== "https://VOTRE_PROJECT_ID.supabase.co");

let supabase = null;
if (USE_SUPABASE) {
  const { createClient } = require("@supabase/supabase-js");
  supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_KEY, {
    auth: { autoRefreshToken: false, persistSession: false }
  });
  console.log("Mode : Supabase Cloud");
} else {
  console.log("Mode : JSON local (configurez .env pour activer Supabase)");
}

// ── JSON LOCAL FALLBACK ───────────────────────────────────────────────────────
const DATA = path.join(__dirname, "../data");
const UPLOADS = path.join(__dirname, "../uploads");
[DATA, UPLOADS].forEach(d => { if (!fs.existsSync(d)) fs.mkdirSync(d, { recursive: true }); });

const DB = {};
function loadDB(name, def) {
  const f = path.join(DATA, name + ".json");
  if (!fs.existsSync(f)) { DB[name] = def; return; }
  try { DB[name] = JSON.parse(fs.readFileSync(f, "utf8")); } catch { DB[name] = def; }
}
function saveDB(name) {
  fs.writeFileSync(path.join(DATA, name + ".json"), JSON.stringify(DB[name], null, 2));
}

if (!USE_SUPABASE) {
  app.use("/uploads", express.static(UPLOADS));
  loadDB("users", [{ id:1, email:"admin@techinside.mg", password:"Admin@2024", name:"Admin TECH-INSIDE", role:"admin", avatar:"AD", shop_name:"", phone:"", city:"Antananarivo", banned:false, created_at:new Date().toISOString() }]);
  loadDB("products", []);
  loadDB("orders", []);
  loadDB("payments", []);
}

let nextUid = !USE_SUPABASE && DB.users ? Math.max(...DB.users.map(u => u.id), 1) + 1 : 2;
let nextPid = !USE_SUPABASE && DB.products && DB.products.length > 0 ? Math.max(...DB.products.map(p => p.id)) + 1 : 1;

// ── UPLOAD IMAGE ──────────────────────────────────────────────────────────────
const memStorage = multer.memoryStorage();
const diskStorage = multer.diskStorage({
  destination: UPLOADS,
  filename: (req, file, cb) => cb(null, Date.now() + "-" + Math.round(Math.random()*1e9) + path.extname(file.originalname)),
});
const upload = multer({ storage: USE_SUPABASE ? memStorage : diskStorage, limits: { fileSize: 10*1024*1024 } });

app.post("/api/upload", upload.single("image"), async (req, res) => {
  if (!req.file) return res.status(400).json({ error: "Aucun fichier" });
  if (USE_SUPABASE) {
    const ext = path.extname(req.file.originalname) || ".jpg";
    const filename = `${Date.now()}-${Math.round(Math.random()*1e9)}${ext}`;
    const { error } = await supabase.storage.from("products").upload(filename, req.file.buffer, { contentType: req.file.mimetype });
    if (error) return res.status(500).json({ error: "Upload Storage: " + error.message });
    const { data } = supabase.storage.from("products").getPublicUrl(filename);
    res.json({ url: data.publicUrl });
  } else {
    res.json({ url: `http://localhost:5000/uploads/${req.file.filename}` });
  }
});

// ── NORMALISATION champs Supabase <-> Frontend ────────────────────────────────
function toFront(u) {
  if (!u) return null;
  const { password, ...safe } = u;
  return {
    ...safe,
    shopName: u.shop_name || u.shopName || "",
    id: u.id,
  };
}
function productToFront(p) {
  if (!p) return null;
  return { ...p, vendeurId: p.vendeur_id || p.vendeurId, originalPrice: p.original_price || p.originalPrice || 0 };
}
function orderToFront(o) {
  if (!o) return null;
  return { ...o, clientId: o.client_id || o.clientId, clientName: o.client_name || o.clientName };
}

// ── HELPER ABONNEMENT ─────────────────────────────────────────────────────────
async function vendeurStatus(user) {
  if (!user || user.role !== "vendeur") return null;
  const createdAt = new Date(user.created_at || user.createdAt || Date.now());
  const days = Math.floor((Date.now() - createdAt.getTime()) / 86400000);
  const trialOver = days >= 7;
  let hasPaid = false;
  if (USE_SUPABASE) {
    const { data } = await supabase.from("payments").select("id").eq("user_id", user.id).eq("status", "valide").limit(1);
    hasPaid = !!(data && data.length > 0);
  } else {
    hasPaid = !!(DB.payments || []).find(p => p.user_id === user.id && p.status === "valide");
  }
  return { trialOver, paid: hasPaid, canSell: !trialOver || hasPaid, trialDaysLeft: Math.max(0, 7 - days) };
}

async function enrichUser(u) {
  const vs = await vendeurStatus(u);
  return { ...toFront(u), vendeurStatus: vs };
}

// ── AUTH ──────────────────────────────────────────────────────────────────────
app.post("/api/auth/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ error: "Email et mot de passe requis" });
    let user;
    if (USE_SUPABASE) {
      const { data, error } = await supabase.from("users").select("*").ilike("email", email.trim()).limit(10);
      if (error) return res.status(500).json({ error: "Erreur base de donnees: " + error.message });
      user = (data || []).find(u => u.password === password);
    } else {
      user = (DB.users || []).find(u => u.email.toLowerCase() === email.toLowerCase().trim() && u.password === password);
    }
    if (!user) return res.status(401).json({ error: "Email ou mot de passe incorrect" });
    if (user.banned) return res.status(403).json({ error: "Compte suspendu" });
    res.json({ user: await enrichUser(user) });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.post("/api/auth/register", async (req, res) => {
  try {
    const { email, password, name, role = "client", shopName, phone, city } = req.body;
    if (!email || !password || !name) return res.status(400).json({ error: "Nom, email et mot de passe requis" });
    if (password.length < 6) return res.status(400).json({ error: "Mot de passe : 6 caracteres minimum" });
    const emailLower = email.toLowerCase().trim();
    const avatar = name.trim().split(" ").map(n => n[0] || "").join("").slice(0, 2).toUpperCase() || "U";

    if (USE_SUPABASE) {
      const { data: existing } = await supabase.from("users").select("id").ilike("email", emailLower).limit(1);
      if (existing && existing.length > 0) return res.status(400).json({ error: "Cet email est deja utilise" });
      const { data: newUser, error } = await supabase
        .from("users")
        .insert({ email: emailLower, password, name: name.trim(), role, avatar, shop_name: shopName || "", phone: phone || "", city: city || "Antananarivo", banned: false })
        .select().single();
      if (error) return res.status(500).json({ error: "Inscription impossible: " + error.message });
      res.status(201).json({ user: await enrichUser(newUser) });
    } else {
      if ((DB.users || []).find(u => u.email.toLowerCase() === emailLower))
        return res.status(400).json({ error: "Cet email est deja utilise" });
      const newUser = { id: nextUid++, email: emailLower, password, name: name.trim(), role, avatar, shop_name: shopName || "", shopName: shopName || "", phone: phone || "", city: city || "Antananarivo", banned: false, created_at: new Date().toISOString() };
      DB.users.push(newUser);
      saveDB("users");
      res.status(201).json({ user: await enrichUser(newUser) });
    }
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ── USERS ─────────────────────────────────────────────────────────────────────
app.get("/api/users", async (req, res) => {
  try {
    let users;
    if (USE_SUPABASE) {
      const { data, error } = await supabase.from("users").select("*").order("created_at", { ascending: false });
      if (error) return res.status(500).json({ error: error.message });
      users = data;
    } else {
      users = DB.users || [];
    }
    const result = await Promise.all(users.map(enrichUser));
    res.json(result);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.patch("/api/users/:id/ban", async (req, res) => {
  try {
    let user, updated;
    if (USE_SUPABASE) {
      const { data } = await supabase.from("users").select("*").eq("id", req.params.id).single();
      if (!data) return res.status(404).json({ error: "Non trouve" });
      const { data: u, error } = await supabase.from("users").update({ banned: !data.banned }).eq("id", req.params.id).select().single();
      if (error) return res.status(500).json({ error: error.message });
      updated = u;
    } else {
      user = (DB.users || []).find(u => u.id === parseInt(req.params.id));
      if (!user) return res.status(404).json({ error: "Non trouve" });
      user.banned = !user.banned;
      saveDB("users");
      updated = user;
    }
    res.json(await enrichUser(updated));
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ── PAIEMENTS ─────────────────────────────────────────────────────────────────
app.get("/api/payments", async (req, res) => {
  try {
    const { userId } = req.query;
    if (USE_SUPABASE) {
      let q = supabase.from("payments").select("*").order("created_at", { ascending: false });
      if (userId) q = q.eq("user_id", userId);
      const { data, error } = await q;
      if (error) return res.status(500).json({ error: error.message });
      res.json(data || []);
    } else {
      let pays = DB.payments || [];
      if (userId) pays = pays.filter(p => p.user_id === parseInt(userId));
      res.json(pays);
    }
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.post("/api/payments", async (req, res) => {
  try {
    const { userId, amount, note } = req.body;
    if (!userId) return res.status(400).json({ error: "userId requis" });
    const validUntil = new Date(Date.now() + 30*86400000).toISOString();
    const pay = { user_id: parseInt(userId), amount: amount || 100000, note: note || "Abonnement mensuel 100 000 Ar", status: "valide", valid_until: validUntil, created_at: new Date().toISOString() };
    if (USE_SUPABASE) {
      const { data, error } = await supabase.from("payments").insert(pay).select().single();
      if (error) return res.status(500).json({ error: error.message });
      res.status(201).json(data);
    } else {
      const newPay = { id: (DB.payments || []).length + 1, ...pay };
      (DB.payments = DB.payments || []).push(newPay);
      saveDB("payments");
      res.status(201).json(newPay);
    }
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.patch("/api/payments/:id/status", async (req, res) => {
  try {
    if (USE_SUPABASE) {
      const { data, error } = await supabase.from("payments").update({ status: req.body.status }).eq("id", req.params.id).select().single();
      if (error) return res.status(500).json({ error: error.message });
      res.json(data);
    } else {
      const p = (DB.payments || []).find(x => x.id === parseInt(req.params.id));
      if (!p) return res.status(404).json({ error: "Non trouve" });
      p.status = req.body.status;
      saveDB("payments");
      res.json(p);
    }
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ── PRODUITS ──────────────────────────────────────────────────────────────────
app.get("/api/products", async (req, res) => {
  try {
    const { search, category, vendeurId } = req.query;
    let products;
    if (USE_SUPABASE) {
      let q = supabase.from("products").select("*").order("created_at", { ascending: false });
      if (search) q = q.or(`name.ilike.%${search}%,description.ilike.%${search}%,category.ilike.%${search}%`);
      if (category && category !== "Tous") q = q.eq("category", category);
      if (vendeurId) q = q.eq("vendeur_id", parseInt(vendeurId));
      const { data, error } = await q;
      if (error) return res.status(500).json({ error: error.message });
      products = data || [];
    } else {
      products = DB.products || [];
      if (search) { const q = search.toLowerCase(); products = products.filter(p => (p.name||"").toLowerCase().includes(q)||(p.description||"").toLowerCase().includes(q)||(p.category||"").toLowerCase().includes(q)); }
      if (category && category !== "Tous") products = products.filter(p => p.category === category);
      if (vendeurId) products = products.filter(p => (p.vendeur_id||p.vendeurId) === parseInt(vendeurId));
    }
    res.json(products.map(productToFront));
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.get("/api/products/:id", async (req, res) => {
  try {
    let p;
    if (USE_SUPABASE) {
      const { data, error } = await supabase.from("products").select("*").eq("id", req.params.id).single();
      if (error || !data) return res.status(404).json({ error: "Produit non trouve" });
      p = data;
    } else {
      p = (DB.products || []).find(x => x.id === parseInt(req.params.id));
      if (!p) return res.status(404).json({ error: "Produit non trouve" });
    }
    res.json(productToFront(p));
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.post("/api/products", async (req, res) => {
  try {
    const { name, price, vendeurId, originalPrice, ...rest } = req.body;
    if (!name || !price) return res.status(400).json({ error: "Nom et prix requis" });
    if (vendeurId) {
      let vendor;
      if (USE_SUPABASE) { const { data } = await supabase.from("users").select("*").eq("id", vendeurId).single(); vendor = data; }
      else { vendor = (DB.users||[]).find(u => u.id === parseInt(vendeurId)); }
      if (vendor) { const vs = await vendeurStatus(vendor); if (vs && !vs.canSell) return res.status(403).json({ error: "Abonnement expire — contactez l administration" }); }
    }
    if (USE_SUPABASE) {
      const { data, error } = await supabase.from("products").insert({ name, price: parseFloat(price), original_price: parseFloat(originalPrice)||0, vendeur_id: vendeurId?parseInt(vendeurId):null, sold:0, rating:0, reviews:0, ...rest }).select().single();
      if (error) return res.status(500).json({ error: error.message });
      res.status(201).json(productToFront(data));
    } else {
      const p = { id: nextPid++, name, price: parseFloat(price), original_price: parseFloat(originalPrice)||0, originalPrice: parseFloat(originalPrice)||0, vendeur_id: vendeurId?parseInt(vendeurId):null, vendeurId: vendeurId?parseInt(vendeurId):null, sold:0, rating:0, reviews:0, created_at: new Date().toISOString(), ...rest };
      (DB.products = DB.products||[]).push(p);
      saveDB("products");
      res.status(201).json(productToFront(p));
    }
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.put("/api/products/:id", async (req, res) => {
  try {
    const { vendeurId, originalPrice, id:_id, created_at:_c, vendeur_id:_v, original_price:_op, ...rest } = req.body;
    if (USE_SUPABASE) {
      const { data, error } = await supabase.from("products").update({ ...rest, original_price: parseFloat(originalPrice)||0, vendeur_id: vendeurId?parseInt(vendeurId):undefined }).eq("id", req.params.id).select().single();
      if (error) return res.status(500).json({ error: error.message });
      res.json(productToFront(data));
    } else {
      const idx = (DB.products||[]).findIndex(p => p.id === parseInt(req.params.id));
      if (idx === -1) return res.status(404).json({ error: "Non trouve" });
      DB.products[idx] = { ...DB.products[idx], ...rest, original_price: parseFloat(originalPrice)||0, originalPrice: parseFloat(originalPrice)||0, vendeur_id: vendeurId?parseInt(vendeurId):DB.products[idx].vendeur_id, vendeurId: vendeurId?parseInt(vendeurId):DB.products[idx].vendeurId };
      saveDB("products");
      res.json(productToFront(DB.products[idx]));
    }
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.delete("/api/products/:id", async (req, res) => {
  try {
    if (USE_SUPABASE) {
      const { error } = await supabase.from("products").delete().eq("id", req.params.id);
      if (error) return res.status(500).json({ error: error.message });
    } else {
      const idx = (DB.products||[]).findIndex(p => p.id === parseInt(req.params.id));
      if (idx !== -1) { DB.products.splice(idx, 1); saveDB("products"); }
    }
    res.json({ success: true });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ── COMMANDES ─────────────────────────────────────────────────────────────────
app.get("/api/orders", async (req, res) => {
  try {
    const { clientId } = req.query;
    let orders;
    if (USE_SUPABASE) {
      let q = supabase.from("orders").select("*").order("created_at", { ascending: false });
      if (clientId) q = q.eq("client_id", parseInt(clientId));
      const { data, error } = await q;
      if (error) return res.status(500).json({ error: error.message });
      orders = data || [];
    } else {
      orders = DB.orders || [];
      if (clientId) orders = orders.filter(o => (o.client_id||o.clientId) === parseInt(clientId));
    }
    res.json(orders.map(orderToFront));
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.post("/api/orders", async (req, res) => {
  try {
    const { clientId, clientName, items, subtotal, livraison, total, adresse, payment } = req.body;
    const today = new Date().toISOString().split("T")[0];
    const ts = Date.now();
    if (USE_SUPABASE) {
      const { count } = await supabase.from("orders").select("*", { count: "exact", head: true });
      const orderId = "CMD-" + String((count||0)+1).padStart(4,"0") + "-" + String(ts).slice(-4);
      const { data, error } = await supabase.from("orders").insert({ id: orderId, client_id: clientId?parseInt(clientId):null, client_name: clientName||"", items: items||[], subtotal: subtotal||0, livraison: livraison||0, total: total||0, adresse: adresse||{}, payment: payment||"paiement a la livraison", status: "en attente", date: today }).select().single();
      if (error) return res.status(500).json({ error: error.message });
      res.status(201).json(orderToFront(data));
    } else {
      const orderId = "CMD-" + String((DB.orders||[]).length+1).padStart(4,"0");
      const o = { id: orderId, client_id: clientId?parseInt(clientId):null, clientId: clientId?parseInt(clientId):null, client_name: clientName||"", clientName: clientName||"", items: items||[], subtotal: subtotal||0, livraison: livraison||0, total: total||0, adresse: adresse||{}, payment: payment||"paiement a la livraison", status: "en attente", date: today, created_at: new Date().toISOString() };
      (DB.orders = DB.orders||[]).push(o);
      saveDB("orders");
      res.status(201).json(orderToFront(o));
    }
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.patch("/api/orders/:id/status", async (req, res) => {
  try {
    if (USE_SUPABASE) {
      const { data, error } = await supabase.from("orders").update({ status: req.body.status }).eq("id", req.params.id).select().single();
      if (error) return res.status(500).json({ error: error.message });
      res.json(orderToFront(data));
    } else {
      const o = (DB.orders||[]).find(x => x.id === req.params.id);
      if (!o) return res.status(404).json({ error: "Non trouve" });
      o.status = req.body.status;
      saveDB("orders");
      res.json(orderToFront(o));
    }
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ── STATS ─────────────────────────────────────────────────────────────────────
app.get("/api/stats", async (req, res) => {
  try {
    if (USE_SUPABASE) {
      const [{ count: tu },{ count: tp },{ count: to_ },{ data: ords },{ count: tv },{ count: tpay },{ data: pays }] = await Promise.all([
        supabase.from("users").select("*",{count:"exact",head:true}),
        supabase.from("products").select("*",{count:"exact",head:true}),
        supabase.from("orders").select("*",{count:"exact",head:true}),
        supabase.from("orders").select("total"),
        supabase.from("users").select("*",{count:"exact",head:true}).eq("role","vendeur"),
        supabase.from("payments").select("*",{count:"exact",head:true}).eq("status","valide"),
        supabase.from("payments").select("amount").eq("status","valide"),
      ]);
      const { data: vendeurs } = await supabase.from("users").select("*").eq("role","vendeur");
      let expired = 0;
      for (const v of (vendeurs||[])) { const vs = await vendeurStatus(v); if (vs?.trialOver && !vs?.paid) expired++; }
      res.json({ totalUsers:tu||0, totalProducts:tp||0, totalOrders:to_||0, totalRevenue:(ords||[]).reduce((s,o)=>s+(o.total||0),0), totalVendeurs:tv||0, vendeursTrialOver:expired, totalPayments:tpay||0, revenueAbonnements:(pays||[]).reduce((s,p)=>s+(p.amount||0),0) });
    } else {
      const users = DB.users||[], products = DB.products||[], orders = DB.orders||[], payments = DB.payments||[];
      const vendeurs = users.filter(u => u.role==="vendeur");
      let expired = 0;
      for (const v of vendeurs) { const vs = await vendeurStatus(v); if (vs?.trialOver && !vs?.paid) expired++; }
      res.json({ totalUsers:users.length, totalProducts:products.length, totalOrders:orders.length, totalRevenue:orders.reduce((s,o)=>s+(o.total||0),0), totalVendeurs:vendeurs.length, vendeursTrialOver:expired, totalPayments:payments.filter(p=>p.status==="valide").length, revenueAbonnements:payments.filter(p=>p.status==="valide").reduce((s,p)=>s+(p.amount||0),0) });
    }
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.get("/api/categories", async (req, res) => {
  try {
    let cats;
    if (USE_SUPABASE) {
      const { data } = await supabase.from("products").select("category");
      cats = [...new Set((data||[]).map(p=>p.category).filter(Boolean))];
    } else {
      cats = [...new Set((DB.products||[]).map(p=>p.category).filter(Boolean))];
    }
    res.json(cats);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ── START ─────────────────────────────────────────────────────────────────────
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log("╔══════════════════════════════════════════════╗");
  console.log(`║  TECH-INSIDE API — http://localhost:${PORT}      ║`);
  console.log(`║  Mode : ${USE_SUPABASE?"Supabase Cloud            ":"JSON local (sans Supabase)    "}    ║`);
  console.log("╚══════════════════════════════════════════════╝");
  if (!USE_SUPABASE) {
    console.log("\nPour activer Supabase, editez backend/.env");
    console.log("Admin par defaut : admin@techinside.mg / Admin@2024\n");
  }
});
