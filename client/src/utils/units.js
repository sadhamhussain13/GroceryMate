export const UNITS = ["kg", "litre", "piece", "dozen", "pack", "bunch"];

// kg and litre move in half steps, everything else in whole numbers
export const stepFor = (unit) => (unit === "kg" || unit === "litre" ? 0.5 : 1);