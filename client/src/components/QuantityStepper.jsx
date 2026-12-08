import { stepFor } from "../utils/units";

const round2 = (n) => Math.round(n * 100) / 100;

export default function QuantityStepper({ unit, value, onChange }) {
  const step = stepFor(unit);

  return (
    <div className="inline-flex items-center rounded-lg border border-gray-200 overflow-hidden">
      <button
        type="button"
        onClick={() => onChange(round2(Math.max(step, value - step)))}
        disabled={value <= step}
        aria-label="Decrease quantity"
        className="w-9 h-9 text-lg text-green-700 hover:bg-green-50 disabled:text-gray-300 disabled:hover:bg-transparent"
      >
        −
      </button>
      <span className="px-3 min-w-[5rem] text-center text-sm font-medium">
        {value} {unit}
      </span>
      <button
        type="button"
        onClick={() => onChange(round2(Math.min(100, value + step)))}
        disabled={value >= 100}
        aria-label="Increase quantity"
        className="w-9 h-9 text-lg text-green-700 hover:bg-green-50 disabled:text-gray-300 disabled:hover:bg-transparent"
      >
        +
      </button>
    </div>
  );
}