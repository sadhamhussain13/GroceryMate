const EMOJIS = [
  "🥕", "🍅", "🥔", "🧅", "🥬", "🥦", "🌶️", "🥒",
  "🍆", "🌽", "🌿", "🍎", "🍌", "🍊", "🍇", "🍉",
  "🍓", "🥭", "🍍", "🥥", "🍋", "🥛", "🧀", "🧈",
  "🥚", "🍞", "🥐", "🍚", "🌾", "🥜", "🍪", "🍫",
  "🍬", "🍯", "☕", "🧃", "🥤", "🛢️", "🧂", "🍲",
  "🍗", "🐟", "🥩", "🧴", "🧼", "🧻", "🧺", "📦",
];

export default function EmojiPicker({ value, onChange }) {
  return (
    <div className="mb-4">
      <span className="block text-sm font-medium text-gray-700 mb-1">Icon</span>
      <div className="grid grid-cols-8 gap-1 max-h-32 overflow-y-auto rounded-lg border border-gray-200 p-2">
        {EMOJIS.map((e) => (
          <button
            key={e}
            type="button"
            onClick={() => onChange(e)}
            aria-pressed={value === e}
            className={`h-9 rounded-md text-xl flex items-center justify-center ${
              value === e ? "bg-green-100 ring-2 ring-green-600" : "hover:bg-gray-100"
            }`}
          >
            {e}
          </button>
        ))}
      </div>
    </div>
  );
}