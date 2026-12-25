import { clean, type Flat } from "../model";
export function score(a: Flat, b: Flat) {
  if (a.source === b.source && a.sourceId === b.sourceId) return 100;
  if (a.url && b.url && a.url.split("#")[0] === b.url.split("#")[0]) return 100;
  if (
    !a.society ||
    clean(a.society) !== clean(b.society || "") ||
    a.city !== b.city ||
    clean(a.locality) !== clean(b.locality) ||
    (a.unit && b.unit && a.unit !== b.unit)
  )
    return 0;
  return (
    25 +
    (a.unit && a.unit === b.unit ? 40 : 0) +
    (a.floor != null && a.floor === b.floor ? 15 : 0) +
    (a.area && a.area === b.area ? 15 : 0) +
    (a.coords && String(a.coords) === String(b.coords) ? 3 : 0) +
    (a.amenities.some((x) => b.amenities.includes(x)) ? 2 : 0)
  );
}
