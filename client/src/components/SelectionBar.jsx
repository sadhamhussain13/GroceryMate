import { Link, useLocation } from "react-router-dom";
import { useList } from "../context/ListContext";
import { formatPrice } from "../utils/format";

export default function SelectionBar() {
  const { list } = useList();
  const { pathname } = useLocation();

  if (!list || list.itemCount === 0 || pathname === "/list") return null;

  return (
    <div className="fixed bottom-16 inset-x-0 z-10 px-4">
      <Link
        to="/list"
        className="max-w-3xl mx-auto flex items-center justify-between bg-green-600 text-white
                   rounded-xl px-4 py-3 shadow-lg"
      >
        <span className="font-medium">
          {list.itemCount} item{list.itemCount > 1 ? "s" : ""}
        </span>
        <span className="text-sm">{formatPrice(list.estimatedTotal)} est. · View list →</span>
      </Link>
    </div>
  );
}