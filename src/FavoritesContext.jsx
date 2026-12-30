import { isWithdrawnSet } from './data/productExclusions';
import { createContext, useCallback, useContext, useRef, useState, useEffect } from "react";
import { useAuth } from "./context/AuthContext";
import { ToastContext } from "./context/ToastContext";
import { getSupabase } from "./lib/supabase";
import { canonicalSavedId, productOfSaved } from "./data/savedViews";
import { readJsonPreference, removePreference, savePreference } from "./utils/browserStorage";
import { getLangFromPath } from "./utils/language";

const FavoritesContext = createContext();

const STORAGE_KEY = "status_concept_favorites";
const DETAILS_KEY = "status_concept_favorite_details";

function readStorage(key, fallback) {
  return readJsonPreference(key, fallback);
}

function favoriteId(product) {
  return product?.id || product?.product_id;
}

// A piece that is saved under another id today. Its picture is found again from the new address, and what
// belonged to a product that has joined another one goes.
function movedPiece(item, id) {
  const productId = productOfSaved(id);
  const moved = { ...item, id, productId, route: id.startsWith("/") ? id : `/product/${id}` };
  const stale = ["img", "image"];
  if (productId !== (item.productId || productOfSaved(favoriteId(item)))) stale.push("sku", "reference", "configuration", "size", "fabric", "frame", "top");
  for (const field of stale) delete moved[field];
  return moved;
}

// Lists saved earlier may hold one piece twice, from two angles.
function readFavorites(fallback = []) {
  const byId = new Map();
  for (const item of readStorage(STORAGE_KEY, fallback).filter(Boolean)) {
    const oldId = favoriteId(item);
    const id = canonicalSavedId(oldId);
    const kept = byId.get(id);
    const quantity = Math.max(kept?.quantity || 1, item.quantity || 1);
    if (kept) byId.set(id, quantity > (kept.quantity || 1) ? { ...kept, quantity } : kept);
    else byId.set(id, id === oldId ? item : movedPiece(item, id));
  }
  return [...byId.values()];
}

export function FavoritesProvider({ children }) {
  const { user, loading: authLoading } = useAuth();
  const [favorites, setFavorites] = useState(() => readFavorites());
  const [favoriteDetails, setFavoriteDetails] = useState(() => readStorage(DETAILS_KEY, {}));
  const [loading, setLoading] = useState(false);
  // Tracks the previous auth state so we can distinguish a real logout (value
  // -> null) from the initial anonymous mount (null from the start).
  const prevUserRef = useRef(null);
  const loggingOutRef = useRef(false);
  // The lists the browser would not store (its storage is full or blocked). They live in this page only.
  const notStored = useRef(new Set());
  const warned = useRef(false);
  const toast = useContext(ToastContext);
  const store = (key, value) => {
    if (savePreference(key, JSON.stringify(value))) notStored.current.delete(key);
    else notStored.current.add(key);
  };

  // On logout, wipe the account's favorites from storage and memory so they are
  // never exposed to the next visitor on a shared device.
  useEffect(() => {
    const wasLoggedIn = Boolean(prevUserRef.current);
    prevUserRef.current = user;
    if (wasLoggedIn && !user) {
      loggingOutRef.current = true;
      removePreference(STORAGE_KEY);
      removePreference(DETAILS_KEY);
      setFavorites([]);
      setFavoriteDetails({});
    }
  }, [user]);

  useEffect(() => {
    // Don't let the logout render re-persist the account's list before state
    // settles to empty; the wipe effect owns storage during that transition.
    if (loggingOutRef.current) {
      if (favorites.length === 0) loggingOutRef.current = false;
      return;
    }
    if (user) return;
    store(STORAGE_KEY, favorites);
    if (warned.current || !favorites.length || !notStored.current.has(STORAGE_KEY)) return;
    warned.current = true;
    toast?.showToast(getLangFromPath(window.location.pathname) === "pt"
      ? "O navegador não tem espaço para guardar a sua lista. Envie o pedido antes de fechar esta página."
      : "Your browser has no room to keep your list. Send your request before closing this page.", "error");
  }, [favorites, user, toast]);

  useEffect(() => {
    if (loggingOutRef.current) return;
    store(DETAILS_KEY, favoriteDetails);
  }, [favoriteDetails]);

  // Another tab changed the list. Signed-in lists live in the database instead.
  useEffect(() => {
    if (user) return;
    const update = ({ key }) => {
      if (key === STORAGE_KEY || key === null) setFavorites(readFavorites());
      if (key === DETAILS_KEY || key === null) setFavoriteDetails(readStorage(DETAILS_KEY, {}));
    };
    window.addEventListener("storage", update);
    return () => window.removeEventListener("storage", update);
  }, [user]);

  // Guests change the stored list, never an old copy that would erase what
  // another tab saved in the meantime.
  const latest = (key, prev) => {
    if (user || notStored.current.has(key)) return prev;
    return key === STORAGE_KEY ? readFavorites(prev) : readStorage(key, prev);
  };

  const loadSupabaseFavorites = useCallback(async () => {
    if (!user) return;
    const supabase = await getSupabase();
    if (!supabase) return;
    setLoading(true);

    // What was saved before signing in joins the account once. Kept in the browser, it would
    // bring back at every visit the pieces removed since then.
    const guestList = readFavorites().filter(favoriteId);
    if (guestList.length > 0) {
      const { error } = await supabase.from("favorites").upsert(
        guestList.map((item) => ({ user_id: user.id, product_id: favoriteId(item), quantity: item.quantity || 1 })),
        { onConflict: "user_id,product_id", ignoreDuplicates: true },
      );
      if (!error) {
        removePreference(STORAGE_KEY);
        setFavoriteDetails((prev) => guestList.reduce((acc, item) => ({ ...acc, [favoriteId(item)]: { ...item, id: favoriteId(item) } }), prev));
      }
    }

    const { data, error } = await supabase
      .from("favorites")
      .select("product_id, quantity, created_at")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });

    if (!error) {
      const details = readStorage(DETAILS_KEY, {});
      setFavorites((data || []).map((row) => ({
        ...(details[row.product_id] || {}),
        id: row.product_id,
        quantity: row.quantity,
        addedAt: new Date(row.created_at).getTime(),
      })));
    }
    setLoading(false);
  }, [user]);

  useEffect(() => {
    if (authLoading) return;
    if (user) loadSupabaseFavorites();
    else setFavorites(readFavorites());
  }, [authLoading, loadSupabaseFavorites, user]);

  // What the account refuses comes back on screen, with a word about it: the page never shows a change that was not kept.
  const inAccount = async (request, undo) => {
    try {
      const supabase = await getSupabase();
      if (!supabase) return;
      const { error } = await request(supabase.from("favorites"));
      if (!error) return;
    } catch {
      // No connection counts as a refusal.
    }
    undo();
    toast?.showToast(getLangFromPath(window.location.pathname) === "pt"
      ? "Não foi possível guardar a alteração na sua conta. Tente novamente."
      : "We could not save that change in your account. Try again.", "error");
  };
  // Puts one piece back where it was, and leaves alone what changed since.
  const putBack = (before) => {
    const piece = before.list[before.index];
    if (piece) setFavorites((now) => now.some((f) => favoriteId(f) === favoriteId(piece)) ? now : [...now.slice(0, before.index), piece, ...now.slice(before.index)]);
  };
  const whereIs = (id) => ({ list: favorites, index: favorites.findIndex((f) => favoriteId(f) === id) });

  const isFavorite = (id) => favorites.some((f) => favoriteId(f) === id);

  // A local edit replaces one row, never merges two different notes or quantities.
  const replaceChoice = (id, choice) => {
    if (user || !choice.id) return false;
    const current = latest(STORAGE_KEY, favorites);
    const previous = current.find(item => favoriteId(item) === id);
    if (!previous || current.some(item => favoriteId(item) === choice.id && choice.id !== id)) return false;
    const next = { ...choice, quantity: previous.quantity || 1, note: previous.note, addedAt: previous.addedAt };
    setFavorites(current.map(item => item === previous ? next : item));
    setFavoriteDetails(prev => ({ ...latest(DETAILS_KEY, prev), [choice.id]: next }));
    return true;
  };

  const toggleFavorite = async (product) => {
    const id = favoriteId(product);
    if (!id) return;

    setFavoriteDetails((prev) => ({ ...latest(DETAILS_KEY, prev), [id]: { ...product, id } }));

    if (user) {
      if (isFavorite(id)) return removeFavorite(id);
      setFavorites((prev) => [...prev, { ...product, id, addedAt: Date.now() }]);
      return inAccount(
        (table) => table.upsert({ user_id: user.id, product_id: id }, { onConflict: "user_id,product_id", ignoreDuplicates: true }),
        () => setFavorites((prev) => prev.filter((f) => favoriteId(f) !== id)),
      );
    }

    setFavorites((prev) => {
      const current = latest(STORAGE_KEY, prev);
      const others = current.filter((f) => favoriteId(f) !== id);
      // The visitor acts on what this tab shows.
      if (prev.some((f) => favoriteId(f) === id)) return others;
      return others.length < current.length ? current : [...current, { ...product, id, addedAt: Date.now() }];
    });
  };

  const removeFavorite = async (id) => {
    const before = whereIs(id);
    setFavorites((prev) => latest(STORAGE_KEY, prev).filter((f) => favoriteId(f) !== id));
    if (user) await inAccount((table) => table.delete().eq("user_id", user.id).eq("product_id", id), () => putBack(before));
  };

  const setQuantity = async (id, quantity) => {
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 99) return;
    const show = number => {
      const update = item => ({ ...item, quantity: number });
      setFavorites(prev => latest(STORAGE_KEY, prev).map(item => favoriteId(item) === id ? update(item) : item));
      setFavoriteDetails(prev => { const details = latest(DETAILS_KEY, prev); return { ...details, [id]: update(details[id]) } });
    };
    const before = whereIs(id);
    show(quantity);
    if (user) await inAccount((table) => table.update({ quantity }).eq("user_id", user.id).eq("product_id", id), () => show(before.list[before.index]?.quantity || 1));
  };

  // The note stays in this browser and goes in the message: an account has no place for it.
  const setNote = (id, text) => {
    const note = text.slice(0, 200);
    const update = item => ({ ...item, note: note.trim() ? note : undefined });
    setFavorites(prev => latest(STORAGE_KEY, prev).map(item => favoriteId(item) === id ? update(item) : item));
    setFavoriteDetails(prev => { const details = latest(DETAILS_KEY, prev); return { ...details, [id]: update(details[id]) } });
  };

  const clearFavorites = async () => {
    setFavorites([]);
    if (user) await inAccount((table) => table.delete().eq("user_id", user.id), () => setFavorites(favorites));
  };

  return (
    <FavoritesContext.Provider value={{ favorites: favorites.filter(item => !isWithdrawnSet(item)), replaceChoice: user ? null : replaceChoice, setQuantity, setNote, isFavorite, toggleFavorite, removeFavorite, clearFavorites, loading, refreshFavorites: loadSupabaseFavorites }}>
      {children}
    </FavoritesContext.Provider>
  );
}

export function useFavorites() {
  const ctx = useContext(FavoritesContext);
  if (!ctx) throw new Error("useFavorites must be used within FavoritesProvider");
  return ctx;
}
