import { GRID } from "../utils/layout";

export default function GridSkeleton({ count = 6 }) {
  return (
    <div className={GRID}>
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="h-28 rounded-2xl bg-gray-200 animate-pulse" />
      ))}
    </div>
  );
}