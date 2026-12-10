import { useRef, useState } from "react";
import { formatPrice } from "../utils/format";
import QuantityStepper from "./QuantityStepper";

export default function ListRow({ entry, onQuantity, onPrice, onRemove }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState("");
  const closing = useRef(false); // stops Enter + blur from saving twice

  const startEdit = () => {
    closing.current = false;
    setDraft(String(entry.price));
    setEditing(true);
  };

  const finish = (save) => {
    if (closing.current) return;
    closing.current = true;
    setEditing(false);
    if (!save) return;

    const value = Number(draft);
    if (draft.trim() === "" || Number.isNaN(value) || value < 0 || value > 100000) return;
    if (value !== entry.price) onPrice(value);
  };

  return (
    <div className="h-full bg-white rounded-2xl border border-gray-100 shadow-sm p-4">
      <div className="flex items-start gap-3">
        <span className="text-3xl">{entry.icon}</span>

        <div className="flex-1 min-w-0">
          <p className="font-medium text-gray-800 truncate">{entry.name}</p>

          {editing ? (
            <div className="flex items-center gap-1 mt-1">
              <span className="text-sm text-gray-500">₹</span>
              <input
                type="number"
                inputMode="decimal"
                min="0"
                step="any"
                autoFocus
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                onBlur={() => finish(true)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") finish(true);
                  if (e.key === "Escape") finish(false);
                }}
                className="w-24 rounded border border-green-600 px-2 py-0.5 text-sm outline-none"
              />
              <span className="text-sm text-gray-500">/ {entry.unit}</span>
            </div>
          ) : (
            <button
              onClick={startEdit}
              title="Tap to change the price"
              className="text-sm text-green-700 mt-0.5 underline decoration-dotted"
            >
              {formatPrice(entry.price)} / {entry.unit} ✎
            </button>
          )}
        </div>

        <button
          onClick={onRemove}
          aria-label={`Remove ${entry.name}`}
          className="text-gray-400 hover:text-red-600 text-lg px-1"
        >
          ✕
        </button>
      </div>

      <div className="flex items-center justify-between mt-3">
        <QuantityStepper unit={entry.unit} value={entry.quantity} onChange={onQuantity} />
        <span className="font-semibold text-gray-800">{formatPrice(entry.lineTotal)}</span>
      </div>
    </div>
  );
}