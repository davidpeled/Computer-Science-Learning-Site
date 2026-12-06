/** Code beside the visualization. `LINES` in timeline.ts look up their lines in it. */
export const SOURCE = `// Label every position of a game as a win or a loss for the player to move,
// working backward from the end, until nothing changes. No moves left = lost.
function solve(positions: Position[]): Map<Position, "win" | "lose"> {
  const result = new Map<Position, "win" | "lose">();
  let changed = true;
  while (changed) {
    changed = false;
    for (const p of positions) {
      if (result.has(p)) continue;
      const after = p.moves.map((q) => result.get(q));
      if (after.includes("lose")) {
        result.set(p, "win");            // a move that leaves the opponent lost
        changed = true;
      } else if (after.every((r) => r === "win")) {
        result.set(p, "lose");           // every move hands the opponent a win
        changed = true;
      }
    }
  }
  return result;                         // unlabeled positions are draws
}`;
