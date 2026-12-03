import { Link } from "react-router-dom";

export default function CategoryCard({ category }) {
  return (
    <Link
      to={`/category/${category._id}`}
      className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 flex flex-col items-center
                 text-center hover:shadow-md hover:border-green-200 active:scale-95 transition"
    >
      <span className="text-4xl">{category.icon}</span>
      <span className="mt-2 font-semibold text-gray-800">{category.name}</span>
      <span className="text-xs text-gray-500">{category.itemCount} items</span>
    </Link>
  );
}