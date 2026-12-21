/** The program the player runs. timeline.test.ts runs this exact text and checks the recorded run agrees. */
export const PROGRAM_SOURCE = `function fact(n: number): number {
  if (n <= 1) return 1;
  return n * fact(n - 1);
}

function main() {
  const x = fact(3);
  print(x);
}`;
