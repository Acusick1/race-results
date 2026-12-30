# race-results

Turns the finish line timings into a results sheet for the running club.

## Run

    node src/results.js data/entries.json data/finishes.csv

Entries give each runner's bib, name, club, sex and date of birth. The finishes
file is `bib,time` straight from the timing clock (`h:mm:ss` or `mm:ss`).

Runners with the same time share a position, and the next position is skipped
(1, 2, 2, 4). Anyone entered without a finish time is listed as DNF (did not finish).

Under the main sheet come the age category results, women and men separately:
Senior (under 40), V40 (40 to 49), V50 (50 to 59) and V60 (60 and over). Age is
taken on race day, so a runner whose birthday is that day is already the new
age. Each category with finishers lists its top three, sharing positions on
equal times as the main sheet does, so a tie for third lists everyone on it.

Clubs with three finishers also get a team score (sum of positions), men and women
separately. Add `--csv` on the end for the county website upload.

## Tests

    npm test
