import { useState } from "react";
import FormInput from "./FormInput";
import { UNITS } from "../utils/units";

export default function AddCustomItemModal({ onClose, onAdd }) {
  const [form, setForm] = useState({ name: "", unit: "kg", price: "", quantity: "1" });
  const [error, setError] = useState("");

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = (e) => {
    e.preventDefault();
    const name = form.name.trim();
    const price = Number(form.price);
    const quantity = Number(form.quantity);

    if (!name) return setError("Enter an item name");
    if (name.length > 60) return setError("Name is too long (max 60 characters)");
    if (form.price === "" || Number.isNaN(price) || price < 0 || price > 100000)
      return setError("Enter a valid price");
    if (Number.isNaN(quantity) || quantity < 0.5 || quantity > 100)
      return setError("Quantity must be between 0.5 and 100");

    onAdd({ name, unit: form.unit, price, quantity });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-30 bg-black/40 flex items-end sm:items-center justify-center"
      onClick={onClose}
    >
      <form
        onSubmit={submit}
        onClick={(e) => e.stopPropagation()}
        className="bg-white w-full max-w-md rounded-t-2xl sm:rounded-2xl p-5"
      >
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold text-gray-800">Add custom item</h3>
          <button type="button" onClick={onClose} aria-label="Close" className="text-gray-400 text-xl">✕</button>
        </div>

        <FormInput label="Item name" name="name" value={form.name} onChange={onChange} maxLength={60} autoFocus />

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

        <div className="grid grid-cols-2 gap-3">
          <FormInput label="Price per unit (₹)" type="number" inputMode="decimal" min="0" step="any" name="price" value={form.price} onChange={onChange} />
          <FormInput label="Quantity" type="number" inputMode="decimal" min="0.5" step="any" name="quantity" value={form.quantity} onChange={onChange} />
        </div>

        {error && <p className="text-sm text-red-600 mb-3">{error}</p>}

        <button className="w-full bg-green-600 hover:bg-green-700 text-white font-medium py-2.5 rounded-lg">
          Add to list
        </button>
      </form>
    </div>
  );
}