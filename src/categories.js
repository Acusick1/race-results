import { formatTime } from './time.js';
import { row } from './sheet.js';
import { positions } from './rank.js';

const yearMonthDay = (isoDate) => isoDate.split('-').map(Number);

/** Age in whole years on the given day. A birthday on that day counts. */
export function ageOn(dob, date) {
  const [by, bm, bd] = yearMonthDay(dob);
  const [y, m, d] = yearMonthDay(date);
  const beforeBirthday = m < bm || (m === bm && d < bd);
  return y - by - (beforeBirthday ? 1 : 0);
}

const SEXES = ['F', 'M'];

// Lower age bound of each category, youngest first. Senior takes everyone
// under 40, even a date of birth after race day.
const CATEGORIES = [
  ['Senior', -Infinity],
  ['V40', 40],
  ['V50', 50],
  ['V60', 60],
];

const PODIUM = 3;

function categoryOf(age) {
  return CATEGORIES.findLast(([, from]) => age >= from)[0];
}

/**
 * Top three of each category, F then M, youngest category first. Runners who
 * share an overall position share their category position too (1, 2, 2, 4),
 * so a tie for third lists everyone on it. Categories with no finishers are
 * left out.
 */
export function categoryResults(placed, raceDate) {
  const inOrder = [...placed].sort((a, b) => a.position - b.position);
  const results = [];
  for (const sex of SEXES) {
    for (const [category] of CATEGORIES) {
      const members = inOrder.filter((r) => r.sex === sex && categoryOf(ageOn(r.dob, raceDate)) === category);
      if (members.length === 0) continue;
      const numbers = positions(members, (r) => r.position);
      const runners = members.map((runner, index) => ({ ...runner, categoryPosition: numbers[index] }));
      results.push({ sex, category, runners: runners.filter((r) => r.categoryPosition <= PODIUM) });
    }
  }
  return results;
}

const HEADINGS = { F: 'Women', M: 'Men' };

export function renderCategories(placed, raceDate) {
  const lines = [];
  for (const { sex, category, runners } of categoryResults(placed, raceDate)) {
    lines.push('', `${HEADINGS[sex]} ${category}`, ...runners.map((r) => row(r.categoryPosition, r, formatTime(r.seconds))));
  }
  return lines.join('\n');
}
