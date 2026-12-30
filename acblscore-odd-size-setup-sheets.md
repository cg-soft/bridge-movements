# ACBLscore movement files: 6, 9, 13, 15, 17 and 19 tables

Six one-winner movements. Every pair plays all 24 boards and never meets the same opponents twice.

These files have not been opened in ACBLscore itself. Run the test below before using one in a real game.

## Install and test

1. Copy the .MOV files into ACBLscore's MOV folder (normally `C:\ACBLSCOR\MOV`).
2. Create a practice game, choose External as the movement and pick the file by name.
3. Set 3 boards per round for 6 and 9 tables, or 2 boards per round for the others. The total must be 24.
4. Use EDMOV to display the movement and compare a few rounds with the schedule below.
5. Enter a few scores, including some in the last round, and check that they go to the right pairs.

## Rules for all six

- Pair numbers: the N-S pair starting at table 1 is pair 1, at table 2 pair 2, and so on. E-W numbers continue from there, so with 13 tables E-W at table 1 is pair 14.
- Last round: pairs move as usual, then turn the board so the arrows are switched at every table except the pivot tables. The files already score it this way.
- Play every round. Stopping early loses the arrow switch, and pairs miss boards.
- Schedule cells read `N-S pair v E-W pair / board set`.

## 6 tables: DH0608.MOV

Double Hesitation Mitchell, 8 rounds of 3 boards. Pairs meet 8 of 11 opponents.

- Board sets needed: one, with no sharing.
- Stationary: N-S at tables 1, 3, 4 and 5.
- Pivots: tables 2 and 6.
- Bye-stands: between tables 4 and 5 (starts with 13-15), and between tables 6 and 1 (starts with 22-24).
- Moving pairs: E-W go up one table. From E-W 6 go to N-S 2, then N-S 6, then E-W 1.
- Boards: down one stop, counting each bye-stand as a stop. Table 1 sends boards to the 6/1 bye-stand, and table 5 to the 4/5 bye-stand.

Starting boards:

| Table | 1 | 2 | 3 | 4 | 5 | 6 |
|---|---|---|---|---|---|---|
| Boards | 1-3 | 4-6 | 7-9 | 10-12 | 16-18 | 19-21 |

Board sets: 1 = 1-3, 2 = 4-6, 3 = 7-9, 4 = 10-12, 5 = 13-15, 6 = 16-18, 7 = 19-21, 8 = 22-24

| Table | R1 | R2 | R3 | R4 | R5 | R6 | R7 | R8 |
|---|---|---|---|---|---|---|---|---|
| 1 | 1 v 7 / 1 | 1 v 6 / 2 | 1 v 2 / 3 | 1 v 12 / 4 | 1 v 11 / 5 | 1 v 10 / 6 | 1 v 9 / 7 | 8 v 1 / 8 |
| 2 | 2 v 8 / 2 | 12 v 7 / 3 | 11 v 6 / 4 | 10 v 2 / 5 | 9 v 12 / 6 | 8 v 11 / 7 | 7 v 10 / 8 | 6 v 9 / 1 |
| 3 | 3 v 9 / 3 | 3 v 8 / 4 | 3 v 7 / 5 | 3 v 6 / 6 | 3 v 2 / 7 | 3 v 12 / 8 | 3 v 11 / 1 | 10 v 3 / 2 |
| 4 | 4 v 10 / 4 | 4 v 9 / 5 | 4 v 8 / 6 | 4 v 7 / 7 | 4 v 6 / 8 | 4 v 2 / 1 | 4 v 12 / 2 | 11 v 4 / 3 |
| 5 | 5 v 11 / 6 | 5 v 10 / 7 | 5 v 9 / 8 | 5 v 8 / 1 | 5 v 7 / 2 | 5 v 6 / 3 | 5 v 2 / 4 | 12 v 5 / 5 |
| 6 | 6 v 12 / 7 | 2 v 11 / 8 | 12 v 10 / 1 | 11 v 9 / 2 | 10 v 8 / 3 | 9 v 7 / 4 | 8 v 6 / 5 | 7 v 2 / 6 |

## 9 tables: HB0908.MOV

Hesitation Bowman, 8 rounds of 3 boards. Pairs meet 8 of 17 opponents.

- Stationary: every N-S pair except at table 8, the pivot.
- Moving pairs: E-W go up one table. From E-W 9 go to N-S 8, then E-W 1.
- After round 4 only: E-W go up two tables. From E-W 8 go to N-S 8, from E-W 9 to E-W 1, and from N-S 8 to E-W 2.
- First board set: tables 1-8. Boards go down one table, and table 1 sends its boards to table 8.
- Table 9: use the second set. Take each new set from a side table. Each table plays its sets in falling order.
- Two sets are enough, with no sharing.

Starting boards:

| Table | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 |
|---|---|---|---|---|---|---|---|---|---|
| Boards | 1-3 | 4-6 | 7-9 | 10-12 | 13-15 | 16-18 | 19-21 | 22-24 | 19-21 |

Board sets: 1 = 1-3, 2 = 4-6, 3 = 7-9, 4 = 10-12, 5 = 13-15, 6 = 16-18, 7 = 19-21, 8 = 22-24

| Table | R1 | R2 | R3 | R4 | R5 | R6 | R7 | R8 |
|---|---|---|---|---|---|---|---|---|
| 1 | 1 v 10 / 1 | 1 v 8 / 2 | 1 v 18 / 3 | 1 v 17 / 4 | 1 v 15 / 5 | 1 v 14 / 6 | 1 v 13 / 7 | 12 v 1 / 8 |
| 2 | 2 v 11 / 2 | 2 v 10 / 3 | 2 v 8 / 4 | 2 v 18 / 5 | 2 v 16 / 6 | 2 v 15 / 7 | 2 v 14 / 8 | 13 v 2 / 1 |
| 3 | 3 v 12 / 3 | 3 v 11 / 4 | 3 v 10 / 5 | 3 v 8 / 6 | 3 v 17 / 7 | 3 v 16 / 8 | 3 v 15 / 1 | 14 v 3 / 2 |
| 4 | 4 v 13 / 4 | 4 v 12 / 5 | 4 v 11 / 6 | 4 v 10 / 7 | 4 v 18 / 8 | 4 v 17 / 1 | 4 v 16 / 2 | 15 v 4 / 3 |
| 5 | 5 v 14 / 5 | 5 v 13 / 6 | 5 v 12 / 7 | 5 v 11 / 8 | 5 v 8 / 1 | 5 v 18 / 2 | 5 v 17 / 3 | 16 v 5 / 4 |
| 6 | 6 v 15 / 6 | 6 v 14 / 7 | 6 v 13 / 8 | 6 v 12 / 1 | 6 v 10 / 2 | 6 v 8 / 3 | 6 v 18 / 4 | 17 v 6 / 5 |
| 7 | 7 v 16 / 7 | 7 v 15 / 8 | 7 v 14 / 1 | 7 v 13 / 2 | 7 v 11 / 3 | 7 v 10 / 4 | 7 v 8 / 5 | 18 v 7 / 6 |
| 8 | 8 v 17 / 8 | 18 v 16 / 1 | 17 v 15 / 2 | 16 v 14 / 3 | 14 v 12 / 4 | 13 v 11 / 5 | 12 v 10 / 6 | 11 v 8 / 7 |
| 9 | 9 v 18 / 7 | 9 v 17 / 6 | 9 v 16 / 5 | 9 v 15 / 4 | 9 v 13 / 3 | 9 v 12 / 2 | 9 v 11 / 1 | 10 v 9 / 8 |

## 13 tables: HB1312.MOV

Hesitation Bowman, 12 rounds of 2 boards. Pairs meet 12 of 25 opponents.

- Stationary: every N-S pair except at table 12, the pivot.
- Moving pairs: E-W go up one table. From E-W 13 go to N-S 12, then E-W 1.
- After round 6 only: E-W go up two tables. From E-W 12 go to N-S 12, from E-W 13 to E-W 1, and from N-S 12 to E-W 2.
- First board set: tables 1-12. Boards go down one table, and table 1 sends its boards to table 12.
- Table 13: use the second set. Take each new set from a side table. Each table plays its sets in falling order.
- Two sets are enough, with no sharing.

Starting boards:

| Table | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Boards | 1-2 | 3-4 | 5-6 | 7-8 | 9-10 | 11-12 | 13-14 | 15-16 | 17-18 | 19-20 | 21-22 | 23-24 | 21-22 |

Board sets: 1 = 1-2, 2 = 3-4, 3 = 5-6, 4 = 7-8, 5 = 9-10, 6 = 11-12, 7 = 13-14, 8 = 15-16, 9 = 17-18, 10 = 19-20, 11 = 21-22, 12 = 23-24

| Table | R1 | R2 | R3 | R4 | R5 | R6 | R7 | R8 | R9 | R10 | R11 | R12 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 1 v 14 / 1 | 1 v 12 / 2 | 1 v 26 / 3 | 1 v 25 / 4 | 1 v 24 / 5 | 1 v 23 / 6 | 1 v 21 / 7 | 1 v 20 / 8 | 1 v 19 / 9 | 1 v 18 / 10 | 1 v 17 / 11 | 16 v 1 / 12 |
| 2 | 2 v 15 / 2 | 2 v 14 / 3 | 2 v 12 / 4 | 2 v 26 / 5 | 2 v 25 / 6 | 2 v 24 / 7 | 2 v 22 / 8 | 2 v 21 / 9 | 2 v 20 / 10 | 2 v 19 / 11 | 2 v 18 / 12 | 17 v 2 / 1 |
| 3 | 3 v 16 / 3 | 3 v 15 / 4 | 3 v 14 / 5 | 3 v 12 / 6 | 3 v 26 / 7 | 3 v 25 / 8 | 3 v 23 / 9 | 3 v 22 / 10 | 3 v 21 / 11 | 3 v 20 / 12 | 3 v 19 / 1 | 18 v 3 / 2 |
| 4 | 4 v 17 / 4 | 4 v 16 / 5 | 4 v 15 / 6 | 4 v 14 / 7 | 4 v 12 / 8 | 4 v 26 / 9 | 4 v 24 / 10 | 4 v 23 / 11 | 4 v 22 / 12 | 4 v 21 / 1 | 4 v 20 / 2 | 19 v 4 / 3 |
| 5 | 5 v 18 / 5 | 5 v 17 / 6 | 5 v 16 / 7 | 5 v 15 / 8 | 5 v 14 / 9 | 5 v 12 / 10 | 5 v 25 / 11 | 5 v 24 / 12 | 5 v 23 / 1 | 5 v 22 / 2 | 5 v 21 / 3 | 20 v 5 / 4 |
| 6 | 6 v 19 / 6 | 6 v 18 / 7 | 6 v 17 / 8 | 6 v 16 / 9 | 6 v 15 / 10 | 6 v 14 / 11 | 6 v 26 / 12 | 6 v 25 / 1 | 6 v 24 / 2 | 6 v 23 / 3 | 6 v 22 / 4 | 21 v 6 / 5 |
| 7 | 7 v 20 / 7 | 7 v 19 / 8 | 7 v 18 / 9 | 7 v 17 / 10 | 7 v 16 / 11 | 7 v 15 / 12 | 7 v 12 / 1 | 7 v 26 / 2 | 7 v 25 / 3 | 7 v 24 / 4 | 7 v 23 / 5 | 22 v 7 / 6 |
| 8 | 8 v 21 / 8 | 8 v 20 / 9 | 8 v 19 / 10 | 8 v 18 / 11 | 8 v 17 / 12 | 8 v 16 / 1 | 8 v 14 / 2 | 8 v 12 / 3 | 8 v 26 / 4 | 8 v 25 / 5 | 8 v 24 / 6 | 23 v 8 / 7 |
| 9 | 9 v 22 / 9 | 9 v 21 / 10 | 9 v 20 / 11 | 9 v 19 / 12 | 9 v 18 / 1 | 9 v 17 / 2 | 9 v 15 / 3 | 9 v 14 / 4 | 9 v 12 / 5 | 9 v 26 / 6 | 9 v 25 / 7 | 24 v 9 / 8 |
| 10 | 10 v 23 / 10 | 10 v 22 / 11 | 10 v 21 / 12 | 10 v 20 / 1 | 10 v 19 / 2 | 10 v 18 / 3 | 10 v 16 / 4 | 10 v 15 / 5 | 10 v 14 / 6 | 10 v 12 / 7 | 10 v 26 / 8 | 25 v 10 / 9 |
| 11 | 11 v 24 / 11 | 11 v 23 / 12 | 11 v 22 / 1 | 11 v 21 / 2 | 11 v 20 / 3 | 11 v 19 / 4 | 11 v 17 / 5 | 11 v 16 / 6 | 11 v 15 / 7 | 11 v 14 / 8 | 11 v 12 / 9 | 26 v 11 / 10 |
| 12 | 12 v 25 / 12 | 26 v 24 / 1 | 25 v 23 / 2 | 24 v 22 / 3 | 23 v 21 / 4 | 22 v 20 / 5 | 20 v 18 / 6 | 19 v 17 / 7 | 18 v 16 / 8 | 17 v 15 / 9 | 16 v 14 / 10 | 15 v 12 / 11 |
| 13 | 13 v 26 / 11 | 13 v 25 / 10 | 13 v 24 / 9 | 13 v 23 / 8 | 13 v 22 / 7 | 13 v 21 / 6 | 13 v 19 / 5 | 13 v 18 / 4 | 13 v 17 / 3 | 13 v 16 / 2 | 13 v 15 / 1 | 14 v 13 / 12 |

## 15 tables: HW1512.MOV

Hesitation Appendix Web, 12 rounds of 2 boards. Pairs meet 12 of 29 opponents.

- Stationary: every N-S pair except at table 12, the pivot.
- Moving pairs: E-W go up one table. From E-W 15 go to N-S 12, then E-W 1.
- After round 6 only: E-W go up two tables. From E-W 14 go to N-S 12, from E-W 15 to E-W 1, and from N-S 12 to E-W 2.
- First board set: tables 1-12. Boards go down one table, and table 1 sends its boards to table 12.
- Table 13: use the second set. Take each new set from a side table. Each table plays its sets in rising order.
- Tables 14-15: use the second set (or a third set). Boards go down one table within this group; table 14 returns boards to a side table and table 15 takes its next set from there. Each table plays its sets in falling order.
- With only two sets, tables share in 2 rounds: round 6, tables 13 and 15 (boards 11-12); round 12, tables 13 and 15 (boards 23-24).

Starting boards:

| Table | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | 14 | 15 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Boards | 1-2 | 3-4 | 5-6 | 7-8 | 9-10 | 11-12 | 13-14 | 15-16 | 17-18 | 19-20 | 21-22 | 23-24 | 1-2 | 23-24 | 21-22 |

Board sets: 1 = 1-2, 2 = 3-4, 3 = 5-6, 4 = 7-8, 5 = 9-10, 6 = 11-12, 7 = 13-14, 8 = 15-16, 9 = 17-18, 10 = 19-20, 11 = 21-22, 12 = 23-24

| Table | R1 | R2 | R3 | R4 | R5 | R6 | R7 | R8 | R9 | R10 | R11 | R12 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 1 v 16 / 1 | 1 v 12 / 2 | 1 v 30 / 3 | 1 v 29 / 4 | 1 v 28 / 5 | 1 v 27 / 6 | 1 v 25 / 7 | 1 v 24 / 8 | 1 v 23 / 9 | 1 v 22 / 10 | 1 v 21 / 11 | 20 v 1 / 12 |
| 2 | 2 v 17 / 2 | 2 v 16 / 3 | 2 v 12 / 4 | 2 v 30 / 5 | 2 v 29 / 6 | 2 v 28 / 7 | 2 v 26 / 8 | 2 v 25 / 9 | 2 v 24 / 10 | 2 v 23 / 11 | 2 v 22 / 12 | 21 v 2 / 1 |
| 3 | 3 v 18 / 3 | 3 v 17 / 4 | 3 v 16 / 5 | 3 v 12 / 6 | 3 v 30 / 7 | 3 v 29 / 8 | 3 v 27 / 9 | 3 v 26 / 10 | 3 v 25 / 11 | 3 v 24 / 12 | 3 v 23 / 1 | 22 v 3 / 2 |
| 4 | 4 v 19 / 4 | 4 v 18 / 5 | 4 v 17 / 6 | 4 v 16 / 7 | 4 v 12 / 8 | 4 v 30 / 9 | 4 v 28 / 10 | 4 v 27 / 11 | 4 v 26 / 12 | 4 v 25 / 1 | 4 v 24 / 2 | 23 v 4 / 3 |
| 5 | 5 v 20 / 5 | 5 v 19 / 6 | 5 v 18 / 7 | 5 v 17 / 8 | 5 v 16 / 9 | 5 v 12 / 10 | 5 v 29 / 11 | 5 v 28 / 12 | 5 v 27 / 1 | 5 v 26 / 2 | 5 v 25 / 3 | 24 v 5 / 4 |
| 6 | 6 v 21 / 6 | 6 v 20 / 7 | 6 v 19 / 8 | 6 v 18 / 9 | 6 v 17 / 10 | 6 v 16 / 11 | 6 v 30 / 12 | 6 v 29 / 1 | 6 v 28 / 2 | 6 v 27 / 3 | 6 v 26 / 4 | 25 v 6 / 5 |
| 7 | 7 v 22 / 7 | 7 v 21 / 8 | 7 v 20 / 9 | 7 v 19 / 10 | 7 v 18 / 11 | 7 v 17 / 12 | 7 v 12 / 1 | 7 v 30 / 2 | 7 v 29 / 3 | 7 v 28 / 4 | 7 v 27 / 5 | 26 v 7 / 6 |
| 8 | 8 v 23 / 8 | 8 v 22 / 9 | 8 v 21 / 10 | 8 v 20 / 11 | 8 v 19 / 12 | 8 v 18 / 1 | 8 v 16 / 2 | 8 v 12 / 3 | 8 v 30 / 4 | 8 v 29 / 5 | 8 v 28 / 6 | 27 v 8 / 7 |
| 9 | 9 v 24 / 9 | 9 v 23 / 10 | 9 v 22 / 11 | 9 v 21 / 12 | 9 v 20 / 1 | 9 v 19 / 2 | 9 v 17 / 3 | 9 v 16 / 4 | 9 v 12 / 5 | 9 v 30 / 6 | 9 v 29 / 7 | 28 v 9 / 8 |
| 10 | 10 v 25 / 10 | 10 v 24 / 11 | 10 v 23 / 12 | 10 v 22 / 1 | 10 v 21 / 2 | 10 v 20 / 3 | 10 v 18 / 4 | 10 v 17 / 5 | 10 v 16 / 6 | 10 v 12 / 7 | 10 v 30 / 8 | 29 v 10 / 9 |
| 11 | 11 v 26 / 11 | 11 v 25 / 12 | 11 v 24 / 1 | 11 v 23 / 2 | 11 v 22 / 3 | 11 v 21 / 4 | 11 v 19 / 5 | 11 v 18 / 6 | 11 v 17 / 7 | 11 v 16 / 8 | 11 v 12 / 9 | 30 v 11 / 10 |
| 12 | 12 v 27 / 12 | 30 v 26 / 1 | 29 v 25 / 2 | 28 v 24 / 3 | 27 v 23 / 4 | 26 v 22 / 5 | 24 v 20 / 6 | 23 v 19 / 7 | 22 v 18 / 8 | 21 v 17 / 9 | 20 v 16 / 10 | 19 v 12 / 11 |
| 13 | 13 v 28 / 1 | 13 v 27 / 2 | 13 v 26 / 3 | 13 v 25 / 4 | 13 v 24 / 5 | 13 v 23 / 6 | 13 v 21 / 7 | 13 v 20 / 8 | 13 v 19 / 9 | 13 v 18 / 10 | 13 v 17 / 11 | 16 v 13 / 12 |
| 14 | 14 v 29 / 12 | 14 v 28 / 11 | 14 v 27 / 10 | 14 v 26 / 9 | 14 v 25 / 8 | 14 v 24 / 7 | 14 v 22 / 6 | 14 v 21 / 5 | 14 v 20 / 4 | 14 v 19 / 3 | 14 v 18 / 2 | 17 v 14 / 1 |
| 15 | 15 v 30 / 11 | 15 v 29 / 10 | 15 v 28 / 9 | 15 v 27 / 8 | 15 v 26 / 7 | 15 v 25 / 6 | 15 v 23 / 5 | 15 v 22 / 4 | 15 v 21 / 3 | 15 v 20 / 2 | 15 v 19 / 1 | 18 v 15 / 12 |

## 17 tables: HW1712.MOV

Hesitation Appendix Web, 12 rounds of 2 boards. Pairs meet 12 of 33 opponents.

- Stationary: every N-S pair except at table 12, the pivot.
- Moving pairs: E-W go up one table. From E-W 17 go to N-S 12, then E-W 1.
- After round 6 only: E-W go up two tables. From E-W 16 go to N-S 12, from E-W 17 to E-W 1, and from N-S 12 to E-W 2.
- First board set: tables 1-12. Boards go down one table, and table 1 sends its boards to table 12.
- Tables 13-14: use the second set. Boards go down one table within this group; table 13 returns boards to a side table and table 14 takes its next set from there. Each table plays its sets in rising order.
- Tables 15-17: use the second set (or a third set). Boards go down one table within this group; table 15 returns boards to a side table and table 17 takes its next set from there. Each table plays its sets in falling order.
- With only two sets, tables share in 4 rounds: round 1, tables 13 and 15 (boards 1-2); round 6, tables 13 and 17 (boards 11-12); round 6, tables 14 and 16 (boards 13-14); round 7, tables 13 and 15 (boards 13-14); round 12, tables 14 and 16 (boards 1-2); round 12, tables 13 and 17 (boards 23-24).

Starting boards:

| Table | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | 14 | 15 | 16 | 17 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Boards | 1-2 | 3-4 | 5-6 | 7-8 | 9-10 | 11-12 | 13-14 | 15-16 | 17-18 | 19-20 | 21-22 | 23-24 | 1-2 | 3-4 | 1-2 | 23-24 | 21-22 |

Board sets: 1 = 1-2, 2 = 3-4, 3 = 5-6, 4 = 7-8, 5 = 9-10, 6 = 11-12, 7 = 13-14, 8 = 15-16, 9 = 17-18, 10 = 19-20, 11 = 21-22, 12 = 23-24

| Table | R1 | R2 | R3 | R4 | R5 | R6 | R7 | R8 | R9 | R10 | R11 | R12 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 1 v 18 / 1 | 1 v 12 / 2 | 1 v 34 / 3 | 1 v 33 / 4 | 1 v 32 / 5 | 1 v 31 / 6 | 1 v 29 / 7 | 1 v 28 / 8 | 1 v 27 / 9 | 1 v 26 / 10 | 1 v 25 / 11 | 24 v 1 / 12 |
| 2 | 2 v 19 / 2 | 2 v 18 / 3 | 2 v 12 / 4 | 2 v 34 / 5 | 2 v 33 / 6 | 2 v 32 / 7 | 2 v 30 / 8 | 2 v 29 / 9 | 2 v 28 / 10 | 2 v 27 / 11 | 2 v 26 / 12 | 25 v 2 / 1 |
| 3 | 3 v 20 / 3 | 3 v 19 / 4 | 3 v 18 / 5 | 3 v 12 / 6 | 3 v 34 / 7 | 3 v 33 / 8 | 3 v 31 / 9 | 3 v 30 / 10 | 3 v 29 / 11 | 3 v 28 / 12 | 3 v 27 / 1 | 26 v 3 / 2 |
| 4 | 4 v 21 / 4 | 4 v 20 / 5 | 4 v 19 / 6 | 4 v 18 / 7 | 4 v 12 / 8 | 4 v 34 / 9 | 4 v 32 / 10 | 4 v 31 / 11 | 4 v 30 / 12 | 4 v 29 / 1 | 4 v 28 / 2 | 27 v 4 / 3 |
| 5 | 5 v 22 / 5 | 5 v 21 / 6 | 5 v 20 / 7 | 5 v 19 / 8 | 5 v 18 / 9 | 5 v 12 / 10 | 5 v 33 / 11 | 5 v 32 / 12 | 5 v 31 / 1 | 5 v 30 / 2 | 5 v 29 / 3 | 28 v 5 / 4 |
| 6 | 6 v 23 / 6 | 6 v 22 / 7 | 6 v 21 / 8 | 6 v 20 / 9 | 6 v 19 / 10 | 6 v 18 / 11 | 6 v 34 / 12 | 6 v 33 / 1 | 6 v 32 / 2 | 6 v 31 / 3 | 6 v 30 / 4 | 29 v 6 / 5 |
| 7 | 7 v 24 / 7 | 7 v 23 / 8 | 7 v 22 / 9 | 7 v 21 / 10 | 7 v 20 / 11 | 7 v 19 / 12 | 7 v 12 / 1 | 7 v 34 / 2 | 7 v 33 / 3 | 7 v 32 / 4 | 7 v 31 / 5 | 30 v 7 / 6 |
| 8 | 8 v 25 / 8 | 8 v 24 / 9 | 8 v 23 / 10 | 8 v 22 / 11 | 8 v 21 / 12 | 8 v 20 / 1 | 8 v 18 / 2 | 8 v 12 / 3 | 8 v 34 / 4 | 8 v 33 / 5 | 8 v 32 / 6 | 31 v 8 / 7 |
| 9 | 9 v 26 / 9 | 9 v 25 / 10 | 9 v 24 / 11 | 9 v 23 / 12 | 9 v 22 / 1 | 9 v 21 / 2 | 9 v 19 / 3 | 9 v 18 / 4 | 9 v 12 / 5 | 9 v 34 / 6 | 9 v 33 / 7 | 32 v 9 / 8 |
| 10 | 10 v 27 / 10 | 10 v 26 / 11 | 10 v 25 / 12 | 10 v 24 / 1 | 10 v 23 / 2 | 10 v 22 / 3 | 10 v 20 / 4 | 10 v 19 / 5 | 10 v 18 / 6 | 10 v 12 / 7 | 10 v 34 / 8 | 33 v 10 / 9 |
| 11 | 11 v 28 / 11 | 11 v 27 / 12 | 11 v 26 / 1 | 11 v 25 / 2 | 11 v 24 / 3 | 11 v 23 / 4 | 11 v 21 / 5 | 11 v 20 / 6 | 11 v 19 / 7 | 11 v 18 / 8 | 11 v 12 / 9 | 34 v 11 / 10 |
| 12 | 12 v 29 / 12 | 34 v 28 / 1 | 33 v 27 / 2 | 32 v 26 / 3 | 31 v 25 / 4 | 30 v 24 / 5 | 28 v 22 / 6 | 27 v 21 / 7 | 26 v 20 / 8 | 25 v 19 / 9 | 24 v 18 / 10 | 23 v 12 / 11 |
| 13 | 13 v 30 / 1 | 13 v 29 / 2 | 13 v 28 / 3 | 13 v 27 / 4 | 13 v 26 / 5 | 13 v 25 / 6 | 13 v 23 / 7 | 13 v 22 / 8 | 13 v 21 / 9 | 13 v 20 / 10 | 13 v 19 / 11 | 18 v 13 / 12 |
| 14 | 14 v 31 / 2 | 14 v 30 / 3 | 14 v 29 / 4 | 14 v 28 / 5 | 14 v 27 / 6 | 14 v 26 / 7 | 14 v 24 / 8 | 14 v 23 / 9 | 14 v 22 / 10 | 14 v 21 / 11 | 14 v 20 / 12 | 19 v 14 / 1 |
| 15 | 15 v 32 / 1 | 15 v 31 / 12 | 15 v 30 / 11 | 15 v 29 / 10 | 15 v 28 / 9 | 15 v 27 / 8 | 15 v 25 / 7 | 15 v 24 / 6 | 15 v 23 / 5 | 15 v 22 / 4 | 15 v 21 / 3 | 20 v 15 / 2 |
| 16 | 16 v 33 / 12 | 16 v 32 / 11 | 16 v 31 / 10 | 16 v 30 / 9 | 16 v 29 / 8 | 16 v 28 / 7 | 16 v 26 / 6 | 16 v 25 / 5 | 16 v 24 / 4 | 16 v 23 / 3 | 16 v 22 / 2 | 21 v 16 / 1 |
| 17 | 17 v 34 / 11 | 17 v 33 / 10 | 17 v 32 / 9 | 17 v 31 / 8 | 17 v 30 / 7 | 17 v 29 / 6 | 17 v 27 / 5 | 17 v 26 / 4 | 17 v 25 / 3 | 17 v 24 / 2 | 17 v 23 / 1 | 22 v 17 / 12 |

## 19 tables: HW1912.MOV

Hesitation Appendix Web, 12 rounds of 2 boards. Pairs meet 12 of 37 opponents.

- Stationary: every N-S pair except at table 12, the pivot.
- Moving pairs: E-W go up one table. From E-W 19 go to N-S 12, then E-W 1.
- After round 6 only: E-W go up two tables. From E-W 18 go to N-S 12, from E-W 19 to E-W 1, and from N-S 12 to E-W 2.
- First board set: tables 1-12. Boards go down one table, and table 1 sends its boards to table 12.
- Tables 13-15: use the second set. Boards go down one table within this group; table 13 returns boards to a side table and table 15 takes its next set from there. Each table plays its sets in rising order.
- Tables 16-19: use the second set (or a third set). Boards go down one table within this group; table 16 returns boards to a side table and table 19 takes its next set from there. Each table plays its sets in falling order.
- With only two sets, tables share in 6 rounds: round 1, tables 13 and 17 (boards 1-2); round 1, tables 14 and 16 (boards 3-4); round 5, tables 15 and 19 (boards 13-14); round 6, tables 13 and 19 (boards 11-12); round 6, tables 14 and 18 (boards 13-14); round 6, tables 15 and 17 (boards 15-16); round 7, tables 13 and 17 (boards 13-14); round 7, tables 14 and 16 (boards 15-16); round 11, tables 15 and 19 (boards 1-2); round 12, tables 14 and 18 (boards 1-2); round 12, tables 15 and 17 (boards 3-4); round 12, tables 13 and 19 (boards 23-24).

Starting boards:

| Table | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | 14 | 15 | 16 | 17 | 18 | 19 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Boards | 1-2 | 3-4 | 5-6 | 7-8 | 9-10 | 11-12 | 13-14 | 15-16 | 17-18 | 19-20 | 21-22 | 23-24 | 1-2 | 3-4 | 5-6 | 3-4 | 1-2 | 23-24 | 21-22 |

Board sets: 1 = 1-2, 2 = 3-4, 3 = 5-6, 4 = 7-8, 5 = 9-10, 6 = 11-12, 7 = 13-14, 8 = 15-16, 9 = 17-18, 10 = 19-20, 11 = 21-22, 12 = 23-24

| Table | R1 | R2 | R3 | R4 | R5 | R6 | R7 | R8 | R9 | R10 | R11 | R12 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 1 v 20 / 1 | 1 v 12 / 2 | 1 v 38 / 3 | 1 v 37 / 4 | 1 v 36 / 5 | 1 v 35 / 6 | 1 v 33 / 7 | 1 v 32 / 8 | 1 v 31 / 9 | 1 v 30 / 10 | 1 v 29 / 11 | 28 v 1 / 12 |
| 2 | 2 v 21 / 2 | 2 v 20 / 3 | 2 v 12 / 4 | 2 v 38 / 5 | 2 v 37 / 6 | 2 v 36 / 7 | 2 v 34 / 8 | 2 v 33 / 9 | 2 v 32 / 10 | 2 v 31 / 11 | 2 v 30 / 12 | 29 v 2 / 1 |
| 3 | 3 v 22 / 3 | 3 v 21 / 4 | 3 v 20 / 5 | 3 v 12 / 6 | 3 v 38 / 7 | 3 v 37 / 8 | 3 v 35 / 9 | 3 v 34 / 10 | 3 v 33 / 11 | 3 v 32 / 12 | 3 v 31 / 1 | 30 v 3 / 2 |
| 4 | 4 v 23 / 4 | 4 v 22 / 5 | 4 v 21 / 6 | 4 v 20 / 7 | 4 v 12 / 8 | 4 v 38 / 9 | 4 v 36 / 10 | 4 v 35 / 11 | 4 v 34 / 12 | 4 v 33 / 1 | 4 v 32 / 2 | 31 v 4 / 3 |
| 5 | 5 v 24 / 5 | 5 v 23 / 6 | 5 v 22 / 7 | 5 v 21 / 8 | 5 v 20 / 9 | 5 v 12 / 10 | 5 v 37 / 11 | 5 v 36 / 12 | 5 v 35 / 1 | 5 v 34 / 2 | 5 v 33 / 3 | 32 v 5 / 4 |
| 6 | 6 v 25 / 6 | 6 v 24 / 7 | 6 v 23 / 8 | 6 v 22 / 9 | 6 v 21 / 10 | 6 v 20 / 11 | 6 v 38 / 12 | 6 v 37 / 1 | 6 v 36 / 2 | 6 v 35 / 3 | 6 v 34 / 4 | 33 v 6 / 5 |
| 7 | 7 v 26 / 7 | 7 v 25 / 8 | 7 v 24 / 9 | 7 v 23 / 10 | 7 v 22 / 11 | 7 v 21 / 12 | 7 v 12 / 1 | 7 v 38 / 2 | 7 v 37 / 3 | 7 v 36 / 4 | 7 v 35 / 5 | 34 v 7 / 6 |
| 8 | 8 v 27 / 8 | 8 v 26 / 9 | 8 v 25 / 10 | 8 v 24 / 11 | 8 v 23 / 12 | 8 v 22 / 1 | 8 v 20 / 2 | 8 v 12 / 3 | 8 v 38 / 4 | 8 v 37 / 5 | 8 v 36 / 6 | 35 v 8 / 7 |
| 9 | 9 v 28 / 9 | 9 v 27 / 10 | 9 v 26 / 11 | 9 v 25 / 12 | 9 v 24 / 1 | 9 v 23 / 2 | 9 v 21 / 3 | 9 v 20 / 4 | 9 v 12 / 5 | 9 v 38 / 6 | 9 v 37 / 7 | 36 v 9 / 8 |
| 10 | 10 v 29 / 10 | 10 v 28 / 11 | 10 v 27 / 12 | 10 v 26 / 1 | 10 v 25 / 2 | 10 v 24 / 3 | 10 v 22 / 4 | 10 v 21 / 5 | 10 v 20 / 6 | 10 v 12 / 7 | 10 v 38 / 8 | 37 v 10 / 9 |
| 11 | 11 v 30 / 11 | 11 v 29 / 12 | 11 v 28 / 1 | 11 v 27 / 2 | 11 v 26 / 3 | 11 v 25 / 4 | 11 v 23 / 5 | 11 v 22 / 6 | 11 v 21 / 7 | 11 v 20 / 8 | 11 v 12 / 9 | 38 v 11 / 10 |
| 12 | 12 v 31 / 12 | 38 v 30 / 1 | 37 v 29 / 2 | 36 v 28 / 3 | 35 v 27 / 4 | 34 v 26 / 5 | 32 v 24 / 6 | 31 v 23 / 7 | 30 v 22 / 8 | 29 v 21 / 9 | 28 v 20 / 10 | 27 v 12 / 11 |
| 13 | 13 v 32 / 1 | 13 v 31 / 2 | 13 v 30 / 3 | 13 v 29 / 4 | 13 v 28 / 5 | 13 v 27 / 6 | 13 v 25 / 7 | 13 v 24 / 8 | 13 v 23 / 9 | 13 v 22 / 10 | 13 v 21 / 11 | 20 v 13 / 12 |
| 14 | 14 v 33 / 2 | 14 v 32 / 3 | 14 v 31 / 4 | 14 v 30 / 5 | 14 v 29 / 6 | 14 v 28 / 7 | 14 v 26 / 8 | 14 v 25 / 9 | 14 v 24 / 10 | 14 v 23 / 11 | 14 v 22 / 12 | 21 v 14 / 1 |
| 15 | 15 v 34 / 3 | 15 v 33 / 4 | 15 v 32 / 5 | 15 v 31 / 6 | 15 v 30 / 7 | 15 v 29 / 8 | 15 v 27 / 9 | 15 v 26 / 10 | 15 v 25 / 11 | 15 v 24 / 12 | 15 v 23 / 1 | 22 v 15 / 2 |
| 16 | 16 v 35 / 2 | 16 v 34 / 1 | 16 v 33 / 12 | 16 v 32 / 11 | 16 v 31 / 10 | 16 v 30 / 9 | 16 v 28 / 8 | 16 v 27 / 7 | 16 v 26 / 6 | 16 v 25 / 5 | 16 v 24 / 4 | 23 v 16 / 3 |
| 17 | 17 v 36 / 1 | 17 v 35 / 12 | 17 v 34 / 11 | 17 v 33 / 10 | 17 v 32 / 9 | 17 v 31 / 8 | 17 v 29 / 7 | 17 v 28 / 6 | 17 v 27 / 5 | 17 v 26 / 4 | 17 v 25 / 3 | 24 v 17 / 2 |
| 18 | 18 v 37 / 12 | 18 v 36 / 11 | 18 v 35 / 10 | 18 v 34 / 9 | 18 v 33 / 8 | 18 v 32 / 7 | 18 v 30 / 6 | 18 v 29 / 5 | 18 v 28 / 4 | 18 v 27 / 3 | 18 v 26 / 2 | 25 v 18 / 1 |
| 19 | 19 v 38 / 11 | 19 v 37 / 10 | 19 v 36 / 9 | 19 v 35 / 8 | 19 v 34 / 7 | 19 v 33 / 6 | 19 v 31 / 5 | 19 v 30 / 4 | 19 v 29 / 3 | 19 v 28 / 2 | 19 v 27 / 1 | 26 v 19 / 12 |

## Sources

- John Torrey, 24-Board Movements: https://bridgewinners.com/article/view/24-board-movements/
- BridgeMats by Pete Matthews, used to work out the file layout and read the files back: https://web.mit.edu/mitdlbc/www/bridgemats/index.html
