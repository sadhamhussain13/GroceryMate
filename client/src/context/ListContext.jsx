import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import api from "../api/axios";
import { useAuth } from "./AuthContext";

const ListContext = createContext(null);

const round2 = (n) => Math.round(n * 100) / 100;

// Recalculate totals locally so the screen reacts instantly
const withTotals = (list) => {
  const items = list.items.map((e) => ({ ...e, lineTotal: round2(e.price * e.quantity) }));
  return {
    ...list,
    items,
    itemCount: items.length,
    estimatedTotal: round2(items.reduce((sum, e) => sum + e.lineTotal, 0)),
  };
};

export function ListProvider({ children }) {
  const { user } = useAuth();
  const [list, setList] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [toast, setToast] = useState("");

  const queue = useRef(Promise.resolve()); // server calls run one at a time, in order
  const pending = useRef(0);               // how many calls are waiting or running
  const needsResync = useRef(false);       // did any call fail?
  const lastError = useRef("");
  const idMap = useRef({});                // temporary id -> real id from the server

  const realId = (id) => idMap.current[id] || id;

  const load = useCallback(async () => {
    try {
      const res = await api.get("/lists/current");
      setList(res.data.list);
      setError("");
    } catch {
      setError("Could not load your list");
    } finally {
      setLoading(false);
    }
  }, []);

  // Load the list when a user logs in, clear it on logout
  useEffect(() => {
    if (user) {
      setLoading(true);
      load();
    } else {
      setList(null);
      setLoading(false);
    }
  }, [user, load]);

  // Auto-hide the toast
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(""), 3500);
    return () => clearTimeout(t);
  }, [toast]);

  // Run a server call after the previous ones. If anything failed, reload once
  // the queue is empty so the screen always ends up matching the database.
  const send = (request) => {
    pending.current += 1;
    queue.current = queue.current
      .then(request)
      .catch((err) => {
        needsResync.current = true;
        lastError.current = err.response?.data?.message || "";
      })
      .then(() => {
        pending.current -= 1;
        if (pending.current === 0 && needsResync.current) {
          needsResync.current = false;
          setToast(lastError.current || "Something went wrong. Your list was refreshed.");
          lastError.current = "";
          return load();
        }
      });
  };

  // ---- Actions (all update the screen first, then the server) ----

  const addItem = (item) => {
    if (!list || list.items.some((e) => e.item === item._id)) return;

    const tempId = `temp-${item._id}`;
    const entry = {
      _id: tempId,
      item: item._id,
      name: item.name,
      icon: item.icon,
      unit: item.unit,
      price: item.price,
      quantity: 1,
      isCustom: false,
    };
    setList((l) => withTotals({ ...l, items: [...l.items, entry] }));

    send(async () => {
      const res = await api.post("/lists/current/items", { itemId: item._id });
      const real = res.data.list.items.find((e) => e.item === item._id);
      idMap.current[tempId] = real._id;
      setList((l) => l && { ...l, items: l.items.map((e) => (e._id === tempId ? { ...e, _id: real._id } : e)) });
    });
  };

  const removeEntry = (entryId) => {
    if (!list) return;
    setList((l) => withTotals({ ...l, items: l.items.filter((e) => e._id !== entryId) }));
    send(() => api.delete(`/lists/current/items/${realId(entryId)}`));
  };

  const toggleItem = (item) => {
    if (!list) return;
    const existing = list.items.find((e) => e.item === item._id);
    if (existing) removeEntry(existing._id);
    else addItem(item);
  };

  const updateEntry = (entryId, patch) => {
    if (!list) return;
    setList((l) =>
      withTotals({ ...l, items: l.items.map((e) => (e._id === entryId ? { ...e, ...patch } : e)) })
    );
    send(() => api.patch(`/lists/current/items/${realId(entryId)}`, patch));
  };

  const addCustom = ({ name, unit, price, quantity }) => {
    if (!list) return;
    const tempId = `temp-custom-${Date.now()}`;
    const entry = { _id: tempId, item: null, name, icon: "🛒", unit, price, quantity, isCustom: true };
    setList((l) => withTotals({ ...l, items: [...l.items, entry] }));

    send(async () => {
      const res = await api.post("/lists/current/items", { name, unit, price, quantity });
      const items = res.data.list.items;
      const real = items[items.length - 1];
      idMap.current[tempId] = real._id;
      setList((l) => l && { ...l, items: l.items.map((e) => (e._id === tempId ? { ...e, _id: real._id } : e)) });
    });
  };

  const clearList = () => {
    if (!list) return;
    setList((l) => withTotals({ ...l, items: [] }));
    send(() => api.delete("/lists/current/items"));
  };

  // item id -> list entry, for the "selected" state on cards
  const selectedMap = useMemo(
    () => new Map((list?.items || []).filter((e) => e.item).map((e) => [e.item, e])),
    [list]
  );

  const value = {
    list, loading, error, toast, selectedMap,
    toggleItem, updateEntry, removeEntry, addCustom, clearList, reload: load,
  };

  return <ListContext.Provider value={value}>{children}</ListContext.Provider>;
}

export const useList = () => useContext(ListContext);