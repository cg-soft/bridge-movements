# Bridge Movement Viewer

An animated viewer for duplicate bridge pair movements at 3 to 20 tables, half-tables included. Club games play 24 or 25 boards, tournament games 26 to 28.

Live page: https://bridge-movements.pplx.app

Choose the game, a table count and a movement, then step the boards and the players through each round. Select a pair to see its route. "Print table mats" prints one page per table for the movement on screen, with each round's pairs and boards and where they go next. "Print guide cards" prints a card for each moving pair, nine to a page. "Copy link" copies a link that opens the movement on screen, such as https://bridge-movements.pplx.app/#12-W1208: the number of tables, then the ACBLscore file name. Every movement has a matching ACBLscore movement file in [PAIRS.zip](movement-viewer/PAIRS.zip); the README inside it explains how to install and use the files. For a planned half-table, such as 8½ tables, use the 9-table file with ACBLscore's phantom pair setting; the viewer names the missing pair. The Two-Way Rover for 6½ tables has its own file and needs no phantom pair. Files ending in L add a late pair before round 2.

To try a file in ACBLscore before a real game, use the [practice game script](acblscore-practice/README.md).

## What is here

| Path | Contents |
| --- | --- |
| `movement-viewer/` | The web page: plain HTML, CSS and JavaScript, no build step. `movements.js` holds the schedules and `mats.js` makes the table mats and guide cards. |
| `movement-viewer/acblscore/` | Pictures of each movement's description and test game in ACBLscore. The test scores are made up. |
| `movement-files/build.cjs` | Writes `PAIRS.zip` from the schedules in `movements.js`. |
| `movement-files/verify.py` | Optional: reads the files back with [BridgeMats](https://web.mit.edu/mitdlbc/www/bridgemats/index.html). |
| [`acblscore-practice/`](acblscore-practice/README.md) | Makes a practice game to type into ACBLscore, and checks the saved result. |
| `movement-viewer-tests/check.cjs` | Checks the schedules, the table mats, the guide cards, the zip and the pictures. |
| `movement-viewer.FLOWS.md` | What to try by hand after a change. |
| `24-board-pair-movements.md` | The recommended 24 and 25 board schedules, written out, with sources. |
| `26-28-board-pair-movements.md` | The same for the 26 to 28 board tournament movements. |
| `acblscore-odd-size-setup-sheets.md` | Table-by-table sheets for 6, 9, 13, 15, 17 and 19 tables. |

## Working on it

Open `movement-viewer/index.html` in a browser. After changing a schedule, with Node and Python 3 installed:

```
node movement-files/build.cjs
node movement-viewer-tests/check.cjs
```

After changing `app.js`, `style.css`, `movements.js` or `mats.js`, also change the `?v=` value in `index.html` so browsers load the new version.

## License

Released under the [MIT License](LICENSE), copyright (c) 2026 Christian Goetze.

The license does not cover the ACBLscore screens shown in `movement-viewer/acblscore/`; ACBLscore belongs to the American Contract Bridge League.
