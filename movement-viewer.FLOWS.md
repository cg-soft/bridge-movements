# Main flows

## Choose tables and movement
- Start: index.html (opens on 10 tables, Web). Choose a table count, then a movement.
- Expect: that many tables, "Round 1 of N", matching comparison table and explanation.
- Steps: 12 tables. Expect: the 8-round Web follows the relay, in both versions. At 14 tables it is listed beside the 12-round Web, each with its number of rounds.

## Club or tournament
- Steps: change Game to "Tournament (26-28)". Expect: the table count stays, the movements and the comparison table change, and each movement plays 26, 27 or 28 boards. Changing back restores the club movements.
- Steps: 11 tables, Double Hesitation Mitchell. Expect: two bye-stands between tables 4 and 5, and no board sets B or C.
- Steps: 15, 17 and 19 tables, Web. Expect: part of a set C beside the last tables. At 19 tables boards 3-4 from sets B and C trade places for the last two rounds.
- Steps: open #15-W1513, then #15-M1512. Expect: Game changes to match each link.
- Steps: a phone-width window. Expect: Game and Tables share a line, with Movement below at full width.

## Step boards and players separately
- Steps: "Move boards", then "Move players"; the back arrows undo each. Arrow keys do one half-step.
- Expect: tokens slide; status reads "Boards at round 2, players at round 1", then "Round 2 of N". Neither gets more than one round ahead.

## Follow a pair
- Steps: click a player. Expect: both halves highlighted, "plays at tables ..." line; Clear removes it.

## Jump to a round / comparison table
- Steps: round number button (desktop); movement name in the comparison table. Expect: that round or movement.

## Side tables
- Steps: 10 tables, Web; step forward to round 4.
- Expect: new boards come from "Distributing table", used ones land on "Collecting table"; on reaching round 4 the empty distributing table is refilled from the collecting one. Stepping back reverses it. A board set that serves only one table has one "Side table" beside it instead (9 tables, Hesitation Bowman; 15 tables; 7 tables, Bowman): new boards come off the top of its pile and used ones go underneath. Every pile has its top board at the top left: boards leave from there and come back underneath, at the lower right, and a long pile runs on into a second column. Stepping back does the opposite. Where collected boards are needed in the opposite order (Bowman at 8, 10 and 14 tables; 14½ tables, Hesitation Appendix Web), the pile is reversed as it moves across. Howells keep a single side table, with a second pile when one can't give the right order; the 7- and 11-table movements and the 6-table Double Hesitation keep bye-stands, while the 6-table relay uses the side tables.

## Breadcrumb trails
- Steps: move players with no pair selected. Expect: no trails.
- Steps: select a moving pair. Expect: only its route, with a round number at each seat; solid up to now, hollow ahead. Clear removes it.

## Board direction and one-winner movements
- Boards are longer north to south, arrow at the north end; numbers stay upright.
- Steps: choose any "One-winner ..." movement and go to the last round (last two when there are 12).
- Expect: boards turn a quarter turn as they arrive, players keep their seats, a notice names the switched rounds; stepping back turns them upright. Hesitation movements turn the boards in the last round except at the pivot tables.

## Seeding note
- Steps: 11, 12 or 14 tables with 8 rounds of 3, or any Mitchell or Web from 15 tables up (half sizes too). Expect: a "Seeding" note with the number of rounds and four tables for strong pairs. The Hesitation Appendix Web shows it at 17 and 19 tables but not 15, where spreading the strong pairs is no more even. No other club movement shows it. Tournament: the Webs at 12 tables and from 16 tables up.

## ACBLscore files
- After any schedule change run `node movement-files/build.cjs`, then the check.
- Steps: change tables or movement. Expect: the ACBLscore line names that file and its boards per round. The download link gives PAIRS.zip.
- Steps: open "Movement description in ACBLscore" and "Final result of the test game", then change movement. Expect: both start closed, stay open once opened, and always show the selected file; every pair is ranked (N-S and E-W separately for two winners).
- Steps: choose the 3, 4, 19 or 20 table Mitchell (either version). Expect: a bold note giving ACBLscore's wrong boards per round and the right number. No other movement shows it.
- Steps: Tournament, 11, 15, 17 and 19 tables, two-winner Web. Expect: the summary line, the comparison table and the description inside the file say it is the same as ACBLscore's own; a note under ACBLscore says you can pick either; at 11 and 15 it adds that ACBLscore's own file says 33 or 30 boards in play. No other movement shows it.
- Steps: choose any size. Expect: in the Movement list, ACBL's choice for that size says ACBL. Where we recommend something else, an ACBL note says what ACBL prefers and why ours differs. Club 7 tables has a note but no mark, because the 13-round Howell is under Tournament. Club 16 to 20 tables have no mark either, and the note says why: ACBL prefers two sections, and this page shows only one-section games. Tournament 9 tables says "recommended, ACBL" and has no note.

## Planned half-table
- Steps: choose a half size, such as 8½. Expect: the 9-table movements with N-S at table 9 empty; that table is grey and its E-W pair sits out. The line at the top says which seat to leave empty, the ACBLscore line gives the phantom pair, and there is no late-pair button or test-game picture.
- Steps: 7½, 8½, 11½ and 12½ tables, recommended movement. Expect: one set of boards instead of two, and none at the empty table. At 9½ tables, boards still stop at table 10.
- Steps: 3½ and 4½ tables. Expect: the half-table is table 2, without boards.

## Two-way rover (6½ tables only)
- Steps: 6½ tables, second choice, "Two-Way Rover Mitchell". Expect: 12 rounds of 2 boards; pair 13 (dark) waits at the half-table in round 1. No late-pair or phantom-pair instructions, and there is a test-game picture.
- Steps: go to round 2, then round 3. Expect: into round 2 the two board stacks at each table swap and only pairs 13 and 6 move; into round 3 all E-W pairs and boards move, two stacks at a time. Boards turn in rounds 11 and 12.
- Steps: print guide cards. Expect: seven cards, with rounds spent at one table against the same pair on one line, such as "3-4". Table mats: seven pages, the last for the half-table.

## Late pair
- Steps: choose "Add a late pair", then step through the rounds. Expect: a grey half-table appears; the late pair (dark) waits there in round 1, then takes one seat a round, and the pair it replaces waits there instead. Boards and all other pairs move as before. The button stays on when the movement changes.
- Steps: 3 tables, two-winner Mitchell. Expect: it says a late pair can't join and offers the one-winner version, keeping the current round.
- Steps: with a late pair added, open "How to change the file after round 1". Expect: the ACBLscore line and the steps name the late-pair file (normal name plus L), with notes for Bridgemate, BridgePad and BridgePal. Both disappear when the late pair is removed, and with the two-winner 3-table Mitchell.
- Late-pair files must keep round 1 seat for seat and must not renumber anyone, or ACBLscore loses the round 1 scores in the switch. The check compares them.

## Table mats
- Steps: choose "Print table mats" and look at the print preview. Expect: one portrait page per table for the movement on screen, on Letter or A4, with each side's words facing that player. Try 14 tables, Bowman (12 rounds) and a one-winner movement (rounds marked "turn").
- Steps: a half size. Expect: the half-table's mat says to leave N-S empty. With a late pair added: an extra "Half-table" page.
- Close the preview and click anywhere. Expect: printing from the browser menu prints the ordinary page again.

## Guide cards
- Steps: choose "Print guide cards". Expect: portrait pages with up to nine cards each, one for every pair that moves, giving table, direction, opponents and boards for each round. Stationary pairs get none. With a late pair added, it has a card too.
- Steps: a half size. Expect: "Sit out" in the round a pair visits the half-table.

## Links to a movement
- Steps: choose 11½ tables and a Web, then "Copy link". Expect: "Link copied" for two seconds, and the address ends in #11.5-W1208. Opening it shows the same tables and movement.
- Steps: add a late pair at 12 tables. Expect: the address names the late-pair file, and opening it shows the late pair.
- Expect: an unknown link opens 10 tables, Web. Opening the plain page leaves the address alone until something is chosen.
