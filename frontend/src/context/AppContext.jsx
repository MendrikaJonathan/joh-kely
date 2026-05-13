import { createContext, useContext, useState, useCallback } from "react";
import { api } from "../api";
export const AppContext = createContext();
export const useApp = () => useContext(AppContext);

export function calcLivraison(total) {
  if (total === 0) return 0;
  if (total < 50000) return 10000;
  if (total < 100000) return 7000;
  return 5000;
}
export function fmt(n) {
  if (!n && n !== 0) return "0 Ar";
  return Number(n).toLocaleString("fr-MG") + " Ar";
}

export function AppProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [cart, setCart] = useState([]);
  const [toast, setToast] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterCategory, setFilterCategory] = useState("Tous");

  const showToast = useCallback((msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3500);
  }, []);

  const login = async (email, password) => {
    try { const d = await api.login(email, password); setCurrentUser(d.user); showToast("Bienvenue, " + d.user.name + " !"); return d.user; }
    catch (e) { showToast(e.message, "error"); return null; }
  };
  const logout = () => { setCurrentUser(null); setCart([]); showToast("Deconnexion reussie", "info"); };
  const register = async (d) => {
    try { const res = await api.register(d); setCurrentUser(res.user); showToast("Compte cree ! Bienvenue, " + res.user.name + " !"); return res.user; }
    catch (e) { showToast(e.message, "error"); return null; }
  };
  const refreshUser = async () => {
    if (!currentUser) return;
    try { const users = await api.getUsers(); const u = users.find(x => x.id === currentUser.id); if (u) setCurrentUser(p => ({ ...p, ...u })); } catch {}
  };
  const addToCart = (product, qty = 1) => {
    setCart(prev => { const ex = prev.find(i => i.productId === product.id); if (ex) return prev.map(i => i.productId===product.id ? {...i,qty:i.qty+qty} : i); return [...prev, { productId:product.id, qty, price:product.price, name:product.name, image:product.image }]; });
    showToast(product.name + " ajoute au panier");
  };
  const removeFromCart = (id) => setCart(prev => prev.filter(i => i.productId !== id));
  const updateCartQty = (id, qty) => { if (qty<=0) { removeFromCart(id); return; } setCart(prev => prev.map(i => i.productId===id ? {...i,qty} : i)); };
  const clearCart = () => setCart([]);

  const cartSub = cart.reduce((s,i) => s+i.price*i.qty, 0);
  const cartLiv = calcLivraison(cartSub);
  const cartTotal = cartSub + cartLiv;
  const cartCount = cart.reduce((s,i) => s+i.qty, 0);

  return (
    <AppContext.Provider value={{ currentUser, setCurrentUser, cart, toast, showToast, login, logout, register, refreshUser, addToCart, removeFromCart, updateCartQty, clearCart, cartSub, cartLiv, cartTotal, cartCount, searchQuery, setSearchQuery, filterCategory, setFilterCategory }}>
      {children}
    </AppContext.Provider>
  );
}
