# TECH-INSIDE Madagascar v3 — Supabase

## Prerequis
- Node.js 18+
- Compte Supabase gratuit : https://supabase.com

---

## ETAPE 1 : Configurer Supabase

### 1.1 Creer un projet Supabase
1. Allez sur https://supabase.com et creez un compte
2. Cliquez sur "New Project"
3. Choisissez un nom, un mot de passe pour la base, une region

### 1.2 Creer les tables
1. Dans votre projet Supabase, allez dans **SQL Editor**
2. Copiez-collez le contenu du fichier `supabase_schema.sql`
3. Cliquez sur **Run**

### 1.3 Creer le bucket Storage pour les images
1. Allez dans **Storage** -> **New Bucket**
2. Nom du bucket : `products`
3. Cochez **Public bucket**
4. Cliquez sur **Save**

### 1.4 Recuperer vos credentials
1. Allez dans **Settings** -> **API**
2. Copiez :
   - **Project URL** (ex: https://abcdefgh.supabase.co)
   - **service_role** key (section "Project API keys")

### 1.5 Configurer le .env
```bash
cd backend
cp .env.example .env
```
Ouvrez `backend/.env` et remplissez :
```
SUPABASE_URL=https://VOTRE_ID.supabase.co
SUPABASE_SERVICE_KEY=votre_service_role_key
```

---

## ETAPE 2 : Lancer le projet

### Terminal 1 — Backend
```bash
cd backend
npm install
npm run dev
# API disponible sur http://localhost:5000
```

### Terminal 2 — Frontend
```bash
cd frontend
npm install
npm run dev
# App disponible sur http://localhost:5173
```

---

## Connexion Admin
- Email    : admin@techinside.mg
- Password : Admin@2024

---

## Fonctionnalites
- Prix en Ariary (Ar) partout
- Paiement uniquement a la livraison
- Frais de livraison Madagascar : 5 000 / 7 000 / 10 000 Ar
- Dashboard vendeur : tableau complet des commandes avec details client
- Vendeurs : 7 jours gratuits, puis 100 000 Ar/mois (valide par admin)
- Toutes les donnees stockees dans Supabase (cloud, jamais perdues)
- Images produits dans Supabase Storage

---

## Architecture
```
techinside/
├── backend/
│   ├── src/index.js        # API Express + Supabase
│   ├── .env                # Vos credentials (ne pas committer)
│   ├── .env.example        # Template
│   └── package.json
├── frontend/
│   └── src/                # React + Vite
├── supabase_schema.sql     # Schema SQL a executer dans Supabase
└── README.md
```
