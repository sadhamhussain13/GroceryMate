import { useState } from "react";
import { Link } from "react-router-dom";
import { useList } from "../context/ListContext";
import ListRow from "../components/ListRow";
import AddCustomItemModal from "../components/AddCustomItemModal";
import { formatPrice, monthLabel } from "../utils/format";

export default function MyList() {
  const { list, loading, error, reload, updateEntry, removeEntry, addCustom, clearList } = useList();
  const [showModal, setShowModal] = useState(false);

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-28 rounded-2xl bg-gray-200 animate-pulse" />
        ))}
      </div>
    );
  }

  if (error || !list) {
    return (
      <div className="text-center mt-16">
        <p className="text-red-600">{error || "Could not load your list"}</p>
        <button onClick={reload} className="mt-3 text-green-700 underline">Try again</button>
      </div>
    );
  }

  const handleClear = () => {
    if (window.confirm("Remove all items from this month's list?")) clearList();
  };

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-800">My List</h2>
      <p className="text-gray-500">{monthLabel(list.month)}</p>

      {/* Summary + actions: side by side on laptop, stacked on mobile */}
      <div className="mt-4 flex flex-col md:flex-row md:items-stretch gap-3">
        <div className="flex-1 bg-white rounded-2xl border border-gray-100 shadow-sm p-4 flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-500">Estimated total</p>
            <p className="text-2xl font-bold text-green-700">{formatPrice(list.estimatedTotal)}</p>
          </div>
          <p className="text-sm text-gray-500">
            {list.itemCount} item{list.itemCount === 1 ? "" : "s"}
          </p>
        </div>

        <div className="flex gap-3 md:w-96">
          <Link
            to="/"
            className="flex-1 flex items-center justify-center text-center text-sm bg-green-600 hover:bg-green-700 text-white font-medium py-2.5 rounded-lg"
          >
            + Add from categories
          </Link>
          <button
            onClick={() => setShowModal(true)}
            className="flex-1 text-sm border border-green-600 text-green-700 font-medium py-2.5 rounded-lg hover:bg-green-50"
          >
            + Custom item
          </button>
        </div>
      </div>

      {list.items.length === 0 ? (
        <div className="text-center mt-14">
          <p className="text-5xl">🛒</p>
          <p className="mt-3 font-medium text-gray-800">Your list is empty</p>
          <p className="text-sm text-gray-500">Pick items from the categories to build this month's list.</p>
        </div>
      ) : (
        <>
          {/* 1 column mobile, 2 tablet, 3 laptop */}
          <div className="mt-5 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
            {list.items.map((entry) => (
              <ListRow
                key={entry._id}
                entry={entry}
                onQuantity={(quantity) => updateEntry(entry._id, { quantity })}
                onPrice={(price) => updateEntry(entry._id, { price })}
                onRemove={() => removeEntry(entry._id)}
              />
            ))}
          </div>

          <button onClick={handleClear} className="mt-6 text-sm text-red-600 hover:underline">
            Clear list
          </button>
        </>
      )}

      {showModal && <AddCustomItemModal onClose={() => setShowModal(false)} onAdd={addCustom} />}
    </div>
  );
}