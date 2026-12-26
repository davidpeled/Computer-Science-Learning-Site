/** Code beside the players. timeline.ts looks its lines up, and the test runs it. */
export const UNSAFE_SOURCE = `async function transfer(from: Account, to: Account, amount: number) {
  await from.lock.acquire();
  await to.lock.acquire();
  from.balance -= amount;
  to.balance += amount;
  to.lock.release();
  from.lock.release();
}

// At the same moment:
transfer(ana, ben, 10);
transfer(ben, ana, 5);`;

export const ORDERED_SOURCE = `async function transfer(from: Account, to: Account, amount: number) {
  if (from === to) return;
  const [first, second] = from.id < to.id ? [from, to] : [to, from];
  await first.lock.acquire();
  await second.lock.acquire();
  from.balance -= amount;
  to.balance += amount;
  second.lock.release();
  first.lock.release();
}`;

export const SELF_SOURCE = `const pay = (amount: number) => lock.run(() => save(amount));

const payAll = (amounts: number[]) =>
  lock.run(async () => {
    for (const amount of amounts) await pay(amount); // waits for payAll
  });`;

export const RETRY_SOURCE = `for (let attempt = 1; ; attempt++) {
  try {
    return await db.transaction(transferMoney);
  } catch (error) {
    if (!isDeadlock(error) || attempt === 3) throw error;
    await sleep(Math.random() * 100 * attempt); // not both at the same time again
  }
}`;
