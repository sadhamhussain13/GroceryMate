import { useState } from "react";
import api from "../api/axios";
import FormInput from "./FormInput";
import EmojiPicker from "./EmojiPicker";
import { UNITS } from "../utils/units";

const NEW = "__new__";

// categories: list for the dropdown
// lockCategory: used inside a category page, so the category is fixed
// item: pass an existing item to edit it
export default function AddItemModal({
  categories = [],
  defaultCategoryId,
  lockCategory = false,
  item,
  onClose,
  onSaved,
  onDeleted,
}) {
  const editing = Boolean(item);
  const askCategory = !editing && !lockCategory;

  const [categoryId, setCategoryId] = useState(defaultCategoryId || categories[0]?._id || NEW);
  const [newCategory, setNewCategory] = useState("");
  const [form, setForm] = useState({
    name: item?.name || "",
    unit: item?.unit || "kg",
    price: item ? String(item.price) : "",
  });
  const [icon, setIcon] = useState(item?.icon || "📦");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    const name = form.name.trim();
    const price = Number(form.price);
    const creating = askCategory && categoryId === NEW;

    if (creating && !newCategory.trim()) return setError("Enter a category name");
    if (creating && newCategory.trim().length > 40) return setError("Category name is too long (max 40 characters)");
    if (!name) return setError("Enter an item name");
    if (name.length > 60) return setError("Item name is too long (max 60 characters)");
    if (form.price === "" || Number.isNaN(price) || price < 0 || price > 100000)
      return setError("Enter a valid price");

    const body = { name, icon, unit: form.unit, price };
    if (!editing) {
      if (creating) body.newCategory = newCategory.trim();
      else body.categoryId = categoryId;
    }

    setBusy(true);
    setError("");
    try {
      const res = editing
        ? await api.patch(`/items/${item._id}`, body)
        : await api.post("/items", body);
      onSaved(res.data); // { item, category? }
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong");
      setBusy(false);
    }
  };

  const remove = async () => {
    if (!window.confirm(`Delete "${item.name}"?`)) return;
    setBusy(true);
    try {
      await api.delete(`/items/${item._id}`);
      onDeleted(item._id);
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || "Could not delete");
      setBusy(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-30 bg-black/40 flex items-end sm:items-center justify-center"
      onClick={onClose}
    >
      <form
        onSubmit={submit}
        onClick={(e) => e.stopPropagation()}
        className="bg-white w-full max-w-md rounded-t-2xl sm:rounded-2xl p-5 max-h-[90vh] overflow-y-auto"
      >
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold text-gray-800">{editing ? "Edit item" : "Add item"}</h3>
          <button type="button" onClick={onClose} aria-label="Close" className="text-gray-400 text-xl">✕</button>
        </div>

        {askCategory && (
          <>
            <label className="block mb-4">
              <span className="block text-sm font-medium text-gray-700 mb-1">Category</span>
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="w-full rounded-lg border border-gray-300 px-3 py-2.5 bg-white outline-none focus:border-green-600"
              >
                {categories.map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.icon} {c.name}
                  </option>
                ))}
                <option value={NEW}>+ New category…</option>
              </select>
            </label>

            {categoryId === NEW && (
              <FormInput
                label="New category name"
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value)}
                placeholder="e.g. Bakery"
                maxLength={40}
                autoFocus
              />
            )}
          </>
        )}

        <FormInput label="Item name" name="name" value={form.name} onChange={onChange} maxLength={60} />

        <EmojiPicker value={icon} onChange={setIcon} />

        <div className="grid grid-cols-2 gap-3">
          <label className="block mb-4">
            <span className="block text-sm font-medium text-gray-700 mb-1">Unit</span>
            <select
              name="unit"
              value={form.unit}
              onChange={onChange}
              className="w-full rounded-lg border border-gray-300 px-3 py-2.5 bg-white outline-none focus:border-green-600"
            >
              {UNITS.map((u) => (
                <option key={u} value={u}>{u}</option>
              ))}
            </select>
          </label>
          <FormInput label="Price per unit (₹)" type="number" inputMode="decimal" min="0" step="any" name="price" value={form.price} onChange={onChange} />
        </div>

        {error && <p className="text-sm text-red-600 mb-3">{error}</p>}

        <button
          disabled={busy}
          className="w-full bg-green-600 hover:bg-green-700 text-white font-medium py-2.5 rounded-lg disabled:opacity-60"
        >
          {busy ? "Saving…" : editing ? "Save changes" : "Add item"}
        </button>

        {editing && (
          <button type="button" onClick={remove} disabled={busy} className="mt-3 w-full text-sm text-red-600 hover:underline">
            Delete item
          </button>
        )}
      </form>
    </div>
  );
}