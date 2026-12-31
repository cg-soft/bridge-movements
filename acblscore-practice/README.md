# Practice games in ACBLscore

Use this to test a movement file on your own computer before a real game. It needs Python 3 and ACBLscore ([installer](https://cdn.acbl.org/ACBLSCORE/ACBL833W.exe), [manual](https://web2.acbl.org/documentlibrary/acblscore/manual.pdf)) with the PAIRS24 files installed (see `README.TXT` inside [PAIRS24.zip](../movement-viewer/PAIRS24.zip)).

1. Print the made-up scores for a movement, for example the 10-table Web:

   ```
   python3 practice.py make W1008
   ```

2. In ACBLscore, create a new, separate practice game with that movement and the boards per round shown. Do not use a real game.
3. Enter the scores one round at a time, in the order listed. The "Type" column is what to type: the score without its last zero, then Enter if N-S scored or a minus sign if E-W did.
4. Compare the ranking in ACBLscore with the expected totals, or let the script check the saved game file (`.ACA`, in `C:\ACBLSCOR\GAMEFILE`):

   ```
   python3 practice.py check W1008 C:\ACBLSCOR\GAMEFILE\YOURGAME.ACA
   ```

To practise adding a late pair, print the scores for the late-pair file, such as `W1008L`. Start the game with `W1008`, enter round 1, change to `W1008L` as described in `README.TXT`, then enter the rest and check `W1008L`.

The check only reads the file. It compares the stored movement, every score and every pair's total, and lists anything missing or different. It only works for games with these made-up scores, not real ones.

It was tested with games saved by ACBLscore 8.33. The game file format is unofficial, so another version may need changes.
