export default function AddTile({ label, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="min-h-[7rem] rounded-2xl border-2 border-dashed border-green-300 text-green-700
                 flex flex-col items-center justify-center hover:bg-green-100 active:scale-95 transition"
    >
      <span className="text-3xl leading-none">+</span>
      <span className="mt-1 text-sm font-medium">{label}</span>
    </button>
  );
}