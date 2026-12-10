import { formatPrice } from "../utils/format";

export default function ItemCard({ item, selected = false, onToggle, onEdit, showCategory = false }) {
  return (
    <div className="relative">
      <button
        type="button"
        onClick={onToggle}
        aria-pressed={selected}
        className={`relative w-full h-full rounded-2xl border-2 p-4 flex flex-col items-center text-center
                    shadow-sm transition active:scale-95 ${
                      selected
                        ? "bg-green-50 border-green-600"
                        : "bg-white border-gray-100 hover:border-green-200"
                    }`}
      >
        {selected && (
          <span className="absolute top-2 right-2 w-6 h-6 rounded-full bg-green-600 text-white text-sm flex items-center justify-center">
            ✓
          </span>
        )}
        <span className="text-4xl">{item.icon}</span>
        <span className="mt-2 font-medium text-gray-800 leading-tight">{item.name}</span>
        <span className="text-sm text-green-700 font-semibold mt-1">
          {formatPrice(item.price)} <span className="text-gray-500 font-normal">/ {item.unit}</span>
        </span>
        {showCategory && item.category && (
          <span className="mt-2 text-xs bg-green-50 text-green-700 px-2 py-0.5 rounded-full">
            {item.category.icon} {item.category.name}
          </span>
        )}
      </button>

      {/* ✎ only on items you added yourself */}
      {onEdit && item.isMine && (
        <button
          type="button"
          onClick={onEdit}
          aria-label={`Edit ${item.name}`}
          className="absolute top-2 left-2 w-7 h-7 rounded-full bg-white/90 border border-gray-200
                     text-gray-500 hover:text-green-700 text-sm flex items-center justify-center"
        >
          ✎
        </button>
      )}
    </div>
  );
}