// Centralized navigation active-item matching.
// Only the most specific matching item is highlighted — no broad prefix collisions.

/**
 * @typedef {Object} NavigationItem
 * @property {string} label
 * @property {string} to - the route path
 * @property {"exact" | "section"} [match] - matching strategy
 */

/**
 * Determines whether a navigation item should be highlighted as active.
 *
 * - "exact": only an exact pathname match counts.
 * - "section" (default): the item is active if its href is the LONGEST matching
 *   prefix of the current pathname among all candidates. This means that on
 *   `/analytics/documents`, only "Document Analytics" (href=/analytics/documents)
 *   is active — not "Analytics" (href=/analytics).
 *
 * @param {string} pathname - current location.pathname
 * @param {NavigationItem} item - the item to test
 * @param {NavigationItem[]} allItems - all nav items to compare against
 * @returns {boolean}
 */
export function isNavigationItemActive(pathname, item, allItems) {
  if (item.match === "exact" || item.end) {
    return pathname === item.to;
  }

  // Find all items whose href is a prefix of the current pathname
  // (either exact match or starts with href + "/")
  const matchingItems = allItems
    .filter((candidate) => {
      if (candidate.match === "exact" || candidate.end) {
        return pathname === candidate.to;
      }
      return pathname === candidate.to || pathname.startsWith(`${candidate.to}/`);
    })
    .sort((a, b) => b.to.length - a.to.length);

  // The item is active only if it is the most specific (longest) match
  return matchingItems[0]?.to === item.to;
}