import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import api from "../api/axios";
import SearchBar from "../components/SearchBar";
import ItemCard from "../components/ItemCard";
import GridSkeleton from "../components/GridSkeleton";
import { useList } from "../context/ListContext";

export default function CategoryItems() {
  const { selectedMap, toggleItem } = useList();
  const { id } = useParams();
  const [category, setCategory] = useState(null);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLoading(true);
    setError("");
    setQuery("");
    api
      .get(`/categories/${id}/items`)
      .then((res) => {
        setCategory(res.data.category);
        setItems(res.data.items);
      })
      .catch((err) =>
        setError(err.response?.status === 404 ? "Category not found" : "Could not load items")
      )
      .finally(() => setLoading(false));
  }, [id]);

  // Instant filtering, no server call needed for 10 to 15 items
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q ? items.filter((i) => i.name.toLowerCase().includes(q)) : items;
  }, [items, query]);

  return (
    <div>
      <Link to="/" className="text-sm text-green-700 font-medium">← All categories</Link>

      {category && (
        <h2 className="text-2xl font-bold text-gray-800 mt-2 mb-4">
          {category.icon} {category.name}
        </h2>
      )}

      {error && <p className="mt-4 text-red-600">{error}</p>}

      {!error && (
        <>
          <SearchBar
            value={query}
            onChange={setQuery}
            placeholder={`Search in ${category?.name || "category"}…`}
          />

          <div className="mt-5">
            {loading ? (
              <GridSkeleton count={6} />
            ) : filtered.length === 0 ? (
              <p className="text-center text-gray-500 mt-10">No items match “{query}”</p>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {filtered.map((item) => {
                  const entry = selectedMap.get(item._id);
                  return (
                    <ItemCard
                      key={item._id}
                      // show your own price (e.g. ₹35) when the item is on your list
                      item={entry ? { ...item, price: entry.price } : item}
                      selected={!!entry}
                      onToggle={() => toggleItem(item)}
                    />
                  );
                })}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}