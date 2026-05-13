import { Routes, Route, Navigate } from "react-router-dom";
import { useApp } from "./context/AppContext";
import { Navbar } from "./components/Navbar";
import { Toast } from "./components/Toast";
import HomePage from "./pages/HomePage";
import ShopPage from "./pages/ShopPage";
import ProductDetailPage from "./pages/ProductDetailPage";
import CartPage from "./pages/CartPage";
import CheckoutPage from "./pages/CheckoutPage";
import OrdersPage from "./pages/OrdersPage";
import VendeurDashboard from "./pages/VendeurDashboard";
import AdminDashboard from "./pages/AdminDashboard";
import AuthPage from "./pages/AuthPage";
import { supabase } from "../lib/supabase";

function Guard({ children, role }) {
  const { currentUser } = useApp();
  if (!currentUser) return <Navigate to="/auth" replace />;
  if (role && currentUser.role !== role) return <Navigate to="/" replace />;
  return children;
}

export default function App() {
  return (
    <div>
      <Navbar />
      <main>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/shop" element={<ShopPage />} />
          <Route path="/product/:id" element={<ProductDetailPage />} />
          <Route path="/auth" element={<AuthPage />} />
          <Route path="/cart" element={<Guard><CartPage /></Guard>} />
          <Route path="/checkout" element={<Guard><CheckoutPage /></Guard>} />
          <Route path="/orders" element={<Guard><OrdersPage /></Guard>} />
          <Route path="/vendeur" element={<Guard role="vendeur"><VendeurDashboard /></Guard>} />
          <Route path="/admin" element={<Guard role="admin"><AdminDashboard /></Guard>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <Toast />
      <footer style={{ borderTop:"1px solid rgba(255,255,255,0.06)", padding:"28px 40px", textAlign:"center", color:"#48485a", marginTop:"60px" }}>
        <div style={{ fontWeight:900, fontSize:"15px", letterSpacing:"-0.04em", marginBottom:"5px" }}>TECH<span style={{ color:"#6c63ff" }}>-INSIDE</span></div>
        <p style={{ fontSize:"12px" }}>Plateforme e-commerce Madagascar</p>
      </footer>
    </div>
  );
}
