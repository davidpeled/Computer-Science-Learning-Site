/** Code beside the players. timeline.ts looks its lines up, and the test runs it. */
export const SMALL_SOURCE = `async function withdraw(amount: number) {
  const balance = await db.get("balance");
  if (balance < amount) return "refused";
  await lock.run(() => db.set("balance", balance - amount));
  return "paid";
}`;

export const WHOLE_SOURCE = `function withdraw(amount: number) {
  return lock.run(async () => {
    const balance = await db.get("balance");
    if (balance < amount) return "refused";
    await db.set("balance", balance - amount);
    return "paid";
  });
}`;

export const PER_KEY_SOURCE = `const locks = new Map<string, Mutex>();

function lockFor(account: string) {
  let lock = locks.get(account);
  if (!lock) locks.set(account, (lock = new Mutex()));
  return lock;
}

await lockFor("ana").run(() => pay("ana", 20));`;

export const DATABASE_SOURCE = `await db.transaction(async (tx) => {
  // Other transactions that want this row wait here until we are done.
  const [row] = await tx.query("SELECT balance FROM accounts WHERE id = $1 FOR UPDATE", [id]);
  if (row.balance < amount) throw new Error("refused");
  await tx.query("UPDATE accounts SET balance = balance - $2 WHERE id = $1", [id, amount]);
});`;
