/* Writes movement-viewer/PAIRS24.zip: one ACBLscore .MOV file for every movement on the page.
   Layout (from BridgeMats and published files): signature 5D 8D, one-winner flag, tables, rounds,
   board groups; ten 60-character lines; 65 zero bytes; 1-36; then N-S, E-W, board group per round, by table. */
const fs = require("fs"), path = require("path"), { execFileSync } = require("child_process");
const { movementsFor } = require("../movement-viewer/movements.js");
const out = path.join(__dirname, "PAIRS24"), zip = path.join(__dirname, "../movement-viewer/PAIRS24.zip");
fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(out); fs.rmSync(zip, { force: true });
const all = [];
for (let T = 3; T <= 20; T++) for (const m of movementsFor(T)) {
  const R = m.rounds.length, one = m.winners === 1, num = (p) => Number(p.replace(/^\D+/, ""));
  const pivots = m.pivots.length ? ` except table${m.pivots.length > 1 ? "s" : ""} ${m.pivots.join(" and ")}` : "";
  const lines = [`${T}-table ${m.name}`, `${R} rounds of ${m.per} boards = ${m.played} boards, ${one ? "one winner" : "two winners"}`,
    m.inPlay > m.played ? `${m.inPlay} boards in play` : "All pairs play the same boards",
    m.copies > 1 ? `Needs ${m.copies} sets of boards${m.name === "Howell" ? " (boards 1-5 only from the extra two)" : ""}` : "One set of boards",
    m.switchFrom === null ? "" : `Arrows switched in round${m.switchFrom < R - 1 ? `s ${m.switchFrom + 1}-${R}` : ` ${R}`}${pivots}`,
    "Diagram: bridge-movements.pplx.app"];
  while (lines.length < 10) lines.push("");
  if (lines.some((l) => l.length > 60)) throw new Error("Long line " + lines);
  const cells = [];
  for (let i = 0; i < T; i++) for (let r = 0; r < R; r++) {
    const c = m.rounds[r][i], turned = m.switchFrom !== null && r >= m.switchFrom && !m.pivots.includes(i + 1);
    cells.push(...(turned ? [num(c.ew), num(c.ns)] : [num(c.ns), num(c.ew)]), c.set);
  }
  if (!/^[A-Z0-9-]{1,8}$/.test(m.file) || all.some((x) => x.file === m.file)) throw new Error("Bad name " + m.file);
  fs.writeFileSync(path.join(out, m.file + ".MOV"), Buffer.concat([Buffer.from([0x5d, 0x8d, one ? 1 : 0, T, R, m.setCount]),
    Buffer.from(lines.map((l) => l.padEnd(60)).join(""), "latin1"), Buffer.alloc(65), Buffer.from(Array.from({ length: 36 }, (_, i) => i + 1)), Buffer.from(cells)]));
  all.push(m);
}
const row = (...c) => c.map((v, i) => String(v).padEnd([10, 8, 8, 8, 8, 0][i])).join("").trimEnd();
fs.writeFileSync(path.join(out, "README.TXT"), [
  "ACBLscore pair movement files, 3 to 20 tables, 24 or 25 boards", "Diagrams: https://bridge-movements.pplx.app", "",
  "INSTALL", "Copy this whole PAIRS24 folder into C:\\ACBLSCOR\\MOV, so the files are in", "C:\\ACBLSCOR\\MOV\\PAIRS24. Keep the short names: long file or folder names",
  "inside MOV can crash ACBLscore.", "", "USE", "Set up a pair game and choose External as the movement. ACBLscore lists only the",
  "files directly in MOV, so go to the end of the list, choose \"Specify a different",
  "location for movement files\", enter C:\\ACBLSCOR\\MOV\\PAIRS24 and pick the file.",
  "Next time that folder is already filled in. Do not press D in the list: it deletes.",
  "", "BOARDS PER ROUND", "ACBLscore suggests the wrong number for these files. Type the right one:",
  ...all.filter((m) => m.suggests !== null).map((m) => `  ${m.file.padEnd(8)}  suggests ${m.suggests}, enter ${m.per}`),
  "For all the others its suggestion is right.", "",
  "NAMES", "Type, tables, rounds. -S means one winner, with the arrows switched at the end.", "HX Howell made for the website    HM Hesitation Mitchell   DH Double Hesitation",
  "HB Hesitation Bowman   HW Hesitation Appendix Web   W Web   B Bowman", "RM Relay and bye-stand Mitchell   M Mitchell or Skip Mitchell", "",
  "One winner: N-S pairs keep their starting table number. E-W pairs add the number", "of tables. Howell pairs are numbered as shown on the website.",
  "Arrow switches are already in the files, so play every round.", "",
  row("File", "Tables", "Rounds", "Boards", "Sets", "Movement"), row("", "", "", "/round", "", ""),
  ...all.map((m) => row(m.file, m.tables, m.rounds.length, m.per, m.copies, m.name + (m.isPick ? " (recommended)" : ""))), ""].join("\r\n"), "latin1");
execFileSync("python3", ["-c", `import zipfile,os
z=zipfile.ZipFile(${JSON.stringify(zip)},'w',zipfile.ZIP_DEFLATED)
for f in sorted(os.listdir('PAIRS24')):
    i=zipfile.ZipInfo('PAIRS24/'+f,(2026,12,30,0,0,0)); i.compress_type=zipfile.ZIP_DEFLATED; i.external_attr=0o644<<16
    z.writestr(i,open('PAIRS24/'+f,'rb').read())
z.close()`], { cwd: __dirname });
console.log(all.length, "files,", fs.statSync(zip).size, "bytes");
