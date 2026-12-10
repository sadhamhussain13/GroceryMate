import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import api from "../api/axios";
import { useList } from "../context/ListContext";
import { GRID } from "../utils/layout";
import SearchBar from "../components/SearchBar";
import ItemCard from "../components/ItemCard";
import GridSkeleton from "../components/GridSkeleton";
import AddTile from "../components/AddTile";
import AddItemModal from "../components/AddItemModal";

const sortByName = (arr) => [...arr].sort((a, b) => a.name.localeCompare(b.name));

export default function CategoryItems() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { selectedMap, toggleItem } = useList();

  const [category, setCategory] = useState(null);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [itemForm, setItemForm] = useState(null); // null = closed, "new" = add, or the item being edited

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

  // Instant filtering, no server call needed for a small list
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q ? items.filter((i) => i.name.toLowerCase().includes(q)) : items;
  }, [items, query]);

  const searching = query.trim().length > 0;

  const handleSaved = ({ item }) =>
    setItems((prev) => sortByName([...prev.filter((i) => i._id !== item._id), item]));
  const handleDeleted = (itemId) => setItems((prev) => prev.filter((i) => i._id !== itemId));

  const deleteCategory = async () => {
    if (!window.confirm(`Delete "${category.name}" and all the items inside it?`)) return;
    try {
      await api.delete(`/categories/${id}`);
      navigate("/", { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || "Could not delete the category");
    }
  };

  return (
    <div>
      <Link to="/" className="text-sm text-green-700 font-medium">← All categories</Link>

      {category && (
        <div className="flex items-center gap-3 mt-2 mb-4">
          <h2 className="text-2xl font-bold text-gray-800 flex-1 min-w-0 truncate">
            {category.icon} {category.name}
          </h2>
          {category.isMine && (
            <button onClick={deleteCategory} className="text-sm text-red-600 hover:underline shrink-0">
              Delete category
            </button>
          )}
        </div>
      )}

      {error && <p className="mt-4 text-red-600">{error}</p>}

      {category && (
        <>
          <div className="max-w-xl">
            <SearchBar value={query} onChange={setQuery} placeholder={`Search in ${category.name}…`} />
          </div>

          <div className="mt-5">
            {loading ? (
              <GridSkeleton count={6} />
            ) : filtered.length === 0 && searching ? (
              <p className="text-center text-gray-500 mt-10">No items match “{query}”</p>
            ) : (
              <div className={GRID}>
                {filtered.map((item) => (
                  <ItemCard
                    key={item._id}
                    item={item}
                    selected={selectedMap.has(item._id)}
                    onToggle={() => toggleItem(item)}
                    onEdit={() => setItemForm(item)}
                  />
                ))}
                {!searching && <AddTile label="Add item" onClick={() => setItemForm("new")} />}
              </div>
            )}
          </div>
        </>
      )}

      {itemForm && (
        <AddItemModal
          categories={[category]}
          defaultCategoryId={category._id}
          lockCategory
          item={itemForm === "new" ? undefined : itemForm}
          onClose={() => setItemForm(null)}
          onSaved={handleSaved}
          onDeleted={handleDeleted}
        />
      )}
    </div>
  );
}