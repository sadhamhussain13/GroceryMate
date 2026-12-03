import { formatPrice } from "../utils/format";

// Sprint 3 will turn this into a tappable card with a selected state
export default function ItemCard({ item, showCategory = false }) {
  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 flex flex-col items-center text-center">
      <span className="text-4xl">{item.icon}</span>
      <span className="mt-2 font-medium text-gray-800 leading-tight">{item.name}</span>
      <span className="text-sm text-green-700 font-semibold mt-1">
        {formatPrice(item.defaultPrice)} <span className="text-gray-500 font-normal">/ {item.unit}</span>
      </span>
      {showCategory && item.category && (
        <span className="mt-2 text-xs bg-green-50 text-green-700 px-2 py-0.5 rounded-full">
          {item.category.icon} {item.category.name}
        </span>
      )}
    </div>
  );
}