/**
 * Number runners already in order, giving the same number to neighbours that
 * are level on `key` and skipping the next (1, 2, 2, 4).
 */
export function positions(inOrder, key) {
  let position = 0;
  return inOrder.map((runner, index) => {
    if (index === 0 || key(runner) !== key(inOrder[index - 1])) position = index + 1;
    return position;
  });
}

/** Give each finisher a position, sharing it on equal times. */
export function rank(finishers) {
  const sorted = [...finishers].sort((a, b) => a.seconds - b.seconds || a.name.localeCompare(b.name));
  const numbers = positions(sorted, (r) => r.seconds);
  return sorted.map((runner, index) => ({ ...runner, position: numbers[index] }));
}

export function buildResults(entries, finishes) {
  const unknown = [...finishes.keys()].filter((bib) => !entries.some((e) => e.bib === bib));
  const finished = entries
    .filter((e) => finishes.has(e.bib))
    .map((e) => ({ ...e, seconds: finishes.get(e.bib) }));
  const dnf = entries.filter((e) => !finishes.has(e.bib));
  return { placed: rank(finished), dnf, unknown };
}
