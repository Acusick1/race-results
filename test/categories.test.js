import test from 'node:test';
import assert from 'node:assert/strict';
import { ageOn, categoryResults, renderCategories } from '../src/categories.js';

const RACE_DAY = '2027-03-14';
let nextBib = 1;
const finisher = (name, sex, dob, position) => ({ bib: nextBib++, name, sex, dob, position });
const summary = (categories) =>
  categories.map((c) => [c.sex, c.category, c.runners.map((r) => [r.name, r.categoryPosition])]);

test('a runner whose birthday is on race day is already the new age', () => {
  assert.equal(ageOn('1987-03-14', '2027-03-14'), 40);
  assert.equal(ageOn('1987-03-15', '2027-03-14'), 39);
});

test('finishers go into categories by sex and age on race day, empty ones left out', () => {
  const placed = [
    finisher('Senior M', 'M', '1987-03-15', 1), // 39 the day after
    finisher('V40 M', 'M', '1987-03-14', 2), // 40 on race day
    finisher('V50 F', 'F', '1977-03-14', 3), // 50
    finisher('V40 F', 'F', '1977-03-15', 4), // 49
    finisher('V60 F', 'F', '1967-03-14', 5), // 60
    finisher('Old V60 F', 'F', '1940-01-01', 6),
  ];
  assert.deepEqual(summary(categoryResults(placed, RACE_DAY)), [
    ['F', 'V40', [['V40 F', 1]]],
    ['F', 'V50', [['V50 F', 1]]],
    ['F', 'V60', [['V60 F', 1], ['Old V60 F', 2]]],
    ['M', 'Senior', [['Senior M', 1]]],
    ['M', 'V40', [['V40 M', 1]]],
  ]);
});

test('each category lists its top three, sharing tied positions as overall does', () => {
  const placed = [
    finisher('A', 'F', '1990-01-01', 1),
    finisher('B', 'F', '1990-01-01', 2),
    finisher('C', 'F', '1990-01-01', 2),
    finisher('D', 'F', '1990-01-01', 4),
    finisher('E', 'F', '1990-01-01', 5),
  ];
  assert.deepEqual(summary(categoryResults(placed, RACE_DAY)), [
    ['F', 'Senior', [['A', 1], ['B', 2], ['C', 2]]],
  ]);
});

test('a tie for third lists everyone sharing third', () => {
  const placed = [
    finisher('A', 'M', '1990-01-01', 1),
    finisher('B', 'M', '1990-01-01', 2),
    finisher('C', 'M', '1990-01-01', 3),
    finisher('D', 'M', '1990-01-01', 3),
    finisher('E', 'M', '1990-01-01', 5),
  ];
  assert.deepEqual(summary(categoryResults(placed, RACE_DAY)), [
    ['M', 'Senior', [['A', 1], ['B', 2], ['C', 3], ['D', 3]]],
  ]);
});

test('categories print under headings with category position, bib, name, club and time', () => {
  const placed = [
    { bib: 4, name: 'Tom Arkwell', club: 'Vale AC', sex: 'M', dob: '1971-01-09', seconds: 2465, position: 2 },
    { bib: 3, name: 'Farah Quill', sex: 'F', dob: '1967-11-20', seconds: 2980, position: 4 },
  ];
  const text = renderCategories(placed, RACE_DAY);
  assert.match(text, /Women V50\n\s+1\s+3\s+Farah Quill\s+Unattached\s+49:40/);
  assert.match(text, /Men V50\n\s+1\s+4\s+Tom Arkwell\s+Vale AC\s+41:05/);
  assert.ok(text.indexOf('Women V50') < text.indexOf('Men V50'));
});

test('a 29 February birthday counts from 1 March in other years', () => {
  assert.equal(ageOn('1988-02-29', '2027-02-28'), 38);
  assert.equal(ageOn('1988-02-29', '2027-03-01'), 39);
});

test('a date of birth after race day is a mistake that still lands in Senior, not a crash', () => {
  const placed = [finisher('Typo', 'F', '2030-01-01', 1)];
  assert.deepEqual(summary(categoryResults(placed, RACE_DAY)), [['F', 'Senior', [['Typo', 1]]]]);
});
