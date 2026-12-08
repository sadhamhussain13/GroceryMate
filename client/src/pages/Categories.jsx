import { useEffect, useState } from "react";
import api from "../api/axios";
import useDebounce from "../hooks/useDebounce";
import SearchBar from "../components/SearchBar";
import CategoryCard from "../components/CategoryCard";
import ItemCard from "../components/ItemCard";
import GridSkeleton from "../components/GridSkeleton";
import { useList } from "../context/ListContext"; // add with the other imports

export default function Categories() {
  const { selectedMap, toggleItem } = useList();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [searching, setSearching] = useState(false);

  const trimmed = query.trim();
  const debounced = useDebounce(trimmed, 300);

  const loadCategories = () => {
    setLoading(true);
    setError("");
    api
      .get("/categories")
      .then((res) => setCategories(res.data.categories))
      .catch(() => setError("Could not load categories"))
      .finally(() => setLoading(false));
  };

  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(loadCategories, []);

  // Global search: runs 300 ms after the user stops typing
  useEffect(() => {
    if (!debounced) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setResults([]);
      setSearching(false);
      return;
    }

    const controller = new AbortController();
    setSearching(true);

    api
      .get("/items/search", { params: { q: debounced }, signal: controller.signal })
      .then((res) => setResults(res.data.items))
      .catch((err) => {
        if (err.code !== "ERR_CANCELED") setError("Search failed. Please try again.");
      })
      .finally(() => {
        if (!controller.signal.aborted) setSearching(false);
      });

    // If the user types again, cancel the old request
    return () => controller.abort();
  }, [debounced]);

  const isSearchMode = trimmed.length > 0;
  const waiting = trimmed !== debounced || searching;

  return (
    <div>
      <SearchBar value={query} onChange={setQuery} placeholder="Search any item (tomato, milk, rice…)" />

      {error && (
        <div className="mt-4 bg-red-50 text-red-700 rounded-lg p-3 text-sm flex justify-between">
          <span>{error}</span>
          {!isSearchMode && (
            <button onClick={loadCategories} className="underline">Retry</button>
          )}
        </div>
      )}

      {isSearchMode ? (
        <section className="mt-5">
          {waiting ? (
            <GridSkeleton count={6} />
          ) : results.length === 0 ? (
            <p className="text-center text-gray-500 mt-10">No items found for “{trimmed}”</p>
          ) : (
            <>
              <p className="text-sm text-gray-500 mb-3">
                {results.length} result{results.length > 1 ? "s" : ""}
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {results.map((item) => (
                  <ItemCard
                    key={item._id}
                    item={item}
                    showCategory
                    selected={selectedMap.has(item._id)}
                    onToggle={() => toggleItem(item)}
                  />
                ))}
              </div>
            </>
          )}
        </section>
      ) : (
        <section className="mt-5">
          <h2 className="text-lg font-semibold text-gray-800 mb-3">Categories</h2>
          {loading ? (
            <GridSkeleton count={8} />
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {categories.map((c) => (
                <CategoryCard key={c._id} category={c} />
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
}